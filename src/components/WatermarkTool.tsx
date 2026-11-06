'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, ChevronLeft, ChevronRight, Download, FileText, Image as ImageIcon, Plus, RotateCcw, Stamp, Trash2, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import OutputPreview from './tool-ui/OutputPreview';
import MobileActionBar from './tool-ui/MobileActionBar';
import ShareFileButton from './tool-ui/ShareFileButton';
import ToolProgress from './tool-ui/ToolProgress';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import { MAX_MERGE_FILES, MergeInputError, readMergeFile, type MergeItem } from '@/processing/pdfMerge';
import { createImageItem, validateImageForPdf } from '@/processing/imagesToPdf';
import { renderPdfPagesEach } from '@/processing/pdfCompressor';
import {
  DEFAULT_STYLE,
  MAX_WATERMARK_TEXT,
  TEXT_PRESETS,
  clampStyle,
  cleanText,
  drawWatermark,
  renderWatermarkTile,
  tileToPng,
  watermarkImage,
  watermarkPdf,
  type WatermarkLayout,
  type WatermarkStyle,
  type WatermarkTile,
} from '@/processing/watermark';
import { smartFileName, smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, trackEvent } from '@/lib/analytics';

const TOOL = 'add-watermark';
const ACCEPT = 'application/pdf,.pdf,image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif';
const LAYOUTS: { value: WatermarkLayout; label: string; hint: string }[] = [
  { value: 'custom', label: 'Single (drag)', hint: 'One mark you drag to the exact spot' },
  { value: 'tile', label: 'Repeat', hint: 'Tiled across the whole page' },
];
const defaultSizeFor = (layout: WatermarkLayout) => (layout === 'tile' ? 0.3 : 0.4);
const SIZES = [
  { value: 0.2, label: 'Small' },
  { value: 0.3, label: 'Medium' },
  { value: 0.4, label: 'Medium-large' },
  { value: 0.5, label: 'Large' },
  { value: 0.7, label: 'Extra large' },
];
const PREVIEW_WIDTH = 720;

interface ResultFile {
  id: string;
  name: string;
  blob: Blob;
}

interface PreviewBase {
  bitmaps: ImageBitmap[];
}

function PreviewPage({
  bitmap,
  tile,
  style,
  label,
  onMove,
  movable,
}: {
  bitmap: ImageBitmap;
  tile: WatermarkTile | null;
  style: WatermarkStyle;
  label: string;
  onMove: (event: React.PointerEvent<HTMLCanvasElement>) => void;
  movable: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const scale = Math.min(1, PREVIEW_WIDTH / bitmap.width);
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if (tile) drawWatermark(context, canvas.width, canvas.height, tile, clampStyle(style));
  }, [bitmap, tile, style]);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      data-testid="watermark-canvas"
      onPointerDown={(event) => {
        if (!movable) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        onMove(event);
      }}
      onPointerMove={(event) => {
        if (movable && event.currentTarget.hasPointerCapture(event.pointerId)) onMove(event);
      }}
      className={`mx-auto h-auto w-auto max-w-full bg-white shadow ${movable ? 'cursor-move touch-none' : ''}`}
    />
  );
}

export default function WatermarkTool() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [items, setItems] = useState<MergeItem[]>([]);
  const [style, setStyle] = useState<WatermarkStyle>(DEFAULT_STYLE);
  const [mode, setMode] = useState<'text' | 'logo'>('text');
  const [logo, setLogo] = useState<{ name: string; bitmap: ImageBitmap } | null>(null);
  const [tile, setTile] = useState<WatermarkTile | null>(null);
  const [base, setBase] = useState<PreviewBase | null>(null);
  // Which file and page the preview shows; falls back to the first file when that one is removed.
  const [previewAt, setPreviewAt] = useState<{ id: string; page: number } | null>(null);
  const [results, setResults] = useState<ResultFile[]>([]);
  const [downloaded, setDownloaded] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const actionRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: TOOL });
  }, []);

  const text = cleanText(style.text);
  useEffect(() => {
    setTile(renderWatermarkTile({ ...style, text }, mode === 'logo' ? (logo?.bitmap ?? null) : null));
    // The tile depends only on what is drawn, not on opacity, angle or layout.
  }, [text, style.color, style.bold, mode, logo]); // eslint-disable-line react-hooks/exhaustive-deps

  const first = items[0];
  const previewItem = items.find((item) => item.id === previewAt?.id) ?? first;
  const previewPage = previewItem && previewAt?.id === previewItem.id ? Math.min(Math.max(1, previewAt.page), previewItem.pageCount) : 1;
  const previewIndex = previewItem ? items.indexOf(previewItem) : -1;
  useEffect(() => {
    let cancelled = false;
    const created: ImageBitmap[] = [];
    setBase(null);
    if (!previewItem) return;
    (async () => {
      try {
        if (previewItem.type === 'image') {
          created.push(await createImageBitmap(previewItem.image.source));
        } else {
          const file = new File([previewItem.bytes as BlobPart], previewItem.name, { type: 'application/pdf' });
          await renderPdfPagesEach(
            file,
            [previewPage],
            1,
            async (bitmap) => {
              if (cancelled) bitmap.close();
              else created.push(bitmap);
            }
          );
        }
        if (cancelled) created.forEach((bitmap) => bitmap.close());
        else if (created.length > 0) setBase({ bitmaps: created });
      } catch {
        // The preview is optional; processing reports real problems.
        if (cancelled) created.forEach((bitmap) => bitmap.close());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [previewItem, previewPage]);

  function edit(patch: Partial<WatermarkStyle>) {
    setStyle((current) => ({ ...current, ...patch }));
    setResults([]);
    setDownloaded(false);
  }

  function moveMark(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    if (style.layout !== 'custom') return;
    edit({
      anchor: {
        x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
        y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
      },
    });
  }

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (files.length === 0) return;
    setIsReading(true);
    setResults([]);
    const newErrors: string[] = [];
    const added: MergeItem[] = [];
    for (const file of files) {
      if (items.length + added.length >= MAX_MERGE_FILES) {
        newErrors.push(`You can watermark up to ${MAX_MERGE_FILES} files at a time. Extra files were skipped.`);
        break;
      }
      try {
        added.push(await readMergeFile(file));
      } catch (error) {
        newErrors.push(error instanceof MergeInputError ? error.message : `${file.name} could not be read.`);
      }
    }
    if (added.length > 0) {
      trackEvent('upload_started', { tool: TOOL, file_count: added.length });
      setItems((current) => [...current, ...added]);
    }
    setErrors(newErrors);
    setIsReading(false);
  }

  async function handleLogo(fileList: FileList | null) {
    const file = fileList?.[0];
    if (logoInputRef.current) logoInputRef.current.value = '';
    if (!file) return;
    const check = await validateImageForPdf(file);
    if ('error' in check) {
      setErrors([check.error]);
      return;
    }
    try {
      const item = await createImageItem(file, check.kind);
      URL.revokeObjectURL(item.previewUrl);
      const bitmap = await createImageBitmap(item.source);
      logo?.bitmap.close();
      setLogo({ name: file.name, bitmap });
      setMode('logo');
      setErrors([]);
      setResults([]);
    } catch {
      setErrors([`${file.name} could not be read as a logo image.`]);
    }
  }

  function removeItem(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
    setResults([]);
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: TOOL, file_count: items.length });
    setItems([]);
    setPreviewAt(null);
    setResults([]);
    setErrors([]);
  }

  const textMissing = mode === 'text' && text.length === 0;
  const logoMissing = mode === 'logo' && !logo;
  const canRun = items.length > 0 && !isReading && !progress && !textMissing && !logoMissing && tile !== null;

  async function handleRun() {
    if (!canRun || !tile) return;
    const finalStyle = clampStyle(style);
    setErrors([]);
    setResults([]);
    setDownloaded(false);
    trackEvent('processing_started', { tool: TOOL, file_count: items.length, layout: style.layout, kind: mode });
    const out: ResultFile[] = [];
    const failures: string[] = [];
    let png: Uint8Array | null = null;
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      setProgress({ done: i, total: items.length, label: item.name });
      try {
        if (item.type === 'pdf') {
          png ??= await tileToPng(tile);
          const bytes = await watermarkPdf(item.bytes, item.name, png, tile.aspect, finalStyle);
          const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
          out.push({ id: item.id, name: smartNameFromFile(`${item.name.replace(/\.pdf$/i, '')}-watermarked.pdf`, blob.size, 'document'), blob });
        } else {
          const result = await watermarkImage(item.image, tile, finalStyle);
          out.push({ id: item.id, name: smartNameFromFile(result.name, result.blob.size, 'image'), blob: result.blob });
        }
      } catch (error) {
        failures.push(error instanceof MergeInputError ? error.message : `${item.name} could not be watermarked.`);
        trackEvent('processing_failed', { tool: TOOL, error_type: errorTypeOf(error), file_type: item.type });
      }
    }
    setProgress(null);
    setErrors(failures);
    setResults(out);
    if (out.length > 0) trackEvent('processing_completed', { tool: TOOL, file_count: out.length });
  }

  function downloadOne(file: ResultFile) {
    downloadBlob(file.blob, file.name);
    trackEvent('download_completed', { tool: TOOL, file_count: 1 });
    setDownloaded(true);
  }

  async function downloadAll() {
    const { createZip } = await import('@/lib/zip');
    const zip = await createZip(results.map((file) => ({ name: file.name, data: file.blob })));
    downloadBlob(zip, smartFileName('watermarked-files', zip.size, 'zip'));
    trackEvent('download_completed', { tool: TOOL, file_count: results.length, zip: true });
    setDownloaded(true);
  }

  const busy = isReading || progress !== null;
  const downloadRef = useRevealDownload(results.length > 0 && !progress);
  const shareFiles = useMemo(() => results.map((file) => ({ blob: file.blob, fileName: file.name })), [results]);
  const actionLabel = items.length > 1 ? `Add watermark to ${items.length} files` : 'Add watermark';

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      <input
        ref={fileInputRef}
        data-testid="tool-file-input"
        type="file"
        multiple
        accept={ACCEPT}
        onChange={(event) => handleFiles(event.target.files)}
        className="sr-only"
        id="watermark-input"
        aria-label="Choose PDFs or photos to watermark"
      />
      <input
        ref={logoInputRef}
        data-testid="logo-file-input"
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(event) => handleLogo(event.target.files)}
        className="sr-only"
        id="watermark-logo-input"
        tabIndex={-1}
        aria-label="Choose a logo image"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 p-4 sm:p-6 lg:p-8">
          {items.length === 0 ? (
            <label
              htmlFor="watermark-input"
              className="upload-zone flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFiles(event.dataTransfer.files);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">Choose PDFs or photos</span>
              <span className="mt-2 text-sm text-gray-600">PDF, JPG, PNG, WebP or HEIC · up to {MAX_MERGE_FILES} files</span>
            </label>
          ) : (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold">
                  {items.length} file{items.length === 1 ? '' : 's'}
                </h2>
                <div className="flex gap-2">
                  <label
                    htmlFor="watermark-input"
                    className={`upload-zone inline-flex min-h-11 cursor-pointer items-center gap-1 border border-gray-300 px-3 text-sm font-semibold hover:border-blue-500 ${busy ? 'pointer-events-none opacity-50' : ''}`}
                  >
                    <Plus size={16} aria-hidden="true" /> Add more
                  </label>
                  <button
                    type="button"
                    onClick={resetAll}
                    disabled={busy}
                    className="min-h-11 border border-gray-300 px-3 text-sm font-semibold hover:border-red-500 disabled:opacity-50"
                  >
                    Clear all
                  </button>
                </div>
              </div>

              <figure className="mb-4 border border-gray-200 bg-gray-100 p-2" data-testid="watermark-preview">
                <div className="p-1" data-testid="watermark-pages">
                  {base ? (
                    base.bitmaps.map((bitmap, index) => (
                      <div key={index}>
                        <PreviewPage
                          bitmap={bitmap}
                          tile={tile}
                          style={style}
                          label={`Preview of ${previewItem?.name ?? 'the file'}${previewItem?.type === 'pdf' ? `, page ${previewPage}` : ''}, with the watermark`}
                          onMove={moveMark}
                          movable={style.layout === 'custom'}
                        />
                      </div>
                    ))
                  ) : (
                    <p role="status" className="py-8 text-center text-sm text-gray-600">Preparing preview...</p>
                  )}
                </div>
                {previewItem && (items.length > 1 || previewItem.pageCount > 1) && (
                  <div role="group" aria-label="Choose what to preview" className="mt-2 flex flex-wrap items-center justify-center gap-2">
                    {items.length > 1 && (
                      <label className="flex w-full max-w-xs items-center gap-2 text-xs font-semibold text-gray-700">
                        <span className="flex-none">Preview</span>
                        <select
                          data-testid="watermark-preview-file"
                          value={previewItem.id}
                          onChange={(event) => setPreviewAt({ id: event.target.value, page: 1 })}
                          className="min-h-11 text-sm"
                        >
                          {items.map((item, index) => (
                            <option key={item.id} value={item.id}>{`File ${index + 1}: ${item.name}`}</option>
                          ))}
                        </select>
                      </label>
                    )}
                    {previewItem.pageCount > 1 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Previous page"
                          disabled={previewPage <= 1}
                          onClick={() => setPreviewAt({ id: previewItem.id, page: previewPage - 1 })}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center border border-gray-300 bg-white hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                        <span className="min-w-24 text-center text-sm font-semibold text-gray-800" data-testid="watermark-preview-page" aria-live="polite">
                          Page {previewPage} of {previewItem.pageCount}
                        </span>
                        <button
                          type="button"
                          aria-label="Next page"
                          disabled={previewPage >= previewItem.pageCount}
                          onClick={() => setPreviewAt({ id: previewItem.id, page: previewPage + 1 })}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center border border-gray-300 bg-white hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronRight size={18} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <figcaption className="mt-2 text-center text-xs text-gray-600">
                  {items.length > 1 ? `File ${previewIndex + 1} of ${items.length} · ` : ''}
                  {previewItem?.name}
                  {previewItem?.type === 'pdf' && previewItem.pageCount > 1 ? ` · the watermark is added to all ${previewItem.pageCount} pages` : ''}.{style.layout === 'custom' ? ' Tap or drag on the page to place the watermark.' : ''}
                </figcaption>
              </figure>

              <ul className="space-y-2" data-testid="file-list">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 border border-gray-200 bg-gray-50 p-2">
                    <span className="flex h-12 w-12 flex-none items-center justify-center border border-gray-200 bg-white text-gray-500" aria-hidden="true">
                      {item.type === 'pdf' ? <FileText size={20} /> : <ImageIcon size={20} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-600">
                        {item.type === 'pdf' ? `${item.pageCount} page${item.pageCount === 1 ? '' : 's'} · ` : ''}
                        {formatBytes(item.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      disabled={busy}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-11 w-11 flex-none items-center justify-center border border-gray-300 bg-white text-red-700 disabled:opacity-40"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isReading && <p role="status" className="mt-4 text-sm text-gray-700">Reading files...</p>}

          {errors.length > 0 && (
            <div role="alert" data-testid="tool-error" className="mt-4 space-y-1 text-sm font-medium text-red-700">
              {errors.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          )}

          {progress && <ToolProgress label={`Watermarking ${progress.label}...`} done={progress.done} total={progress.total} />}

          {results.length > 0 && !progress && (
            <div className="mt-6 space-y-4 border-t border-gray-200 pt-6" data-testid="tool-result">
              <p className="text-sm font-semibold text-green-800" role="status">
                {results.length} file{results.length === 1 ? '' : 's'} ready · {formatBytes(results.reduce((sum, file) => sum + file.blob.size, 0))}
              </p>
              {results.length === 1 ? (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={() => downloadOne(results[0])}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Download size={18} aria-hidden="true" />
                  Download watermarked file
                </button>
              ) : (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={downloadAll}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Archive size={18} aria-hidden="true" />
                  Download all ({results.length}) as ZIP
                </button>
              )}
              <ShareFileButton files={shareFiles} tool={TOOL} onShared={() => setDownloaded(true)} />
              <DownloadFeedback visible={downloaded} tool={TOOL} />
              <OutputPreview blob={results[0].blob} caption="Watermarked preview" />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Stamp className="text-blue-700" size={24} aria-hidden="true" />
              <h2 className="text-lg font-bold">Watermark</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                edit(DEFAULT_STYLE);
                setMode('text');
              }}
              className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-gray-700 hover:text-blue-700"
            >
              <RotateCcw size={14} aria-hidden="true" /> Reset
            </button>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Type</legend>
            <div className="grid grid-cols-2 gap-2" role="group">
              {(['text', 'logo'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => {
                    setMode(value);
                    setResults([]);
                    if (value === 'logo' && !logo) logoInputRef.current?.click();
                  }}
                  className={`min-h-11 border px-2 text-sm font-semibold ${mode === value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                >
                  {value === 'text' ? 'Text' : 'Logo or stamp'}
                </button>
              ))}
            </div>
          </fieldset>

          {mode === 'text' ? (
            <div className="mt-4">
              <label className="block text-sm font-medium" htmlFor="watermark-text">
                Watermark text
              </label>
              <textarea
                id="watermark-text"
                value={style.text}
                maxLength={MAX_WATERMARK_TEXT}
                rows={2}
                onChange={(event) => edit({ text: event.target.value })}
                className="mt-1 w-full"
                data-testid="watermark-text"
              />
              {textMissing && <p className="mt-1 text-xs font-medium text-red-700">Type some text for the watermark.</p>}
              <div className="mt-2 flex flex-wrap gap-1" aria-label="Ready-made texts">
                {TEXT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => edit({ text: preset })}
                    className="min-h-11 border border-gray-300 bg-white px-2 text-xs font-semibold hover:border-blue-500"
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <label className="mt-3 flex items-center gap-2 text-sm font-medium">
                Colour
                <input type="color" value={style.color} onChange={(event) => edit({ color: event.target.value })} className="h-9 w-14" />
              </label>
            </div>
          ) : (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="min-h-11 w-full border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500"
              >
                {logo ? `Logo: ${logo.name} (change)` : 'Choose a logo image'}
              </button>
              <p className="mt-1 text-xs text-gray-600">A PNG with a transparent background looks best.</p>
              {logoMissing && <p className="mt-1 text-xs font-medium text-red-700">Choose a logo image first.</p>}
            </div>
          )}

          <fieldset className="mt-4">
            <legend className="mb-2 text-sm font-medium">Placement</legend>
            <div className="grid grid-cols-2 gap-2" role="group">
              {LAYOUTS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  title={option.hint}
                  aria-pressed={style.layout === option.value}
                  onClick={() => edit({ layout: option.value, size: defaultSizeFor(option.value), angle: option.value === 'tile' ? 30 : 0 })}
                  className={`min-h-11 border px-1 text-sm font-semibold ${style.layout === option.value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-gray-600">
              {style.layout === 'custom' ? 'Tap or drag on the preview to place it. Opacity and size changes keep its position.' : 'Repeated across the whole page.'}
            </p>
          </fieldset>

          <label className="mt-4 block text-sm font-medium">
            Size
            <select
              value={SIZES.some((s) => s.value === style.size) ? style.size : ''}
              onChange={(event) => edit({ size: Number(event.target.value) })}
              className="mt-1 w-full"
            >
              {!SIZES.some((s) => s.value === style.size) && <option value="">Custom</option>}
              {SIZES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block text-sm font-medium">
            Opacity: {Math.round(style.opacity * 100)}%
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={Math.round(style.opacity * 100)}
              onChange={(event) => edit({ opacity: Number(event.target.value) / 100 })}
              className="mt-2 w-full"
              data-testid="watermark-opacity"
            />
          </label>

          <label className="mt-4 flex min-h-11 items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={style.angle !== 0} onChange={(event) => edit({ angle: event.target.checked ? 30 : 0 })} />
            Tilt the watermark
          </label>

          {/* PDFs are stamped without rendering; only photos are redrawn, so only they count as rendered. */}
          <HeavyJobNotice
            job={
              items.length > 0
                ? { totalBytes: items.reduce((sum, item) => sum + item.size, 0), pages: items.filter((item) => item.type === 'image').length, rendersPages: true, unit: 'images' }
                : null
            }
          />

          <button
            ref={actionRef}
            type="button"
            onClick={handleRun}
            disabled={!canRun}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {progress ? 'Adding watermark...' : actionLabel}
          </button>
          <p className="mt-4 text-xs leading-5 text-gray-600">
            A watermark discourages reuse of a copy. It does not stop a determined person from editing the file, so share only what you must.
          </p>
        </aside>
      </div>
      <MobileActionBar
        active={items.length > 0 && results.length === 0}
        targetRef={actionRef}
        label={progress ? 'Adding watermark...' : actionLabel}
        status={`${items.length} file${items.length === 1 ? '' : 's'}`}
        disabled={!canRun}
        onAction={handleRun}
      />
    </div>
  );
}

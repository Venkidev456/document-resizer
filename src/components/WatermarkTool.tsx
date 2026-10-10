'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, Download, FileText, Image as ImageIcon, Plus, Stamp, Trash2, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import MobileActionBar from './tool-ui/MobileActionBar';
import ShareFileButton from './tool-ui/ShareFileButton';
import ToolProgress from './tool-ui/ToolProgress';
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
  POSITIONS,
  type WatermarkLayout,
  type WatermarkPosition,
  type WatermarkStyle,
  type WatermarkTile,
} from '@/processing/watermark';
import { smartFileName, smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, trackEvent } from '@/lib/analytics';

const TOOL = 'add-watermark';
const ACCEPT = 'application/pdf,.pdf,image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif';
const LAYOUTS: { value: WatermarkLayout; label: string }[] = [
  { value: 'tile', label: 'Repeat' },
  { value: 'center', label: 'Centre' },
  { value: 'position', label: 'Position' },
];
const SIZES = [
  { value: 0.2, label: 'Small' },
  { value: 0.3, label: 'Medium' },
  { value: 0.5, label: 'Large' },
  { value: 0.7, label: 'Extra large' },
];
const PREVIEW_WIDTH = 720;
const POSITION_LABELS: Record<WatermarkPosition, string> = {
  'top-left': 'Top left', top: 'Top', 'top-right': 'Top right', left: 'Left', center: 'Middle',
  right: 'Right', 'bottom-left': 'Bottom left', bottom: 'Bottom', 'bottom-right': 'Bottom right',
};
const STYLE_PRESETS: { label: string; hint: string; patch: Partial<WatermarkStyle> }[] = [
  { label: 'Repeat diagonal', hint: 'Best for KYC copies', patch: { layout: 'tile', angle: 30, opacity: 0.3, size: 0.3, spacing: 1 } },
  { label: 'Centre stamp', hint: 'Draft / confidential', patch: { layout: 'center', angle: 30, opacity: 0.25, size: 0.6 } },
  { label: 'Subtle corner', hint: 'Light touch', patch: { layout: 'position', position: 'bottom-right', angle: 0, opacity: 0.5, size: 0.25 } },
  { label: 'Dense security', hint: 'Hard to crop out', patch: { layout: 'tile', angle: 45, opacity: 0.2, size: 0.2, spacing: 0.5 } },
];

interface ResultFile {
  id: string;
  name: string;
  blob: Blob;
}

interface PreviewBase {
  bitmap: ImageBitmap;
}

export default function WatermarkTool() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [items, setItems] = useState<MergeItem[]>([]);
  const [style, setStyle] = useState<WatermarkStyle>(DEFAULT_STYLE);
  const [mode, setMode] = useState<'text' | 'logo'>('text');
  const [logo, setLogo] = useState<{ name: string; bitmap: ImageBitmap } | null>(null);
  const [tile, setTile] = useState<WatermarkTile | null>(null);
  const [base, setBase] = useState<PreviewBase | null>(null);
  const [results, setResults] = useState<ResultFile[]>([]);
  const [downloaded, setDownloaded] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<HTMLCanvasElement | null>(null);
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
  useEffect(() => {
    let cancelled = false;
    let created: ImageBitmap | null = null;
    setBase(null);
    if (!first) return;
    (async () => {
      try {
        if (first.type === 'image') {
          created = await createImageBitmap(first.image.source);
        } else {
          const file = new File([first.bytes as BlobPart], first.name, { type: 'application/pdf' });
          await renderPdfPagesEach(file, [1], 1, async (bitmap) => {
            created = bitmap;
          });
        }
        if (cancelled) created?.close();
        else if (created) setBase({ bitmap: created });
      } catch {
        // The preview is optional; processing reports real problems.
      }
    })();
    return () => {
      cancelled = true;
      created?.close();
    };
  }, [first]);

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas || !base) return;
    const scale = Math.min(1, PREVIEW_WIDTH / base.bitmap.width);
    canvas.width = Math.max(1, Math.round(base.bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(base.bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(base.bitmap, 0, 0, canvas.width, canvas.height);
    if (tile) drawWatermark(context, canvas.width, canvas.height, tile, clampStyle(style));
  }, [base, tile, style]);

  function edit(patch: Partial<WatermarkStyle>) {
    setStyle((current) => ({ ...current, ...patch }));
    setResults([]);
    setDownloaded(false);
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
    setItems([]);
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
        aria-label="Choose a logo image"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 p-4 sm:p-6 lg:p-8">
          {items.length === 0 ? (
            <label
              htmlFor="watermark-input"
              className="flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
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
                    className={`inline-flex min-h-11 cursor-pointer items-center gap-1 border border-gray-300 px-3 text-sm font-semibold hover:border-blue-500 ${busy ? 'pointer-events-none opacity-50' : ''}`}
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
                <canvas
                  ref={previewRef}
                  role="img"
                  aria-label={`Preview of ${first?.name ?? 'the file'} with the watermark`}
                  className="mx-auto h-auto max-h-[28rem] w-auto max-w-full bg-white"
                />
                <figcaption className="mt-2 text-center text-xs text-gray-600">
                  Preview of {first?.type === 'pdf' ? 'page 1 of ' : ''}
                  {first?.name}. Changes show here instantly.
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
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center gap-3">
            <Stamp className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Watermark</h2>
          </div>

          <fieldset className="mb-4">
            <legend className="mb-2 flex w-full items-center justify-between text-sm font-medium">
              Quick styles
              <button
                type="button"
                onClick={() => edit({ ...DEFAULT_STYLE, text: style.text, color: style.color, bold: style.bold })}
                className="min-h-11 px-2 text-xs font-semibold text-blue-700 underline"
              >
                Reset to defaults
              </button>
            </legend>
            <div className="grid grid-cols-2 gap-2" role="group">
              {STYLE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => edit(preset.patch)}
                  className="min-h-11 rounded border border-gray-300 bg-white px-2 py-1 text-left hover:border-blue-500"
                >
                  <span className="block text-sm font-semibold">{preset.label}</span>
                  <span className="block text-xs text-gray-600">{preset.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>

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
              <div className="mt-3 flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm font-medium">
                  Colour
                  <input type="color" value={style.color} onChange={(event) => edit({ color: event.target.value })} className="h-9 w-14" />
                </label>
                <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={style.bold} onChange={(event) => edit({ bold: event.target.checked })} />
                  Bold
                </label>
              </div>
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
            <div className="grid grid-cols-3 gap-2" role="group">
              {LAYOUTS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={style.layout === option.value}
                  onClick={() => edit({ layout: option.value, size: option.value === 'tile' ? 0.3 : option.value === 'center' ? 0.6 : 0.25 })}
                  className={`min-h-11 border px-1 text-sm font-semibold ${style.layout === option.value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          {style.layout === 'position' && (
            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-medium">Position on page</legend>
              <div className="mx-auto grid w-40 grid-cols-3 gap-1" role="group">
                {POSITIONS.map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    aria-label={POSITION_LABELS[pos]}
                    aria-pressed={style.position === pos}
                    onClick={() => edit({ position: pos })}
                    className={`h-11 border ${style.position === pos ? 'border-blue-700 bg-blue-700' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                  >
                    <span className={`mx-auto block h-2 w-2 rounded-full ${style.position === pos ? 'bg-white' : 'bg-gray-400'}`} />
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {style.layout === 'tile' && (
            <label className="mt-4 block text-sm font-medium">
              Spacing: {style.spacing <= 0.7 ? 'Tight' : style.spacing >= 1.8 ? 'Wide' : 'Normal'}
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.25}
                value={style.spacing}
                onChange={(event) => edit({ spacing: Number(event.target.value) })}
                className="mt-2 w-full"
                data-testid="watermark-spacing"
              />
            </label>
          )}

          <label className="mt-4 block text-sm font-medium">
            Fine-tune size: {Math.round(style.size * 100)}% of page width
            <input
              type="range"
              min={10}
              max={90}
              step={5}
              value={Math.round(style.size * 100)}
              onChange={(event) => edit({ size: Number(event.target.value) / 100 })}
              className="mt-2 w-full"
            />
          </label>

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

          <label className="mt-4 block text-sm font-medium">
            Angle: {style.angle}°
            <input
              type="range"
              min={-90}
              max={90}
              step={5}
              value={style.angle}
              onChange={(event) => edit({ angle: Number(event.target.value) })}
              className="mt-2 w-full"
            />
          </label>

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

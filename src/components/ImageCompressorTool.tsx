'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Archive, Download, ImageDown, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import BeforeAfterSlider from './tool-ui/BeforeAfterSlider';
import ResultSummary from './tool-ui/ResultSummary';
import MobileActionBar from './tool-ui/MobileActionBar';
import ShareFileButton from './tool-ui/ShareFileButton';
import ToolProgress from './tool-ui/ToolProgress';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import TransparencyNotice from './tool-ui/TransparencyNotice';
import SizePresetSync from './SizePresetSync';
import type { SizePresetConfig } from '@/lib/sizePreset';
import { createImageItem, validateImageForPdf, MAX_IMAGE_SIZE_MB, type ImageItem } from '@/processing/imagesToPdf';
import {
  MAX_COMPRESS_FILES,
  resolveOutputMime,
  type CompressMode,
  type CompressedImage,
  type OutputFormat,
} from '@/processing/imageCompress';
import { compressImageOffThread } from '@/processing/imageCompressRunner';
import { detectTransparency } from '@/processing/transparency';
import { smartFileName, smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes, percentSaved } from '@/lib/download';
import { errorTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';

const TOOL_DEFAULT_ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif';
const QUICK_TARGETS = [20, 50, 100, 200, 500];
const MAX_SIDES: { label: string; value: number | null }[] = [
  { label: 'Keep original', value: null },
  { label: '2000px', value: 2000 },
  { label: '1600px', value: 1600 },
  { label: '1200px', value: 1200 },
  { label: '800px', value: 800 },
];

type ItemResult = { ok: true; output: CompressedImage; url: string } | { ok: false; error: string };

const sizeChangeLabel = (saved: number) => (saved >= 0 ? `${saved}% smaller` : `${-saved}% larger`);

/** Turns the compressor into a fixed-output format converter (HEIC→JPG, PNG→JPG, JPG→PNG…). */
export interface ConverterConfig {
  toolId: string;
  output: 'jpeg' | 'png' | 'webp';
  inputLabel: string;
}

const OUTPUT_LABELS = { jpeg: 'JPG', png: 'PNG', webp: 'WebP' } as const;

export default function ImageCompressorTool({
  initialTargetKB = 100,
  initialMode,
  converter,
  urlPreset,
}: {
  initialTargetKB?: number;
  initialMode?: CompressMode['kind'];
  converter?: ConverterConfig;
  urlPreset?: SizePresetConfig;
}) {
  const TOOL = converter?.toolId ?? 'image-compressor';
  const outputLabel = OUTPUT_LABELS[converter?.output ?? 'jpeg'];
  const progressVerb = converter ? 'Converting' : 'Compressing';
  const [isHydrated, setIsHydrated] = useState(false);
  const [items, setItems] = useState<ImageItem[]>([]);
  const [results, setResults] = useState<Record<string, ItemResult>>({});
  const [downloadedFor, setDownloadedFor] = useState<Record<string, ItemResult> | null>(null);
  const [modeKind, setModeKind] = useState<CompressMode['kind']>(initialMode ?? (converter ? 'quality' : 'target'));
  const [targetKB, setTargetKB] = useState(initialTargetKB);
  const [customKB, setCustomKB] = useState('');
  const [quality, setQuality] = useState(converter?.output === 'webp' ? 80 : converter ? 90 : 75);
  const [format, setFormat] = useState<OutputFormat>(converter?.output ?? 'original');
  const [maxSide, setMaxSide] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [compareId, setCompareId] = useState<string | null>(null);
  const [transparentIds, setTransparentIds] = useState<Set<string>>(() => new Set());
  const [stopped, setStopped] = useState<{ done: number; total: number } | null>(null);
  const cancelRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: TOOL });
    return () => urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const trackUrl = (url: string) => {
    urlsRef.current.push(url);
    return url;
  };

  const revokeResultUrls = (current: Record<string, ItemResult>) => {
    Object.values(current).forEach((result) => {
      if (result.ok) URL.revokeObjectURL(result.url);
    });
  };

  function clearResults() {
    setResults((current) => {
      revokeResultUrls(current);
      return {};
    });
    setCompareId(null);
    setStopped(null);
  }

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (files.length === 0) return;

    setIsAdding(true);
    clearResults();
    const newErrors: string[] = [];
    const added: ImageItem[] = [];
    const room = MAX_COMPRESS_FILES - items.length;

    for (const file of files) {
      if (added.length >= room) {
        newErrors.push(`You can compress up to ${MAX_COMPRESS_FILES} images at a time. Extra images were skipped.`);
        break;
      }
      const check = await validateImageForPdf(file);
      if ('error' in check) {
        newErrors.push(check.error);
        continue;
      }
      try {
        const item = await createImageItem(file, check.kind);
        trackUrl(item.previewUrl);
        added.push(item);
      } catch {
        newErrors.push(`${file.name} could not be read. It may be corrupted or in an unsupported format.`);
      }
    }

    if (added.length > 0) {
      trackEvent('upload_started', { tool: TOOL, file_count: added.length });
      setItems((current) => [...current, ...added]);
    }
    setErrors(newErrors);
    setIsAdding(false);
    // Advisory check after the files are listed, so it never delays adding them.
    for (const item of added) {
      if (await detectTransparency(item.source, item.kind)) {
        setTransparentIds((current) => new Set(current).add(item.id));
      }
    }
  }

  function removeItem(id: string) {
    setItems((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return current.filter((item) => item.id !== id);
    });
    setTransparentIds((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    setResults((current) => {
      const next = { ...current };
      const removed = next[id];
      if (removed?.ok) URL.revokeObjectURL(removed.url);
      delete next[id];
      return next;
    });
    if (compareId === id) setCompareId(null);
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: TOOL, file_count: items.length });
    items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    clearResults();
    setItems([]);
    setErrors([]);
    setTransparentIds(new Set());
  }

  function changeSetting<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      clearResults();
    };
  }

  async function handleCompress() {
    if (items.length === 0 || progress) return;
    const mode: CompressMode =
      modeKind === 'target' ? { kind: 'target', maxKB: targetKB } : { kind: 'quality', quality: quality / 100 };
    clearResults();
    setErrors([]);
    cancelRef.current = false;
    trackEvent('processing_started', { tool: TOOL, file_count: items.length, mode: modeKind, format });

    const next: Record<string, ItemResult> = {};
    let totalOut = 0;
    let firstErrorType = '';
    for (let i = 0; i < items.length; i += 1) {
      // Cancel takes effect between images; finished results stay downloadable.
      if (cancelRef.current) break;
      setProgress({ current: i + 1, total: items.length });
      const item = items[i];
      try {
        const output = await compressImageOffThread(item, { mode, format, maxSide, nameSuffix: converter ? '' : undefined });
        next[item.id] = { ok: true, output, url: trackUrl(URL.createObjectURL(output.blob)) };
        totalOut += output.blob.size;
      } catch (error) {
        if (!firstErrorType) firstErrorType = errorTypeOf(error);
        const message =
          error instanceof Error && /webp/i.test(error.message)
            ? error.message
            : error instanceof Error && /memory/i.test(error.message)
              ? 'Your browser ran out of memory. Try a smaller maximum size.'
              : 'This image could not be compressed.';
        next[item.id] = { ok: false, error: message };
      }
      // Show results as they arrive on long batches.
      setResults({ ...next });
    }
    setProgress(null);
    const finished = Object.keys(next).length;
    if (cancelRef.current && finished < items.length) {
      cancelRef.current = false;
      setStopped({ done: finished, total: items.length });
      trackEvent('processing_cancelled', { tool: TOOL, file_count: items.length, done_count: finished });
      const firstDone = items.find((item) => next[item.id]?.ok);
      if (firstDone) setCompareId(firstDone.id);
      return;
    }
    cancelRef.current = false;
    const failed = Object.values(next).filter((r) => !r.ok).length;
    if (failed === items.length) {
      trackEvent('processing_failed', {
        tool: TOOL,
        error_type: firstErrorType || 'unknown',
        file_type: [...new Set(items.map((item) => item.kind))].join(','),
      });
    } else trackEvent('processing_completed', { tool: TOOL, file_count: items.length - failed, output_size_bucket: sizeBucket(totalOut) });
    const first = items.find((item) => next[item.id]?.ok);
    if (first) setCompareId(first.id);
  }

  const successful = useMemo(
    () =>
      items.flatMap((item) => {
        const result = results[item.id];
        return result?.ok ? [{ item, output: result.output, url: result.url }] : [];
      }),
    [items, results]
  );

  function downloadOne(output: CompressedImage) {
    downloadBlob(output.blob, smartNameFromFile(output.name, output.blob.size, 'image'));
    trackEvent('download_completed', { tool: TOOL, file_count: 1 });
    setDownloadedFor(results);
  }

  async function downloadAll() {
    const { createZip } = await import('@/lib/zip');
    const zip = await createZip(
      successful.map(({ output }) => ({ name: smartNameFromFile(output.name, output.blob.size, 'image'), data: output.blob }))
    );
    downloadBlob(zip, smartFileName(converter ? 'converted-images' : 'compressed-images', zip.size, 'zip'));
    trackEvent('download_completed', { tool: TOOL, file_count: successful.length, zip: true });
    setDownloadedFor(results);
  }

  const busy = isAdding || progress !== null;
  const flattenedCount = items.filter(
    (item) => transparentIds.has(item.id) && resolveOutputMime(item.kind, format) === 'image/jpeg'
  ).length;
  const compareEntry = successful.find(({ item }) => item.id === compareId);
  const hasResults = Object.keys(results).length > 0;
  const downloadRef = useRevealDownload(hasResults && !progress && successful.length > 0);
  const shareFiles = useMemo(
    () => successful.map(({ output }) => ({ blob: output.blob, fileName: smartNameFromFile(output.name, output.blob.size, 'image') })),
    [successful]
  );
  const actionLabel = converter
    ? `Convert ${items.length > 1 ? `${items.length} images` : 'image'} to ${outputLabel}`
    : items.length > 1
      ? `Compress ${items.length} images`
      : 'Compress image';

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      {urlPreset && (
        <SizePresetSync
          config={urlPreset}
          onPreset={({ size }) => {
            if (size === null) return;
            setModeKind('target');
            setCustomKB('');
            changeSetting(setTargetKB)(size);
          }}
        />
      )}
      <input
        ref={fileInputRef}
        data-testid="tool-file-input"
        type="file"
        multiple
        accept={TOOL_DEFAULT_ACCEPT}
        onChange={(event) => handleFiles(event.target.files)}
        className="sr-only"
        id="image-compressor-input"
        aria-label={converter ? `Choose ${converter.inputLabel} images to convert` : 'Choose images to compress'}
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 p-4 sm:p-6 lg:p-8">
          {items.length === 0 ? (
            <label
              htmlFor="image-compressor-input"
              className="upload-zone flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFiles(event.dataTransfer.files);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">
                {converter ? `Choose ${converter.inputLabel} images` : 'Choose images'}
              </span>
              <span className="mt-2 text-sm text-gray-600">
                JPG, PNG, WebP, or HEIC · up to {MAX_COMPRESS_FILES} images, {MAX_IMAGE_SIZE_MB}MB each
              </span>
            </label>
          ) : (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold">
                  {items.length} image{items.length === 1 ? '' : 's'}
                </h2>
                <div className="flex gap-2">
                  <label
                    htmlFor="image-compressor-input"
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

              {successful.length > 0 && converter?.output !== 'png' && (
                <div className="mb-4">
                  <ResultSummary
                    items={successful.map(({ output }) => ({ originalSize: output.originalSize, outputSize: output.blob.size }))}
                    label="image"
                  />
                </div>
              )}

              <ul className="space-y-2" data-testid="image-list">
                {items.map((item) => {
                  const result = results[item.id];
                  return (
                    <li
                      key={item.id}
                      data-testid="image-item"
                      className={`flex flex-wrap items-center gap-3 border p-2 sm:flex-nowrap ${
                        compareId === item.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                      <img
                        src={result?.ok ? result.url : item.previewUrl}
                        alt=""
                        className="h-14 w-14 flex-none border border-gray-200 bg-white object-contain"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                        {!result && (
                          <p className="text-xs text-gray-600">
                            {item.width}×{item.height}px · {formatBytes(item.size)}
                          </p>
                        )}
                        {result?.ok && (
                          <p className="text-xs text-gray-700" data-testid="item-result">
                            {formatBytes(result.output.originalSize)} → <strong>{formatBytes(result.output.blob.size)}</strong>
                            {' · '}
                            {result.output.keptOriginal ? (
                              <span className="text-gray-600">already optimized, original kept</span>
                            ) : (
                              <span className={result.output.sizeValid ? 'font-semibold text-green-700' : 'font-semibold text-amber-700'}>
                                {result.output.sizeValid
                                  ? sizeChangeLabel(percentSaved(result.output.originalSize, result.output.blob.size))
                                  : `over ${targetKB}KB (smallest possible)`}
                              </span>
                            )}
                            {' · '}
                            {result.output.width}×{result.output.height}px
                          </p>
                        )}
                        {result && result.ok === false && <p className="text-xs font-medium text-red-700">{result.error}</p>}
                      </div>
                      <div className="flex flex-none gap-1">
                        {result?.ok && (
                          <>
                            <button
                              type="button"
                              onClick={() => setCompareId(item.id)}
                              className="min-h-11 border border-gray-300 bg-white px-2 text-xs font-semibold hover:border-blue-500"
                              aria-label={`Compare ${item.name}`}
                            >
                              Compare
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadOne(result.output)}
                              className="flex h-11 w-11 items-center justify-center bg-green-700 text-white hover:bg-green-800"
                              aria-label={`Download ${result.output.name}`}
                            >
                              <Download size={16} aria-hidden="true" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          disabled={busy}
                          aria-label={`Remove ${item.name}`}
                          className="flex h-11 w-11 items-center justify-center border border-gray-300 bg-white text-red-700 disabled:opacity-40"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {isAdding && (
            <p role="status" className="mt-4 text-sm text-gray-700">Reading images...</p>
          )}

          {errors.length > 0 && (
            <div role="alert" data-testid="tool-error" className="mt-4 space-y-1 text-sm font-medium text-red-700">
              {errors.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          )}

          {progress && (
            <ToolProgress
              label={`${progressVerb} image ${progress.current} of ${progress.total}...`}
              done={progress.current - 1}
              total={progress.total}
              onCancel={progress.total > 1 ? () => (cancelRef.current = true) : undefined}
              cancelLabel="Stop after this image"
            />
          )}

          {stopped && !progress && (
            <p role="status" data-testid="job-stopped" className="mt-4 border-l-4 border-gray-400 bg-gray-50 p-3 text-sm text-gray-800">
              Stopped. {stopped.done} of {stopped.total} images finished
              {stopped.done > 0 ? ' and ready to download.' : '.'} Press {converter ? 'Convert' : 'Compress'} to run the
              whole batch again.
            </p>
          )}

          {hasResults && !progress && successful.length > 0 && (
            <div className="mt-6 space-y-4 border-t border-gray-200 pt-6" data-testid="tool-result">
              {compareEntry && (
                <BeforeAfterSlider beforeUrl={compareEntry.item.previewUrl} afterUrl={compareEntry.url} label={compareEntry.item.name} />
              )}
              {successful.length === 1 ? (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={() => downloadOne(successful[0].output)}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Download size={18} aria-hidden="true" />
                  Download image
                </button>
              ) : (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={downloadAll}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Archive size={18} aria-hidden="true" />
                  Download all ({successful.length}) as ZIP
                </button>
              )}
              <ShareFileButton files={shareFiles} tool={TOOL} onShared={() => setDownloadedFor(results)} />
              <DownloadFeedback visible={!progress && successful.length > 0 && downloadedFor === results} tool={TOOL} />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center gap-3">
            <ImageDown className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">{converter ? `Convert to ${outputLabel}` : 'Compression settings'}</h2>
          </div>

          <fieldset hidden={converter?.output === 'png'}>
            <legend className="mb-2 text-sm font-medium">Compress by</legend>
            <div className="grid grid-cols-2 gap-2">
              {(['target', 'quality'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={modeKind === kind}
                  onClick={() => changeSetting(setModeKind)(kind)}
                  className={`min-h-11 border px-2 text-sm font-semibold ${
                    modeKind === kind ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'
                  }`}
                >
                  {kind === 'target' ? 'Max file size' : 'Quality'}
                </button>
              ))}
            </div>
          </fieldset>

          {converter?.output === 'png' ? null : modeKind === 'target' ? (
            <div className="mt-4">
              <span className="mb-2 block text-sm font-medium">Maximum size per image</span>
              <div className="grid grid-cols-3 gap-2">
                {QUICK_TARGETS.map((kb) => (
                  <button
                    key={kb}
                    type="button"
                    aria-pressed={targetKB === kb && customKB === ''}
                    onClick={() => {
                      setCustomKB('');
                      changeSetting(setTargetKB)(kb);
                    }}
                    className={`min-h-11 border px-2 text-sm font-semibold ${
                      targetKB === kb && customKB === '' ? 'border-blue-700 bg-blue-50 text-blue-800' : 'border-gray-300 bg-white hover:border-blue-500'
                    }`}
                  >
                    {kb}KB
                  </button>
                ))}
              </div>
              <label className="mt-3 block text-sm font-medium">
                Custom size (KB)
                <input
                  type="number"
                  inputMode="numeric"
                  min={5}
                  max={10240}
                  placeholder="e.g. 75"
                  value={customKB}
                  onChange={(event) => {
                    setCustomKB(event.target.value);
                    const value = Math.round(Number(event.target.value));
                    if (Number.isFinite(value) && value >= 5) changeSetting(setTargetKB)(Math.min(10240, value));
                  }}
                  className="mt-1 w-full"
                />
              </label>
            </div>
          ) : (
            <label className="mt-4 block text-sm font-medium">
              Quality: {quality}%
              <input
                type="range"
                min={10}
                max={95}
                step={5}
                value={quality}
                onChange={(event) => changeSetting(setQuality)(Number(event.target.value))}
                className="mt-2 w-full"
              />
              <span className="mt-1 block text-xs text-gray-600">70–80% keeps photos sharp at a much smaller size.</span>
            </label>
          )}

          {converter ? (
            <p className="mt-5 text-sm font-medium" data-testid="output-format">
              Output format: <strong>{outputLabel}</strong>
            </p>
          ) : (
            <label className="mt-5 block text-sm font-medium">
              Output format
              <select
                value={format}
                onChange={(event) => changeSetting(setFormat)(event.target.value as OutputFormat)}
                className="mt-1 w-full"
              >
                <option value="original">Same as original</option>
                <option value="jpeg">JPG</option>
                <option value="webp">WebP</option>
              </select>
            </label>
          )}

          <label className="mt-4 block text-sm font-medium">
            Maximum width/height
            <select
              value={maxSide ?? ''}
              onChange={(event) => changeSetting(setMaxSide)(event.target.value ? Number(event.target.value) : null)}
              className="mt-1 w-full"
            >
              {MAX_SIDES.map((option) => (
                <option key={option.label} value={option.value ?? ''}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <TransparencyNotice
            count={flattenedCount}
            total={items.length}
            alternative={
              !converter ? (
                'Choose “Same as original” or WebP as the output format to keep it.'
              ) : converter.toolId === 'webp-to-jpg' ? (
                <>
                  Need it see-through? Use{' '}
                  <Link href="/tools/webp-to-png" className="font-semibold underline">WebP to PNG</Link> instead.
                </>
              ) : (
                <>
                  Need it see-through and smaller? Use the{' '}
                  <Link href="/tools/image-compressor" className="font-semibold underline">Image Compressor</Link> with WebP output.
                </>
              )
            }
          />
          <HeavyJobNotice
            job={items.length > 0 ? { totalBytes: items.reduce((sum, item) => sum + item.size, 0), pages: items.length, rendersPages: true, unit: 'images' } : null}
          />

          <button
            ref={actionRef}
            type="button"
            onClick={handleCompress}
            disabled={items.length === 0 || busy}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLabel}
          </button>
          {hasResults && !busy && (
            <button
              type="button"
              onClick={clearResults}
              className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 border border-gray-300 bg-white text-sm font-semibold hover:border-blue-500"
            >
              <RotateCcw size={16} aria-hidden="true" /> Change settings
            </button>
          )}
          {!converter && (
            <p className="mt-4 text-xs leading-5 text-gray-600">
              PNG stays lossless in “Same as original” mode, so only resizing makes it smaller. Choose JPG for the
              biggest savings on photos.
            </p>
          )}
          {converter?.output === 'png' && (
            <p className="mt-4 text-xs leading-5 text-gray-600">
              PNG is lossless, so files are usually larger than the JPG you started with.
            </p>
          )}
          {converter?.output === 'webp' && (
            <p className="mt-4 text-xs leading-5 text-gray-600">
              75–85% quality usually looks the same as the original JPG at a noticeably smaller size.
            </p>
          )}
        </aside>
      </div>
      <MobileActionBar
        active={items.length > 0 && !hasResults}
        targetRef={actionRef}
        label={progress ? `${progressVerb}...` : actionLabel}
        status={`${items.length} image${items.length === 1 ? '' : 's'} · ${formatBytes(items.reduce((sum, item) => sum + item.size, 0))}`}
        disabled={items.length === 0 || busy}
        onAction={handleCompress}
      />
    </div>
  );
}

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, Download, Lock, Plus, Ruler, Trash2, Unlock, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import MobileActionBar from './tool-ui/MobileActionBar';
import ShareFileButton from './tool-ui/ShareFileButton';
import ToolProgress from './tool-ui/ToolProgress';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import TransparencyNotice from './tool-ui/TransparencyNotice';
import { createImageItem, validateImageForPdf, MAX_IMAGE_SIZE_MB, type ImageItem } from '@/processing/imagesToPdf';
import { MAX_COMPRESS_FILES, resolveOutputMime, type OutputFormat } from '@/processing/imageCompress';
import { detectTransparency } from '@/processing/transparency';
import {
  DEFAULT_DPI,
  fromPixels,
  planResize,
  resizeImage,
  toPixels,
  type FitMode,
  type ResizedImage,
  type ResizeSettings,
  type SizeUnit,
} from '@/processing/resizeImage';
import { smartFileName, smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';

const TOOL = 'resize-image';
const ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif';
const UNITS: { value: SizeUnit; label: string }[] = [
  { value: 'px', label: 'Pixels' },
  { value: 'cm', label: 'cm' },
  { value: 'mm', label: 'mm' },
  { value: 'in', label: 'Inches' },
  { value: 'percent', label: '%' },
];
const DPIS = [72, 96, 150, 200, 300, 600];
const FITS: { value: FitMode; label: string; hint: string }[] = [
  { value: 'crop', label: 'Crop to fit', hint: 'Fills the size; trims the edges evenly.' },
  { value: 'pad', label: 'Add border', hint: 'Keeps the whole picture; fills the gap.' },
  { value: 'stretch', label: 'Stretch', hint: 'Fills the size; may distort faces.' },
];

export interface ResizePreset {
  label: string;
  unit: SizeUnit;
  width: number;
  height: number;
  dpi?: number;
}

export const RESIZE_PRESETS: ResizePreset[] = [
  { label: 'Passport photo 3.5 × 4.5 cm', unit: 'cm', width: 3.5, height: 4.5, dpi: 300 },
  { label: 'Stamp size 2 × 2.5 cm', unit: 'cm', width: 2, height: 2.5, dpi: 300 },
  { label: 'US visa 2 × 2 in', unit: 'in', width: 2, height: 2, dpi: 300 },
  { label: 'Square post 1080 × 1080 px', unit: 'px', width: 1080, height: 1080 },
  { label: 'Full HD 1920 × 1080 px', unit: 'px', width: 1920, height: 1080 },
  { label: 'Half size (50%)', unit: 'percent', width: 50, height: 50 },
];

type ItemResult = { ok: true; output: ResizedImage; url: string } | { ok: false; error: string };

const round2 = (value: number) => Math.round(value * 100) / 100;

export default function ResizeImageTool() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [items, setItems] = useState<ImageItem[]>([]);
  const [results, setResults] = useState<Record<string, ItemResult>>({});
  const [downloadedFor, setDownloadedFor] = useState<Record<string, ItemResult> | null>(null);
  const [unit, setUnit] = useState<SizeUnit>('px');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [dpi, setDpi] = useState(DEFAULT_DPI);
  const [keepAspect, setKeepAspect] = useState(true);
  const [fit, setFit] = useState<FitMode>('crop');
  const [format, setFormat] = useState<OutputFormat>('original');
  const [background, setBackground] = useState('#ffffff');
  const [isAdding, setIsAdding] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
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

  function clearResults() {
    setResults((current) => {
      Object.values(current).forEach((result) => result.ok && URL.revokeObjectURL(result.url));
      return {};
    });
    setStopped(null);
  }

  const first = items[0];
  const aspect = first ? first.height / first.width : 1;

  function seedSize(item: ImageItem, nextUnit = unit, nextDpi = dpi) {
    if (nextUnit === 'percent') {
      setWidth('100');
      setHeight('100');
      return;
    }
    setWidth(String(round2(fromPixels(item.width, nextUnit, nextDpi))));
    setHeight(String(round2(fromPixels(item.height, nextUnit, nextDpi))));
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
        newErrors.push(`You can resize up to ${MAX_COMPRESS_FILES} images at a time. Extra images were skipped.`);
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
      if (items.length === 0 && !width) seedSize(added[0]);
      setItems((current) => [...current, ...added]);
    }
    setErrors(newErrors);
    setIsAdding(false);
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
      if (next[id]?.ok) URL.revokeObjectURL((next[id] as { url: string }).url);
      delete next[id];
      return next;
    });
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: TOOL, file_count: items.length });
    setTransparentIds(new Set());
    items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    clearResults();
    setItems([]);
    setErrors([]);
    setWidth('');
    setHeight('');
  }

  function changeUnit(next: SizeUnit) {
    clearResults();
    const w = Number(width);
    const h = Number(height);
    if (next === 'percent') {
      setWidth('100');
      setHeight('100');
    } else if (unit === 'percent' || !Number.isFinite(w) || w <= 0) {
      if (first) seedSize(first, next);
    } else {
      setWidth(String(round2(fromPixels(toPixels(w, unit, dpi), next, dpi))));
      if (Number.isFinite(h) && h > 0) setHeight(String(round2(fromPixels(toPixels(h, unit, dpi), next, dpi))));
    }
    setUnit(next);
  }

  function changeWidth(value: string) {
    clearResults();
    setWidth(value);
    const w = Number(value);
    if (keepAspect && unit !== 'percent' && Number.isFinite(w) && w > 0) {
      setHeight(String(unit === 'px' ? Math.round(w * aspect) : round2(w * aspect)));
    }
    if (unit === 'percent') setHeight(value);
  }

  function changeHeight(value: string) {
    clearResults();
    setHeight(value);
    const h = Number(value);
    if (keepAspect && unit !== 'percent' && Number.isFinite(h) && h > 0) {
      setWidth(String(unit === 'px' ? Math.round(h / aspect) : round2(h / aspect)));
    }
  }

  function applyPreset(preset: ResizePreset) {
    clearResults();
    setUnit(preset.unit);
    setWidth(String(preset.width));
    setHeight(String(preset.height));
    if (preset.dpi) setDpi(preset.dpi);
    if (preset.unit !== 'percent') setKeepAspect(false);
  }

  const settings: ResizeSettings | null = useMemo(() => {
    const w = Number(width);
    const h = Number(height);
    if (!Number.isFinite(w) || w <= 0) return null;
    if (unit !== 'percent' && !keepAspect && (!Number.isFinite(h) || h <= 0)) return null;
    if (unit === 'percent' && w > 1000) return null;
    return { unit, width: w, height: h || w, dpi, keepAspect, fit };
  }, [width, height, unit, dpi, keepAspect, fit]);

  const previewPlan = first && settings ? planResize(first.width, first.height, settings) : null;

  async function handleResize() {
    if (items.length === 0 || progress || !settings) return;
    clearResults();
    setErrors([]);
    cancelRef.current = false;
    trackEvent('processing_started', { tool: TOOL, file_count: items.length, unit, fit });
    const next: Record<string, ItemResult> = {};
    let totalOut = 0;
    let firstErrorType = '';
    for (let i = 0; i < items.length; i += 1) {
      // Cancel takes effect between images; finished results stay downloadable.
      if (cancelRef.current) break;
      setProgress({ current: i + 1, total: items.length });
      const item = items[i];
      try {
        const output = await resizeImage(item, { ...settings, format, background });
        next[item.id] = { ok: true, output, url: trackUrl(URL.createObjectURL(output.blob)) };
        totalOut += output.blob.size;
      } catch (error) {
        if (!firstErrorType) firstErrorType = errorTypeOf(error);
        next[item.id] = {
          ok: false,
          error: error instanceof Error && /memory|canvas/i.test(error.message)
            ? 'This size is too large for your browser. Try a smaller size or DPI.'
            : 'This image could not be resized.',
        };
      }
      setResults({ ...next });
    }
    setProgress(null);
    const finished = Object.keys(next).length;
    if (cancelRef.current && finished < items.length) {
      cancelRef.current = false;
      setStopped({ done: finished, total: items.length });
      trackEvent('processing_cancelled', { tool: TOOL, file_count: items.length, done_count: finished });
      return;
    }
    cancelRef.current = false;
    const failed = Object.values(next).filter((r) => !r.ok).length;
    if (failed === items.length) trackEvent('processing_failed', { tool: TOOL, error_type: firstErrorType || 'unknown' });
    else trackEvent('processing_completed', { tool: TOOL, file_count: items.length - failed, output_size_bucket: sizeBucket(totalOut) });
  }

  const successful = useMemo(
    () =>
      items.flatMap((item) => {
        const result = results[item.id];
        return result?.ok ? [{ item, output: result.output, url: result.url }] : [];
      }),
    [items, results]
  );

  function downloadOne(output: ResizedImage) {
    downloadBlob(output.blob, smartNameFromFile(output.name, output.blob.size, 'image'));
    trackEvent('download_completed', { tool: TOOL, file_count: 1 });
    setDownloadedFor(results);
  }

  async function downloadAll() {
    const { createZip } = await import('@/lib/zip');
    const zip = await createZip(
      successful.map(({ output }) => ({ name: smartNameFromFile(output.name, output.blob.size, 'image'), data: output.blob }))
    );
    downloadBlob(zip, smartFileName('resized-images', zip.size, 'zip'));
    trackEvent('download_completed', { tool: TOOL, file_count: successful.length, zip: true });
    setDownloadedFor(results);
  }

  const busy = isAdding || progress !== null;
  const flattenedCount = items.filter(
    (item) => transparentIds.has(item.id) && resolveOutputMime(item.kind, format) === 'image/jpeg'
  ).length;
  const hasResults = Object.keys(results).length > 0;
  const downloadRef = useRevealDownload(hasResults && !progress && successful.length > 0);
  const shareFiles = useMemo(
    () => successful.map(({ output }) => ({ blob: output.blob, fileName: smartNameFromFile(output.name, output.blob.size, 'image') })),
    [successful]
  );
  const actionLabel = items.length > 1 ? `Resize ${items.length} images` : 'Resize image';
  const showFit = unit !== 'percent' && !keepAspect;
  const unitSuffix = unit === 'percent' ? '%' : unit === 'in' ? 'in' : unit;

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
        id="resize-image-input"
        aria-label="Choose images to resize"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 p-4 sm:p-6 lg:p-8">
          {items.length === 0 ? (
            <label
              htmlFor="resize-image-input"
              className="upload-zone flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFiles(event.dataTransfer.files);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">Choose images</span>
              <span className="mt-2 text-sm text-gray-600">
                JPG, PNG, WebP or HEIC · up to {MAX_COMPRESS_FILES} images, {MAX_IMAGE_SIZE_MB}MB each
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
                    htmlFor="resize-image-input"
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
              <ul className="space-y-2" data-testid="image-list">
                {items.map((item) => {
                  const result = results[item.id];
                  return (
                    <li key={item.id} data-testid="image-item" className="flex flex-wrap items-center gap-3 border border-gray-200 bg-gray-50 p-2 sm:flex-nowrap">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                      <img src={result?.ok ? result.url : item.previewUrl} alt="" className="h-14 w-14 flex-none border border-gray-200 bg-white object-contain" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                        <p className="text-xs text-gray-700" data-testid={result?.ok ? 'item-result' : undefined}>
                          {item.width}×{item.height}px
                          {result?.ok && (
                            <>
                              {' → '}
                              <strong>
                                {result.output.width}×{result.output.height}px
                              </strong>
                              {' · '}
                              {formatBytes(result.output.blob.size)}
                            </>
                          )}
                          {!result && ` · ${formatBytes(item.size)}`}
                        </p>
                        {result && result.ok === false && <p className="text-xs font-medium text-red-700">{result.error}</p>}
                      </div>
                      <div className="flex flex-none gap-1">
                        {result?.ok && (
                          <button
                            type="button"
                            onClick={() => downloadOne(result.output)}
                            className="flex h-11 w-11 items-center justify-center bg-green-700 text-white hover:bg-green-800"
                            aria-label={`Download ${result.output.name}`}
                          >
                            <Download size={16} aria-hidden="true" />
                          </button>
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

          {isAdding && <p role="status" className="mt-4 text-sm text-gray-700">Reading images...</p>}

          {errors.length > 0 && (
            <div role="alert" data-testid="tool-error" className="mt-4 space-y-1 text-sm font-medium text-red-700">
              {errors.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          )}

          {progress && (
            <ToolProgress
              label={`Resizing image ${progress.current} of ${progress.total}...`}
              done={progress.current - 1}
              total={progress.total}
              onCancel={progress.total > 1 ? () => (cancelRef.current = true) : undefined}
              cancelLabel="Stop after this image"
            />
          )}

          {stopped && !progress && (
            <p role="status" data-testid="job-stopped" className="mt-4 border-l-4 border-gray-400 bg-gray-50 p-3 text-sm text-gray-800">
              Stopped. {stopped.done} of {stopped.total} images finished
              {stopped.done > 0 ? ' and ready to download.' : '.'} Press Resize to run the whole batch again.
            </p>
          )}

          {hasResults && !progress && successful.length > 0 && (
            <div className="mt-6 space-y-4 border-t border-gray-200 pt-6" data-testid="tool-result">
              {successful.length === 1 ? (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={() => downloadOne(successful[0].output)}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Download size={18} aria-hidden="true" />
                  Download resized image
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
            <Ruler className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">New size</h2>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Unit</legend>
            <div className="grid grid-cols-5 gap-1" role="group">
              {UNITS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={unit === option.value}
                  onClick={() => changeUnit(option.value)}
                  className={`min-h-11 border px-1 text-sm font-semibold ${
                    unit === option.value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          {unit === 'percent' ? (
            <label className="mt-4 block text-sm font-medium">
              Scale (%)
              <input
                type="number"
                inputMode="decimal"
                min={1}
                max={1000}
                value={width}
                onChange={(event) => changeWidth(event.target.value)}
                className="mt-1 w-full"
                data-testid="resize-percent"
              />
            </label>
          ) : (
            <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-end gap-2">
              <label className="block text-sm font-medium">
                Width ({unitSuffix})
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={width}
                  onChange={(event) => changeWidth(event.target.value)}
                  className="mt-1 w-full"
                  data-testid="resize-width"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  clearResults();
                  setKeepAspect(!keepAspect);
                }}
                aria-pressed={keepAspect}
                aria-label={keepAspect ? 'Proportions locked' : 'Proportions unlocked'}
                title={keepAspect ? 'Keep proportions: on' : 'Keep proportions: off'}
                className={`flex h-11 w-11 items-center justify-center border ${keepAspect ? 'border-blue-700 bg-blue-50 text-blue-800' : 'border-gray-300 bg-white text-gray-600'}`}
              >
                {keepAspect ? <Lock size={16} aria-hidden="true" /> : <Unlock size={16} aria-hidden="true" />}
              </button>
              <label className="block text-sm font-medium">
                Height ({unitSuffix})
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={height}
                  onChange={(event) => changeHeight(event.target.value)}
                  className="mt-1 w-full"
                  data-testid="resize-height"
                />
              </label>
            </div>
          )}

          {unit !== 'px' && unit !== 'percent' && (
            <label className="mt-4 block text-sm font-medium">
              Print resolution (DPI)
              <select
                value={dpi}
                onChange={(event) => {
                  clearResults();
                  setDpi(Number(event.target.value));
                }}
                className="mt-1 w-full"
              >
                {DPIS.map((value) => (
                  <option key={value} value={value}>
                    {value} DPI{value === 300 ? ' (photo print)' : ''}
                  </option>
                ))}
              </select>
            </label>
          )}

          {showFit && (
            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-medium">If the shape is different</legend>
              <div className="space-y-1">
                {FITS.map((option) => (
                  <label key={option.value} className="flex min-h-11 cursor-pointer items-start gap-2 border border-gray-200 bg-white p-2 text-sm">
                    <input
                      type="radio"
                      name="resize-fit"
                      value={option.value}
                      checked={fit === option.value}
                      onChange={() => {
                        clearResults();
                        setFit(option.value);
                      }}
                      className="mt-1"
                    />
                    <span>
                      <span className="font-semibold">{option.label}</span>
                      <span className="block text-xs text-gray-600">{option.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
              {fit === 'pad' && (
                <label className="mt-2 flex items-center gap-2 text-sm font-medium">
                  Border colour
                  <input type="color" value={background} onChange={(event) => setBackground(event.target.value)} className="h-9 w-14" />
                </label>
              )}
            </fieldset>
          )}

          <label className="mt-4 block text-sm font-medium">
            Save as
            <select
              value={format}
              onChange={(event) => {
                clearResults();
                setFormat(event.target.value as OutputFormat);
              }}
              className="mt-1 w-full"
            >
              <option value="original">Same as original</option>
              <option value="jpeg">JPG</option>
              <option value="png">PNG</option>
              <option value="webp">WebP</option>
            </select>
          </label>

          {previewPlan && (
            <p className="mt-4 border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900" data-testid="resize-preview" aria-live="polite">
              Output: <strong>{previewPlan.width} × {previewPlan.height} px</strong>
              {unit !== 'px' && unit !== 'percent' && ` at ${dpi} DPI`}
              {items.length > 1 && keepAspect && ' (first image; others keep their own shape)'}
            </p>
          )}

          <TransparencyNotice
            count={flattenedCount}
            total={items.length}
            fill={background.toLowerCase() === '#ffffff' ? 'white' : 'the border colour'}
            alternative="Save as PNG or WebP to keep it."
          />
          <HeavyJobNotice
            job={items.length > 0 ? { totalBytes: items.reduce((sum, item) => sum + item.size, 0), pages: items.length, rendersPages: true, unit: 'images' } : null}
          />

          <button
            ref={actionRef}
            type="button"
            onClick={handleResize}
            disabled={items.length === 0 || busy || !settings}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLabel}
          </button>

          <details className="mt-5 text-sm">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold text-blue-800">Common sizes</summary>
            <div className="mt-2 grid gap-1">
              {RESIZE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="min-h-11 border border-gray-300 bg-white px-3 text-left text-sm hover:border-blue-500"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </details>
        </aside>
      </div>
      <MobileActionBar
        active={items.length > 0 && !hasResults}
        targetRef={actionRef}
        label={progress ? 'Resizing...' : actionLabel}
        status={previewPlan ? `${previewPlan.width} × ${previewPlan.height} px` : `${items.length} image${items.length === 1 ? '' : 's'}`}
        disabled={items.length === 0 || busy || !settings}
        onAction={handleResize}
      />
    </div>
  );
}

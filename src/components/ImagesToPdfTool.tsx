'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileText, Plus, RotateCcw, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import PassFailSeal from './PassFailSeal';
import FileQueue, { moveInArray } from './tool-ui/FileQueue';
import ToolProgress from './tool-ui/ToolProgress';
import SizePresetSync from './SizePresetSync';
import type { SizePresetConfig } from '@/lib/sizePreset';
import MobileActionBar from './tool-ui/MobileActionBar';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import OutputPreview from './tool-ui/OutputPreview';
import ShareFileButton from './tool-ui/ShareFileButton';
import {
  MAX_IMAGE_COUNT,
  MAX_IMAGE_SIZE_MB,
  createImageItem,
  createPdfFromImages,
  validateImageForPdf,
  type ImageItem,
  type Margin,
  type Orientation,
  type PageSize,
} from '@/processing/imagesToPdf';
import type { BuiltPdf } from '@/processing/pdfBuildRunner';
import { errorTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';
import { smartFileName } from '@/lib/fileNames';
import { downloadBlob } from '@/lib/download';

const SIZE_LIMITS: { label: string; value: number | null }[] = [
  { label: 'No limit', value: null },
  { label: '50KB', value: 50 },
  { label: '100KB', value: 100 },
  { label: '200KB', value: 200 },
  { label: '300KB', value: 300 },
  { label: '500KB', value: 500 },
];

const ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif';

function formatKB(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)}MB` : `${Math.round(bytes / 1024)}KB`;
}

export default function ImagesToPdfTool({
  initialMaxKB = 200,
  urlPreset,
}: {
  initialMaxKB?: number | null;
  urlPreset?: SizePresetConfig;
}) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [items, setItems] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSize>('a4');
  const [orientation, setOrientation] = useState<Orientation>('auto');
  const [margin, setMargin] = useState<Margin>('small');
  const [maxKB, setMaxKB] = useState<number | null>(initialMaxKB);
  const [isAdding, setIsAdding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressLabel, setProgressLabel] = useState('');
  const [progressStep, setProgressStep] = useState<{ done: number; total: number } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState<BuiltPdf | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [downloadedFor, setDownloadedFor] = useState<BuiltPdf | null>(null);
  const downloadRef = useRevealDownload(Boolean(result?.sizeValid));
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const itemsRef = useRef<ImageItem[]>([]);
  const actionRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => setIsHydrated(true), []);
  useEffect(() => trackEvent('tool_view', { tool: 'jpg-to-pdf' }), []);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(() => () => itemsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl)), []);

  function invalidateResult() {
    setResult(null);
    setFailure(null);
  }

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (files.length === 0) return;

    setIsAdding(true);
    setResult(null);
    setFailure(null);
    const newErrors: string[] = [];
    const added: ImageItem[] = [];
    const room = MAX_IMAGE_COUNT - items.length;

    for (const file of files) {
      if (added.length >= room) {
        newErrors.push(`You can add up to ${MAX_IMAGE_COUNT} images per PDF. Extra images were skipped.`);
        break;
      }
      const check = await validateImageForPdf(file);
      if ('error' in check) {
        newErrors.push(check.error);
        continue;
      }
      try {
        added.push(await createImageItem(file, check.kind));
      } catch {
        newErrors.push(`${file.name} could not be read. It may be corrupted or in an unsupported format.`);
      }
    }

    if (added.length > 0) {
      trackEvent('upload_started', { tool: 'jpg-to-pdf', file_count: added.length });
      setItems((current) => [...current, ...added]);
    }
    setErrors(newErrors);
    setIsAdding(false);
  }

  function moveItem(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    setItems((current) => moveInArray(current, from, to));
    invalidateResult();
  }

  function removeItem(id: string) {
    setItems((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return current.filter((item) => item.id !== id);
    });
    invalidateResult();
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: 'jpg-to-pdf', file_count: items.length });
    items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setItems([]);
    setResult(null);
    setFailure(null);
    setErrors([]);
    setFailure(null);
    setProgressLabel('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleCreate() {
    if (items.length === 0 || isProcessing) return;
    setIsProcessing(true);
    setErrors([]);
    setFailure(null);
    setResult(null);
    setFailure(null);
    trackEvent('processing_started', { tool: 'jpg-to-pdf', file_count: items.length });

    try {
      const built = await createPdfFromImages(items, { pageSize, orientation, margin }, maxKB, (progress) => {
        setProgressLabel(
          progress.stage === 'preparing'
            ? `Preparing image ${progress.current} of ${progress.total}`
            : progress.stage === 'downscaling'
              ? `Reducing resolution to ${progress.maxSide}px to fit ${maxKB}KB...`
              : maxKB === null
              ? 'Creating PDF...'
              : `Optimizing file size (pass ${progress.pass})...`
        );
        setProgressStep(progress.stage === 'preparing' ? { done: progress.current, total: progress.total } : null);
      });
      setResult(built);
      trackEvent('processing_completed', { tool: 'jpg-to-pdf', output_size_bucket: sizeBucket(built.blob.size) });
    } catch (error) {
      setFailure(errorTypeOf(error));
      trackEvent('processing_failed', {
        tool: 'jpg-to-pdf',
        error_type: errorTypeOf(error),
        file_type: [...new Set(items.map((item) => item.kind))].join(','),
      });
    } finally {
      setIsProcessing(false);
      setProgressLabel('');
      setProgressStep(null);
    }
  }

  function handleDownload() {
    if (!result) return;
    downloadBlob(result.blob, smartFileName('images-to-pdf', result.blob.size, 'pdf'));
    trackEvent('download_completed', { tool: 'jpg-to-pdf' });
    setDownloadedFor(result);
  }

  const shareFiles = useMemo(
    () => (result ? [{ blob: result.blob, fileName: smartFileName('images-to-pdf', result.blob.size, 'pdf') }] : []),
    [result]
  );
  const controlsDisabled = isProcessing || isAdding;

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      {urlPreset && (
        <SizePresetSync
          config={urlPreset}
          onPreset={({ size }) => {
            if (size === null) return;
            setMaxKB(size);
            setResult(null);
          }}
        />
      )}
      <input
        ref={fileInputRef}
        data-testid="tool-file-input"
        type="file"
        multiple
        accept={ACCEPT}
        onChange={(event) => handleFiles(event.target.files)}
        className="sr-only"
        id="images-to-pdf-input"
        aria-label="Choose images to convert to PDF"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 p-4 sm:p-6 lg:col-start-1 lg:row-start-1 lg:p-8">
          {items.length === 0 ? (
            <label
              htmlFor="images-to-pdf-input"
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
                JPG, PNG, WebP, or HEIC · up to {MAX_IMAGE_COUNT} images, {MAX_IMAGE_SIZE_MB}MB each
              </span>
            </label>
          ) : (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold">
                  {items.length} image{items.length === 1 ? '' : 's'} · one page each
                </h2>
                <div className="flex gap-2">
                  <label
                    htmlFor="images-to-pdf-input"
                    className="upload-zone inline-flex min-h-11 cursor-pointer items-center gap-1 border border-gray-300 px-3 text-sm font-semibold hover:border-blue-500"
                  >
                    <Plus size={16} aria-hidden="true" /> Add more
                  </label>
                  <button
                    type="button"
                    onClick={resetAll}
                    disabled={controlsDisabled}
                    className="min-h-11 border border-gray-300 px-3 text-sm font-semibold hover:border-red-500 disabled:opacity-50"
                  >
                    Clear all
                  </button>
                </div>
              </div>
              <FileQueue
                items={items.map((item) => ({
                  id: item.id,
                  name: item.name,
                  detail: `${item.width}×${item.height}px · ${formatKB(item.size)}`,
                  previewUrl: item.previewUrl,
                }))}
                onMove={moveItem}
                onRemove={removeItem}
                disabled={controlsDisabled}
                itemNoun="page"
                listLabel="Page order"
                listTestId="image-list"
                itemTestId="image-item"
              />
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
        </div>

        <div className="min-w-0 px-4 pb-4 empty:hidden sm:px-6 sm:pb-6 lg:col-start-1 lg:row-start-2 lg:-mt-8 lg:px-8 lg:pb-8">
          {failure && !isProcessing && (
            <ProcessingErrorNotice
              reason={failure}
              context={{ kind: 'image' }}
              tool="jpg-to-pdf"
              fileType={[...new Set(items.map((item) => item.kind))].join(',')}
              onRetry={handleCreate}
            />
          )}

          {isProcessing && <ToolProgress label={progressLabel} done={progressStep?.done} total={progressStep?.total} />}

          {result && (
            <div className="mt-6 border-t border-gray-200 pt-6" data-testid="tool-result">
              <PassFailSeal
                status={result.sizeValid ? 'pass' : 'fail'}
                message={result.sizeValid ? 'Ready to download' : 'Size limit not reached (best effort)'}
                details={`${result.pageCount} page${result.pageCount === 1 ? '' : 's'} · ${formatKB(result.blob.size)}`}
              />
              <button
                ref={downloadRef}
                type="button"
                onClick={handleDownload}
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
              >
                <Download size={18} aria-hidden="true" />
                Download PDF
              </button>
              <ShareFileButton
                files={shareFiles}
                tool="jpg-to-pdf"
                onShared={() => setDownloadedFor(result)}
              />
              <DownloadFeedback visible={result !== null && downloadedFor === result} tool="jpg-to-pdf" />
              <OutputPreview blob={result.blob} caption="Page 1 preview — check the order and quality" />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-l lg:border-t-0">
          <div className="mb-6 flex items-center gap-3">
            <FileText className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">PDF settings</h2>
          </div>

          <label className="block text-sm font-medium">
            Page size
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(event.target.value as PageSize);
                invalidateResult();
              }}
              className="mt-1 w-full"
            >
              <option value="a4">A4</option>
              <option value="letter">US Letter</option>
              <option value="image">Same as image</option>
            </select>
          </label>

          <label className="mt-4 block text-sm font-medium">
            Orientation
            <select
              value={orientation}
              onChange={(event) => {
                setOrientation(event.target.value as Orientation);
                invalidateResult();
              }}
              disabled={pageSize === 'image'}
              className="mt-1 w-full disabled:opacity-50"
            >
              <option value="auto">Auto (match each image)</option>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </label>

          <label className="mt-4 block text-sm font-medium">
            Margin
            <select
              value={margin}
              onChange={(event) => {
                setMargin(event.target.value as Margin);
                invalidateResult();
              }}
              className="mt-1 w-full"
            >
              <option value="none">No margin</option>
              <option value="small">Small</option>
              <option value="large">Large</option>
            </select>
          </label>

          <div className="mt-6">
            <span className="mb-2 block text-sm font-medium">Maximum PDF size</span>
            <div className="grid grid-cols-3 gap-2">
              {SIZE_LIMITS.map((limit) => (
                <button
                  key={limit.label}
                  type="button"
                  onClick={() => {
                    setMaxKB(limit.value);
                    invalidateResult();
                  }}
                  aria-pressed={maxKB === limit.value}
                  className={`min-h-11 border px-2 text-sm font-semibold ${maxKB === limit.value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white text-gray-800 hover:border-blue-500'}`}
                >
                  {limit.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-600">
              Images are fitted to the page without stretching. Size limits are best effort.
            </p>
          </div>

          <HeavyJobNotice job={items.length > 0 ? { totalBytes: items.reduce((sum, item) => sum + item.size, 0), pages: items.length, rendersPages: true } : null} />

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleCreate}
              disabled={items.length === 0 || controlsDisabled}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isProcessing ? 'Creating PDF...' : `Create PDF${items.length > 0 ? ` (${items.length} page${items.length === 1 ? '' : 's'})` : ''}`}
            </button>
            <button
              type="button"
              onClick={resetAll}
              disabled={controlsDisabled}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-800 hover:bg-gray-100 disabled:opacity-50"
            >
              <RotateCcw size={17} aria-hidden="true" />
              Start over
            </button>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-gray-500">
            Processing stays in this browser. Your images are not uploaded to KbSnap.
          </p>
        </aside>
      </div>
      <MobileActionBar
        active={items.length > 0 && !result}
        targetRef={actionRef}
        label={isProcessing ? 'Creating PDF...' : 'Create PDF'}
        status={`${items.length} image${items.length === 1 ? '' : 's'}${maxKB ? ` · max ${maxKB}KB` : ''}`}
        disabled={items.length === 0 || controlsDisabled}
        onAction={handleCreate}
      />
    </div>
  );
}

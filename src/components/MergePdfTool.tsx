'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Combine, Download, FileText, Plus, RotateCcw, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import PassFailSeal from './PassFailSeal';
import FileQueue, { moveInArray } from './tool-ui/FileQueue';
import ResultSummary from './tool-ui/ResultSummary';
import ToolProgress from './tool-ui/ToolProgress';
import SizePresetSync from './SizePresetSync';
import type { SizePresetConfig } from '@/lib/sizePreset';
import MobileActionBar from './tool-ui/MobileActionBar';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import ShareFileButton from './tool-ui/ShareFileButton';
import PdfPagePreview from './tool-ui/PdfPagePreview';
import {
  MAX_MERGE_FILES,
  MAX_RASTER_PAGES,
  MergeInputError,
  mergeFiles,
  readMergeFile,
  validateMergeQueue,
  type MergeItem,
  type MergeResult,
} from '@/processing/pdfMerge';
import { smartFileName } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';

const TOOL = 'merge-pdf';
const ACCEPT = 'application/pdf,.pdf,image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif';
const SIZE_LIMITS: { label: string; value: number | null }[] = [
  { label: 'No limit', value: null },
  { label: '100KB', value: 100 },
  { label: '200KB', value: 200 },
  { label: '300KB', value: 300 },
  { label: '500KB', value: 500 },
  { label: '1MB', value: 1024 },
];

export default function MergePdfTool({
  initialMaxKB = null,
  urlPreset,
}: {
  initialMaxKB?: number | null;
  urlPreset?: SizePresetConfig;
}) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [items, setItems] = useState<MergeItem[]>([]);
  const [maxKB, setMaxKB] = useState<number | null>(initialMaxKB);
  const [isAdding, setIsAdding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressLabel, setProgressLabel] = useState('');
  const [progressStep, setProgressStep] = useState<{ done: number; total: number } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState<MergeResult | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [downloadedFor, setDownloadedFor] = useState<MergeResult | null>(null);
  const downloadRef = useRevealDownload(Boolean(result?.sizeValid));
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const itemsRef = useRef<MergeItem[]>([]);

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: TOOL });
  }, []);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(
    () => () =>
      itemsRef.current.forEach((item) => {
        if (item.type === 'image') URL.revokeObjectURL(item.image.previewUrl);
      }),
    []
  );

  const revoke = (item: MergeItem) => {
    if (item.type === 'image') URL.revokeObjectURL(item.image.previewUrl);
  };

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (files.length === 0) return;

    setIsAdding(true);
    setResult(null);
    setFailure(null);
    const newErrors: string[] = [];
    const added: MergeItem[] = [];
    const room = MAX_MERGE_FILES - items.length;

    for (const file of files) {
      if (added.length >= room) {
        newErrors.push(`You can merge up to ${MAX_MERGE_FILES} files at a time. Extra files were skipped.`);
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
    setIsAdding(false);
  }

  function moveItem(from: number, to: number) {
    setItems((current) => moveInArray(current, from, to));
    setResult(null);
    setFailure(null);
  }

  function removeItem(id: string) {
    setItems((current) => {
      const target = current.find((item) => item.id === id);
      if (target) revoke(target);
      return current.filter((item) => item.id !== id);
    });
    setResult(null);
    setFailure(null);
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: TOOL, file_count: items.length });
    items.forEach(revoke);
    setItems([]);
    setResult(null);
    setFailure(null);
    setErrors([]);
    setFailure(null);
  }

  async function handleMerge() {
    if (items.length < 2 || isProcessing) return;
    setIsProcessing(true);
    setErrors([]);
    setFailure(null);
    setResult(null);
    setFailure(null);
    trackEvent('processing_started', { tool: TOOL, file_count: items.length, max_kb: maxKB ?? 'none' });

    try {
      const merged = await mergeFiles(items, maxKB, (progress) => {
        setProgressLabel(
          progress.stage === 'merging'
            ? `Adding file ${progress.current} of ${progress.total}...`
            : progress.stage === 'rendering'
              ? `Preparing page ${progress.page} of ${progress.total} for compression...`
              : `Reducing size to ${maxKB}KB (pass ${progress.pass})...`
        );
        setProgressStep(
          progress.stage === 'merging'
            ? { done: progress.current, total: progress.total }
            : progress.stage === 'rendering'
              ? { done: progress.page, total: progress.total }
              : null
        );
      });
      setResult(merged);
      trackEvent('processing_completed', {
        tool: TOOL,
        page_count: merged.pageCount,
        rasterized: merged.rasterized,
        output_size_bucket: sizeBucket(merged.blob.size),
      });
    } catch (error) {
      // Input errors already name the file and the problem; everything else gets a reason and a fix.
      if (error instanceof MergeInputError) setErrors([error.message]);
      else setFailure(errorTypeOf(error));
      trackEvent('processing_failed', {
        tool: TOOL,
        error_type: errorTypeOf(error),
        file_type: [...new Set(items.map((item) => item.type))].join(','),
      });
    } finally {
      setIsProcessing(false);
      setProgressLabel('');
      setProgressStep(null);
    }
  }

  function handleDownload() {
    if (!result) return;
    downloadBlob(result.blob, smartFileName('merged', result.blob.size, 'pdf'));
    trackEvent('download_completed', { tool: TOOL });
    setDownloadedFor(result);
  }

  const shareFiles = useMemo(
    () => (result ? [{ blob: result.blob, fileName: smartFileName('merged', result.blob.size, 'pdf') }] : []),
    [result]
  );
  const busy = isAdding || isProcessing;
  const totalPages = items.reduce((sum, item) => sum + item.pageCount, 0);
  const totalSize = items.reduce((sum, item) => sum + item.size, 0);
  const queueError = validateMergeQueue(items);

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
        id="merge-pdf-input"
        aria-label="Choose PDFs or images to merge"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 p-4 sm:p-6 lg:col-start-1 lg:row-start-1 lg:p-8">
          {items.length === 0 ? (
            <label
              htmlFor="merge-pdf-input"
              className="upload-zone flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFiles(event.dataTransfer.files);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">Choose PDFs or images</span>
              <span className="mt-2 text-sm text-gray-600">
                PDF, JPG, PNG, WebP or HEIC · up to {MAX_MERGE_FILES} files
              </span>
            </label>
          ) : (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold" data-testid="merge-summary">
                  {items.length} file{items.length === 1 ? '' : 's'} · {totalPages} page{totalPages === 1 ? '' : 's'} ·{' '}
                  {formatBytes(totalSize)}
                </h2>
                <div className="flex gap-2">
                  <label
                    htmlFor="merge-pdf-input"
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
              <FileQueue
                items={items.map((item) => ({
                  id: item.id,
                  name: item.name,
                  detail:
                    item.type === 'pdf'
                      ? `PDF · ${item.pageCount} page${item.pageCount === 1 ? '' : 's'} · ${formatBytes(item.size)}`
                      : `Image · 1 A4 page · ${formatBytes(item.size)}`,
                  previewUrl: item.type === 'image' ? item.image.previewUrl : undefined,
                  icon: <FileText className="text-red-700" size={26} />,
                }))}
                onMove={moveItem}
                onRemove={removeItem}
                disabled={busy}
                itemNoun="file"
                listLabel="Merge order"
                listTestId="merge-list"
                itemTestId="merge-item"
              />
              {items.length === 1 && (
                <p className="mt-3 text-sm text-gray-600">Add at least one more file to merge.</p>
              )}
            </div>
          )}

          {isAdding && (
            <p role="status" className="mt-4 text-sm text-gray-700">Reading files...</p>
          )}

          {(errors.length > 0 || queueError) && (
            <div role="alert" data-testid="tool-error" className="mt-4 space-y-1 text-sm font-medium text-red-700">
              {[...errors, ...(queueError ? [queueError] : [])].map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 px-4 pb-4 empty:hidden sm:px-6 sm:pb-6 lg:col-start-1 lg:row-start-2 lg:-mt-8 lg:px-8 lg:pb-8">
          {failure && !isProcessing && (
            <ProcessingErrorNotice
              reason={failure}
              context={{ kind: 'pdf' }}
              tool={TOOL}
              fileType={[...new Set(items.map((item) => item.type))].join(',')}
              onRetry={handleMerge}
            />
          )}

          {isProcessing && <ToolProgress label={progressLabel} done={progressStep?.done} total={progressStep?.total} />}

          {result && (
            <div className="mt-6 space-y-4 border-t border-gray-200 pt-6" data-testid="tool-result">
              <PassFailSeal
                status={result.sizeValid ? 'pass' : 'fail'}
                message={result.sizeValid ? 'Ready to download' : `Could not reach ${maxKB}KB (best effort)`}
                details={`${result.pageCount} page${result.pageCount === 1 ? '' : 's'} · ${formatBytes(result.blob.size)}`}
              />
              {result.rasterized && (
                <ResultSummary items={[{ originalSize: totalSize, outputSize: result.blob.size }]} label="merged PDF" />
              )}
              {result.rasterized ? (
                <p className="border-l-4 border-amber-500 bg-amber-50 p-3 text-sm text-amber-900">
                  To reach {maxKB}KB, pages were converted to compressed images, so text is no longer selectable.
                </p>
              ) : (
                <p className="text-sm text-gray-600">Pages were copied without re-compressing — text stays sharp and selectable.</p>
              )}
              {!result.sizeValid && !result.rasterized && totalPages > MAX_RASTER_PAGES && (
                <p className="text-sm text-gray-700">
                  Size limits work for up to {MAX_RASTER_PAGES} pages. Merge fewer pages, or compress the result with
                  Compress PDF.
                </p>
              )}
              <button
                ref={downloadRef}
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
              >
                <Download size={18} aria-hidden="true" />
                Download merged PDF
              </button>
              <ShareFileButton
                files={shareFiles}
                tool={TOOL}
                onShared={() => setDownloadedFor(result)}
              />
              {result.rasterized && (
                <PdfPagePreview blob={result.blob} caption="Page 1 preview — check the text is readable" />
              )}
              <DownloadFeedback visible={result !== null && downloadedFor === result} tool={TOOL} />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-l lg:border-t-0">
          <div className="mb-6 flex items-center gap-3">
            <Combine className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Merge settings</h2>
          </div>

          <span className="mb-2 block text-sm font-medium">Maximum PDF size</span>
          <div className="grid grid-cols-3 gap-2">
            {SIZE_LIMITS.map((limit) => (
              <button
                key={limit.label}
                type="button"
                onClick={() => {
                  setMaxKB(limit.value);
                  setResult(null);
                  setFailure(null);
                }}
                aria-pressed={maxKB === limit.value}
                className={`min-h-11 border px-2 text-sm font-semibold ${maxKB === limit.value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white text-gray-800 hover:border-blue-500'}`}
              >
                {limit.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-600">
            PDFs are merged without quality loss. A size limit is applied only if the merged file is too big.
          </p>

          <HeavyJobNotice job={items.length > 0 ? { totalBytes: totalSize, pages: totalPages, rendersPages: maxKB !== null } : null} />

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleMerge}
              disabled={items.length < 2 || busy || Boolean(queueError)}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isProcessing ? 'Merging...' : `Merge ${items.length > 1 ? `${items.length} files` : 'PDF'}`}
            </button>
            <button
              type="button"
              onClick={resetAll}
              disabled={busy}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-800 hover:bg-gray-100 disabled:opacity-50"
            >
              <RotateCcw size={17} aria-hidden="true" />
              Start over
            </button>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-gray-500">
            Processing stays in this browser. Your files are not uploaded to KbSnap.
          </p>
        </aside>
      </div>
      <MobileActionBar
        active={items.length > 0 && !result}
        targetRef={actionRef}
        label={isProcessing ? 'Merging...' : items.length > 1 ? `Merge ${items.length} files` : 'Merge PDF'}
        status={
          items.length < 2
            ? 'Add at least one more file'
            : `${items.length} files · ${totalPages} page${totalPages === 1 ? '' : 's'}`
        }
        disabled={items.length < 2 || busy || Boolean(queueError)}
        onAction={handleMerge}
      />
    </div>
  );
}

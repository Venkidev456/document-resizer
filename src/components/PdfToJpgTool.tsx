'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, Download, FileImage, RotateCcw, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import ToolProgress from './tool-ui/ToolProgress';
import SizePresetSync from './SizePresetSync';
import type { SizePresetConfig } from '@/lib/sizePreset';
import MobileActionBar from './tool-ui/MobileActionBar';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import ShareFileButton from './tool-ui/ShareFileButton';
import {
  MAX_PDF_SIZE_MB,
  PdfPasswordProtectedError,
  getPdfPageCount,
  isPdfProcessingSupported,
  validatePdfFile,
} from '@/processing/pdfCompressor';
import {
  MAX_PDF_TO_IMAGE_PAGES,
  convertPdfToImages,
  type PageImage,
  type PdfImageDpi,
  type PdfImageFormat,
} from '@/processing/pdfToImages';
import { parsePageSelection } from '@/lib/pageSelection';
import { smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, fileTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';
import { isCancelled } from '@/lib/cancel';

const TOOL = 'pdf-to-jpg';
const SIZE_LIMITS: { label: string; value: number | null }[] = [
  { label: 'No limit', value: null },
  { label: '50KB', value: 50 },
  { label: '100KB', value: 100 },
  { label: '200KB', value: 200 },
  { label: '500KB', value: 500 },
];
const DPI_OPTIONS: { label: string; value: PdfImageDpi }[] = [
  { label: 'Standard (150 DPI)', value: 150 },
  { label: 'High (300 DPI) — for printing', value: 300 },
  { label: 'Small (72 DPI) — for screens', value: 72 },
];

type ResultImage = PageImage & { url: string };

export default function PdfToJpgTool({
  initialMaxKB = null,
  initialFormat = 'jpeg',
  urlPreset,
}: {
  initialMaxKB?: number | null;
  initialFormat?: PdfImageFormat;
  urlPreset?: SizePresetConfig;
}) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [pageMode, setPageMode] = useState<'all' | 'custom'>('all');
  const [pageInput, setPageInput] = useState('');
  const [dpi, setDpi] = useState<PdfImageDpi>(150);
  const [format, setFormat] = useState<PdfImageFormat>(initialFormat);
  const [maxKB, setMaxKB] = useState<number | null>(initialMaxKB);
  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const [results, setResults] = useState<ResultImage[]>([]);
  const [failure, setFailure] = useState<string | null>(null);
  const [downloadedFor, setDownloadedFor] = useState<ResultImage[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<ResultImage[]>([]);
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [stopped, setStopped] = useState<{ done: number; total: number } | null>(null);

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: TOOL });
    return () => resultsRef.current.forEach((image) => URL.revokeObjectURL(image.url));
  }, []);
  useEffect(() => {
    resultsRef.current = results;
  }, [results]);

  useEffect(() => () => abortRef.current?.abort(), []);

  function clearResults() {
    setResults((current) => {
      current.forEach((image) => URL.revokeObjectURL(image.url));
      return [];
    });
    setStopped(null);
  }

  async function handleFile(selected: File | null) {
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!selected) return;
    clearResults();
    setError('');
    setFailure(null);
    setFile(null);
    setPageCount(null);

    const validation = await validatePdfFile(selected);
    if (validation) {
      setError(validation);
      return;
    }
    if (!isPdfProcessingSupported()) {
      setError('This browser cannot read PDFs. Please use a recent version of Chrome, Safari, Edge or Firefox.');
      return;
    }
    setIsReading(true);
    try {
      const count = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(count);
      setPageInput(count > 1 ? `1-${count}` : '1');
      trackEvent('upload_started', { tool: TOOL, page_count: count });
    } catch (caught) {
      setError(
        caught instanceof PdfPasswordProtectedError
          ? caught.message
          : 'Unable to read this PDF. The file may be corrupted.'
      );
    } finally {
      setIsReading(false);
    }
  }

  const selection =
    pageCount === null
      ? null
      : pageMode === 'all'
        ? Array.from({ length: pageCount }, (_, i) => i + 1)
        : parsePageSelection(pageInput, pageCount);
  const selectionError =
    selection && !Array.isArray(selection)
      ? selection.error
      : Array.isArray(selection) && selection.length > MAX_PDF_TO_IMAGE_PAGES
        ? `Convert up to ${MAX_PDF_TO_IMAGE_PAGES} pages at a time. Choose a smaller page range.`
        : '';
  const pages = Array.isArray(selection) && !selectionError ? selection : [];

  async function handleConvert() {
    if (!file || pages.length === 0 || progress) return;
    clearResults();
    setError('');
    setFailure(null);
    trackEvent('processing_started', { tool: TOOL, page_count: pages.length, dpi, format, max_kb: maxKB ?? 'none' });
    const controller = new AbortController();
    abortRef.current = controller;
    let finished = 0;
    try {
      const images = await convertPdfToImages(
        file,
        { pages, dpi, format, maxKB },
        (done, total) => setProgress({ done, total }),
        (image) => {
          finished += 1;
          setResults((current) => [...current, { ...image, url: URL.createObjectURL(image.blob) }]);
        },
        controller.signal
      );
      trackEvent('processing_completed', {
        tool: TOOL,
        page_count: images.length,
        output_size_bucket: sizeBucket(images.reduce((sum, image) => sum + image.blob.size, 0)),
      });
    } catch (caught) {
      if (isCancelled(caught)) {
        setStopped({ done: finished, total: pages.length });
        trackEvent('processing_cancelled', { tool: TOOL, page_count: pages.length, done_count: finished });
      } else {
        setFailure(errorTypeOf(caught));
        trackEvent('processing_failed', { tool: TOOL, error_type: errorTypeOf(caught), file_type: fileTypeOf(file) });
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setProgress(null);
    }
  }

  async function downloadAll() {
    const { createZip } = await import('@/lib/zip');
    const zip = await createZip(results.map((image) => ({ name: smartNameFromFile(image.name, image.blob.size, 'document'), data: image.blob })));
    const base = (file?.name ?? 'document').replace(/\.pdf$/i, '');
    downloadBlob(zip, smartNameFromFile(`${base}-images.zip`, zip.size, 'document-images'));
    setDownloadedFor(results);
    trackEvent('download_completed', { tool: TOOL, file_count: results.length, zip: true });
  }

  function downloadOne(image: ResultImage) {
    downloadBlob(image.blob, smartNameFromFile(image.name, image.blob.size, 'document'));
    setDownloadedFor(results);
    trackEvent('download_completed', { tool: TOOL, file_count: 1 });
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: TOOL, page_count: pageCount ?? 0 });
    clearResults();
    setFile(null);
    setPageCount(null);
    setError('');
    setFailure(null);
    setPageMode('all');
  }

  const busy = isReading || progress !== null;
  const downloadRef = useRevealDownload(!progress && !error && results.length > 0);
  const settingChange = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    clearResults();
  };
  const shareFiles = useMemo(
    () =>
      progress
        ? []
        : results.map((image) => ({ blob: image.blob, fileName: smartNameFromFile(image.name, image.blob.size, 'document') })),
    [results, progress]
  );
  const overLimit = results.filter((image) => !image.fits).length;
  const extension = format === 'png' ? 'PNG' : 'JPG';

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      {urlPreset && (
        <SizePresetSync
          config={urlPreset}
          onPreset={({ size }) => {
            if (size !== null) settingChange(setMaxKB)(size);
          }}
        />
      )}
      <input
        ref={fileInputRef}
        data-testid="tool-file-input"
        type="file"
        accept="application/pdf,.pdf"
        onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
        className="sr-only"
        id="pdf-to-jpg-input"
        aria-label="Choose a PDF to convert"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 p-4 sm:p-6 lg:col-start-1 lg:row-start-1 lg:p-8">
          {!file ? (
            <label
              htmlFor="pdf-to-jpg-input"
              className="upload-zone flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">{isReading ? 'Reading PDF...' : 'Choose a PDF'}</span>
              <span className="mt-2 text-sm text-gray-600">One PDF up to {MAX_PDF_SIZE_MB}MB</span>
            </label>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-gray-200 bg-gray-50 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">{file.name}</p>
                <p className="text-xs text-gray-600" data-testid="pdf-info">
                  {pageCount} page{pageCount === 1 ? '' : 's'} · {formatBytes(file.size)}
                </p>
              </div>
              <label
                htmlFor="pdf-to-jpg-input"
                className={`upload-zone inline-flex min-h-11 cursor-pointer items-center border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500 ${busy ? 'pointer-events-none opacity-50' : ''}`}
              >
                Change PDF
              </label>
            </div>
          )}

          {(error || selectionError) && (
            <p role="alert" data-testid="tool-error" className="mt-4 text-sm font-medium text-red-700">
              {error || selectionError}
            </p>
          )}
        </div>

        <div className="min-w-0 px-4 pb-4 empty:hidden sm:px-6 sm:pb-6 lg:col-start-1 lg:row-start-2 lg:-mt-8 lg:px-8 lg:pb-8">

          {failure && !progress && (
            <ProcessingErrorNotice reason={failure} context={{ kind: 'pdf' }} tool={TOOL} fileType={fileTypeOf(file)} onRetry={handleConvert} />
          )}

          {progress && (
            <ToolProgress
              className="mt-6"
              label={`Converting page ${Math.min(progress.done + 1, progress.total)} of ${progress.total}...`}
              done={progress.done}
              total={progress.total}
              onCancel={progress.total > 1 ? () => abortRef.current?.abort() : undefined}
              cancelLabel="Stop converting"
            />
          )}

          {stopped && !progress && (
            <p role="status" data-testid="job-stopped" className="mt-6 border-l-4 border-gray-400 bg-gray-50 p-3 text-sm text-gray-800">
              Stopped. {stopped.done} of {stopped.total} pages converted
              {stopped.done > 0 ? ' and ready to download below.' : '.'} Convert again to finish the rest.
            </p>
          )}

          {results.length > 0 && (
            <div className="mt-6 border-t border-gray-200 pt-6" data-testid="tool-result">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-gray-900">
                  {results.length} {extension} image{results.length === 1 ? '' : 's'} ·{' '}
                  {formatBytes(results.reduce((sum, image) => sum + image.blob.size, 0))} total
                </p>
                {overLimit > 0 && (
                  <p className="text-sm font-medium text-amber-700">
                    {overLimit} page{overLimit === 1 ? '' : 's'} could not reach {maxKB}KB
                  </p>
                )}
              </div>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {results.map((image) => (
                  <li key={image.pageNumber} className="border border-gray-200 bg-gray-50 p-2" data-testid="page-image">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                    <img
                      src={image.url}
                      alt={`Page ${image.pageNumber}`}
                      className="aspect-[3/4] w-full border border-gray-200 bg-white object-contain"
                    />
                    <p className="mt-2 text-xs font-semibold text-gray-900">Page {image.pageNumber}</p>
                    <p className={`text-xs ${image.fits ? 'text-gray-600' : 'text-amber-700'}`}>
                      {formatBytes(image.blob.size)} · {image.width}×{image.height}px
                    </p>
                    <button
                      type="button"
                      onClick={() => downloadOne(image)}
                      className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-1 border border-gray-300 bg-white text-xs font-semibold hover:border-blue-500"
                      aria-label={`Download page ${image.pageNumber}`}
                    >
                      <Download size={14} aria-hidden="true" /> Download
                    </button>
                  </li>
                ))}
              </ul>
              {!progress && results.length > 1 && (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={downloadAll}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Archive size={18} aria-hidden="true" />
                  Download all ({results.length}) as ZIP
                </button>
              )}
              {!progress && results.length === 1 && (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={() => downloadOne(results[0])}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Download size={18} aria-hidden="true" />
                  Download {extension}
                </button>
              )}
              <ShareFileButton files={shareFiles} tool={TOOL} onShared={() => setDownloadedFor(results)} />
              <DownloadFeedback visible={!progress && results.length > 0 && downloadedFor === results} tool={TOOL} />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center gap-3">
            <FileImage className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Image settings</h2>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Pages</legend>
            <div className="grid grid-cols-2 gap-2">
              {(['all', 'custom'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={pageMode === mode}
                  onClick={() => settingChange(setPageMode)(mode)}
                  className={`min-h-11 border px-2 text-sm font-semibold ${pageMode === mode ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                >
                  {mode === 'all' ? 'All pages' : 'Choose pages'}
                </button>
              ))}
            </div>
            {pageMode === 'custom' && (
              <label className="mt-3 block text-sm font-medium">
                Page numbers
                <input
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  value={pageInput}
                  placeholder="e.g. 1-3, 5"
                  onChange={(event) => settingChange(setPageInput)(event.target.value)}
                  className="mt-1 w-full"
                />
              </label>
            )}
          </fieldset>

          <label className="mt-5 block text-sm font-medium">
            Resolution
            <select value={dpi} onChange={(event) => settingChange(setDpi)(Number(event.target.value) as PdfImageDpi)} className="mt-1 w-full">
              {DPI_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block text-sm font-medium">
            Format
            <select value={format} onChange={(event) => settingChange(setFormat)(event.target.value as PdfImageFormat)} className="mt-1 w-full">
              <option value="jpeg">JPG (smaller)</option>
              <option value="png">PNG (lossless)</option>
            </select>
          </label>

          <div className="mt-5">
            <span className="mb-2 block text-sm font-medium">Maximum size per image</span>
            <div className="grid grid-cols-3 gap-2">
              {SIZE_LIMITS.map((limit) => (
                <button
                  key={limit.label}
                  type="button"
                  aria-pressed={maxKB === limit.value}
                  onClick={() => settingChange(setMaxKB)(limit.value)}
                  className={`min-h-11 border px-2 text-sm font-semibold ${maxKB === limit.value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                >
                  {limit.label}
                </button>
              ))}
            </div>
          </div>

          <HeavyJobNotice job={file && Array.isArray(selection) ? { totalBytes: file.size, pages: selection.length, rendersPages: true } : null} />

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleConvert}
              disabled={!file || pages.length === 0 || busy}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {progress
                ? 'Converting...'
                : `Convert ${pages.length > 0 ? `${pages.length} page${pages.length === 1 ? '' : 's'}` : 'PDF'} to ${extension}`}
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
            Processing stays in this browser. Your PDF is not uploaded to KbSnap.
          </p>
        </aside>
      </div>
      <MobileActionBar
        active={Boolean(file) && results.length === 0}
        targetRef={actionRef}
        label={progress ? 'Converting...' : `Convert to ${extension}`}
        status={pages.length > 0 ? `${pages.length} page${pages.length === 1 ? '' : 's'} selected` : undefined}
        disabled={!file || pages.length === 0 || busy}
        onAction={handleConvert}
      />
    </div>
  );
}

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Hash, RotateCcw, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import ToolProgress from './tool-ui/ToolProgress';
import MobileActionBar from './tool-ui/MobileActionBar';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import ShareFileButton from './tool-ui/ShareFileButton';
import PdfPagePreview from './tool-ui/PdfPagePreview';
import { useSinglePdf } from './tool-ui/useSinglePdf';
import { runPdfLibJob } from '@/processing/pdfLibRunner';
import { formatPageNumber, type PageNumberFormat, type PageNumberPosition } from '@/processing/pdfAssemble';
import { smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, trackEvent } from '@/lib/analytics';

const TOOL = 'add-page-numbers';
const POSITIONS: { value: PageNumberPosition; label: string }[] = [
  { value: 'top-left', label: 'Top left' },
  { value: 'top-center', label: 'Top centre' },
  { value: 'top-right', label: 'Top right' },
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'bottom-center', label: 'Bottom centre' },
  { value: 'bottom-right', label: 'Bottom right' },
];
const FORMATS: PageNumberFormat[] = ['n', 'page-n', 'n-of-total', 'page-n-of-total'];
const SIZES = [
  { value: 10, label: 'Small' },
  { value: 12, label: 'Medium' },
  { value: 16, label: 'Large' },
];

export default function PageNumbersTool() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [position, setPosition] = useState<PageNumberPosition>('bottom-center');
  const [format, setFormat] = useState<PageNumberFormat>('n');
  const [startAt, setStartAt] = useState('1');
  const [skipFirst, setSkipFirst] = useState(false);
  const [fontSize, setFontSize] = useState(12);
  const [isBusy, setIsBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState<Uint8Array | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [downloadedFor, setDownloadedFor] = useState<Uint8Array | null>(null);
  const downloadRef = useRevealDownload(Boolean(result));
  const actionRef = useRef<HTMLButtonElement | null>(null);

  const pdf = useSinglePdf((loaded) => {
    setResult(null);
    setFailure(null);
    trackEvent('upload_started', { tool: TOOL, page_count: loaded.pageCount });
  });
  const source = pdf.source;

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: TOOL });
  }, []);

  const start = Number(startAt);
  const startError = startAt.trim() === '' || !Number.isInteger(start) || start < 0 || start > 9999 ? 'Start at a whole number from 0 to 9999.' : '';
  const numberedPages = source ? source.pageCount - (skipFirst ? 1 : 0) : 0;
  const lastNumber = start + numberedPages - 1;
  const canRun = Boolean(source) && !startError && numberedPages > 0 && !isBusy;

  function edit<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setResult(null);
      setFailure(null);
    };
  }

  async function handleRun() {
    if (!source || !canRun) return;
    setIsBusy(true);
    setFailure(null);
    setResult(null);
    trackEvent('processing_started', { tool: TOOL, page_count: source.pageCount, position, format });
    try {
      setProgress({ done: 0, total: source.pageCount });
      const [bytes] = await runPdfLibJob(
        { type: 'numbers', bytes: source.bytes, name: source.name, options: { position, format, startAt: start, skipFirst, fontSize } },
        (done, total) => setProgress({ done, total })
      );
      setResult(bytes);
      trackEvent('processing_completed', { tool: TOOL, page_count: source.pageCount });
    } catch (error) {
      setFailure(errorTypeOf(error));
      trackEvent('processing_failed', { tool: TOOL, error_type: errorTypeOf(error), file_type: 'application/pdf' });
    } finally {
      setIsBusy(false);
      setProgress(null);
    }
  }

  const blob = useMemo(() => (result ? new Blob([result as BlobPart], { type: 'application/pdf' }) : null), [result]);
  const fileName = blob && source ? smartNameFromFile(`${source.name.replace(/\.pdf$/i, '')}-numbered.pdf`, blob.size, 'document') : '';
  const shareFiles = useMemo(() => (blob ? [{ blob, fileName }] : []), [blob, fileName]);

  function handleDownload() {
    if (!blob) return;
    downloadBlob(blob, fileName);
    setDownloadedFor(result);
    trackEvent('download_completed', { tool: TOOL, file_count: 1 });
  }

  const example = formatPageNumber(format, Number.isInteger(start) ? start : 1, source && !startError ? lastNumber : 10);
  const buttonLabel = isBusy ? 'Adding numbers...' : 'Add page numbers';

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      <input
        data-testid="tool-file-input"
        type="file"
        accept="application/pdf,.pdf"
        onChange={(event) => {
          pdf.load(event.target.files?.[0] ?? null, 'number');
          event.target.value = '';
        }}
        className="sr-only"
        id="page-numbers-input"
        aria-label="Choose a PDF to add page numbers to"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 p-4 sm:p-6 lg:col-start-1 lg:row-start-1 lg:p-8">
          {!source ? (
            <label
              htmlFor="page-numbers-input"
              className="upload-zone flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                pdf.load(event.dataTransfer.files?.[0] ?? null, 'number');
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">{pdf.isReading ? 'Reading PDF...' : 'Choose a PDF'}</span>
              <span className="mt-2 text-sm text-gray-600">One PDF up to 50MB</span>
            </label>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-gray-200 bg-gray-50 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">{source.name}</p>
                <p className="text-xs text-gray-600" data-testid="pdf-info">
                  {source.pageCount} page{source.pageCount === 1 ? '' : 's'} · {formatBytes(source.size)}
                </p>
              </div>
              <label
                htmlFor="page-numbers-input"
                className={`upload-zone inline-flex min-h-11 cursor-pointer items-center border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500 ${isBusy ? 'pointer-events-none opacity-50' : ''}`}
              >
                Change PDF
              </label>
            </div>
          )}

          {(pdf.error || (source && startError)) && (
            <p role="alert" data-testid="tool-error" className="mt-4 text-sm font-medium text-red-700">
              {pdf.error || startError}
            </p>
          )}
        </div>

        <div className="min-w-0 px-4 pb-4 empty:hidden sm:px-6 sm:pb-6 lg:col-start-1 lg:row-start-2 lg:-mt-8 lg:px-8 lg:pb-8">
          {isBusy && progress && <ToolProgress label="Numbering pages..." done={progress.done} total={progress.total} />}

          {failure && !isBusy && (
            <ProcessingErrorNotice reason={failure} context={{ kind: 'pdf' }} tool={TOOL} fileType="application/pdf" onRetry={handleRun} />
          )}

          {blob && (
            <div className="mt-6 space-y-4 border-t border-gray-200 pt-6" data-testid="tool-result">
              <p className="text-sm font-semibold text-gray-900">
                Page numbers added · {source?.pageCount} page{source?.pageCount === 1 ? '' : 's'} · {formatBytes(blob.size)}
              </p>
              <p className="text-sm text-gray-600">The original pages are unchanged — only the numbers were added on top.</p>
              <button
                ref={downloadRef}
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
              >
                <Download size={18} aria-hidden="true" />
                Download numbered PDF
              </button>
              <ShareFileButton files={shareFiles} tool={TOOL} onShared={() => setDownloadedFor(result)} />
              <PdfPagePreview
                blob={blob}
                pageNumber={skipFirst ? 2 : 1}
                caption={`Page ${skipFirst ? 2 : 1} preview — check where the number sits`}
              />
              <DownloadFeedback visible={Boolean(result) && downloadedFor === result} tool={TOOL} />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center gap-3">
            <Hash className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Number settings</h2>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Position</legend>
            <div className="grid grid-cols-3 gap-2">
              {POSITIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={position === option.value}
                  onClick={() => edit(setPosition)(option.value)}
                  className={`min-h-11 border px-1 text-xs font-semibold ${position === option.value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="mt-4 block text-sm font-medium">
            Style
            <select value={format} onChange={(event) => edit(setFormat)(event.target.value as PageNumberFormat)} className="mt-1 min-h-11 w-full">
              {FORMATS.map((value) => (
                <option key={value} value={value}>
                  {formatPageNumber(value, 1, 10)}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium">
              Start at
              <input type="number" inputMode="numeric" min={0} max={9999} value={startAt} onChange={(event) => edit(setStartAt)(event.target.value)} className="mt-1 w-full" />
            </label>
            <label className="block text-sm font-medium">
              Size
              <select value={fontSize} onChange={(event) => edit(setFontSize)(Number(event.target.value))} className="mt-1 min-h-11 w-full">
                {SIZES.map((size) => (
                  <option key={size.value} value={size.value}>
                    {size.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-medium">
            <input type="checkbox" checked={skipFirst} onChange={(event) => edit(setSkipFirst)(event.target.checked)} className="h-5 w-5" />
            Don&apos;t number the first page (cover)
          </label>

          <p className="mt-4 text-sm text-gray-700" data-testid="page-number-example">
            Example: <span className="font-semibold">{example}</span>
          </p>
          {source && numberedPages === 0 && (
            <p role="alert" className="mt-2 text-sm font-medium text-red-700">
              This PDF has only a cover page, so there is nothing left to number.
            </p>
          )}

          <HeavyJobNotice job={source ? { totalBytes: source.size, pages: source.pageCount, rendersPages: false } : null} />

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleRun}
              disabled={!canRun}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {buttonLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                trackEvent('workflow_reset', { tool: TOOL, page_count: source?.pageCount ?? 0 });
                pdf.clear();
                setResult(null);
                setFailure(null);
              }}
              disabled={isBusy}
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
        active={Boolean(source) && !result}
        targetRef={actionRef}
        label={buttonLabel}
        status={source ? `${source.pageCount} page${source.pageCount === 1 ? '' : 's'}` : undefined}
        disabled={!canRun}
        onAction={handleRun}
      />
    </div>
  );
}

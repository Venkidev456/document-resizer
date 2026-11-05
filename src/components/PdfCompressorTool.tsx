'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileText, RotateCcw, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import PassFailSeal from './PassFailSeal';
import {
  PdfCorruptError,
  PdfPasswordProtectedError,
  compressRenderedPages,
  getPdfPageCount,
  isPdfProcessingSupported,
  renderPdfPages,
  validatePdfFile,
  type PdfCompressionResult,
} from '@/processing/pdfCompressor';
import { sanitizeFilename } from '@/lib/fileValidation';
import { compressPdfKeepingText } from '@/processing/pdfKeepText';
import { isInputError } from '@/processing/recovery';
import { errorTypeOf, fileTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';
import { isCancelled, raceCancel, throwIfCancelled } from '@/lib/cancel';
import { pdfLegibilityCheck } from '@/lib/pdfLegibility';
import { smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import ResultNextSteps from './ResultNextSteps';
import ToolProgress from './tool-ui/ToolProgress';
import MobileActionBar from './tool-ui/MobileActionBar';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import ShareFileButton from './tool-ui/ShareFileButton';
import PdfPagePreview from './tool-ui/PdfPagePreview';
import SizePresetSync from './SizePresetSync';
import type { SizePresetConfig } from '@/lib/sizePreset';

const PDF_NEXT_STEPS = [
  { href: '/tools/merge-pdf', label: 'Merge PDFs into one file' },
  { href: '/tools/jpg-to-pdf', label: 'Convert a JPG scan to PDF' },
  { href: '/tools/photo-signature-joiner', label: 'Join photo + signature in one image' },
];

function outputName(file: File | null, blob: Blob) {
  const base = sanitizeFilename(file?.name.replace(/\.pdf$/i, '') ?? 'document', 'document');
  return smartNameFromFile(`${base}-compressed.pdf`, blob.size, 'document');
}

type Phase = 'idle' | 'rendering' | 'compressing';

const QUICK_TARGETS = [50, 100, 200, 300, 500];
/** Page render scales tried in order; lower ones only after a memory or canvas failure. */
const RASTER_SCALES = [1.5, 1.0, 0.7];

export default function PdfCompressorTool({
  initialTargetKB = 200,
  urlPreset,
}: {
  initialTargetKB?: number;
  urlPreset?: SizePresetConfig;
}) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [targetKB, setTargetKB] = useState<number>(initialTargetKB);
  const [customKB, setCustomKB] = useState<number | ''>('');
  const [useCustom, setUseCustom] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [progressLabel, setProgressLabel] = useState('');
  const [progressStep, setProgressStep] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState<(PdfCompressionResult & { textKept: boolean }) | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [downloadedFor, setDownloadedFor] = useState<typeof result>(null);
  const downloadRef = useRevealDownload(Boolean(result?.sizeValid));
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => setIsHydrated(true), []);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => setIsSupported(isPdfProcessingSupported()), []);
  useEffect(() => {
    trackEvent('tool_view', { tool: 'compress-pdf' });
  }, []);

  const effectiveTargetKB = useCustom ? Number(customKB) || 0 : targetKB;
  const targetIsValid = effectiveTargetKB >= 20 && effectiveTargetKB <= 51200;

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    void handleFile(event.target.files?.[0] ?? null);
  }

  async function handleFile(selectedFile: File | null) {
    const validationError = await validatePdfFile(selectedFile);
    if (validationError) {
      setError(validationError);
      setFile(null);
      setPageCount(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setError('');

    setFailure(null);
    setResult(null);
    setCancelled(false);
    setFile(selectedFile);
    setPageCount(null);
    trackEvent('upload_started', { tool: 'compress-pdf', input_size_bucket: sizeBucket(selectedFile!.size) });

    try {
      setPageCount(await getPdfPageCount(selectedFile!));
    } catch (pageCountError) {
      setError(describeError(pageCountError));
      setFile(null);
    }
  }

  function describeError(caught: unknown): string {
    if (caught instanceof PdfPasswordProtectedError) return caught.message;
    if (caught instanceof PdfCorruptError) return caught.message;
    if (caught instanceof Error && /memory/i.test(caught.message)) {
      return 'Your browser ran out of memory while processing this large PDF. Try a smaller file.';
    }
    return 'Unable to process this PDF. Please try again with a different file.';
  }

  async function handleProcess() {
    if (!file || !targetIsValid) return;
    if (!isSupported) {
      setError("Your browser doesn't support the tools this PDF compressor needs. Please try an up-to-date version of Chrome, Edge, Firefox, or Safari.");
      return;
    }
    setError('');
    setFailure(null);
    setResult(null);
    setCancelled(false);
    setPhase('rendering');
    setProgressLabel('Reading PDF...');
    trackEvent('processing_started', { tool: 'compress-pdf', page_count_bucket: pageCount ?? 0 });
    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;
    // Work that can't be interrupted may report progress after a cancel; ignore it.
    const live = <A extends unknown[]>(update: (...args: A) => void) => (...args: A) => {
      if (!signal.aborted) update(...args);
    };

    try {
      setProgressLabel('Compressing images inside the PDF...');
      const kept = await raceCancel(
        compressPdfKeepingText(file, effectiveTargetKB, live((step: number, total: number) => {
          setProgressLabel(`Compressing images, keeping text (step ${step} of ${total})...`);
          setProgressStep({ done: step, total });
        })).catch(() => null),
        signal
      );

      if (kept?.sizeValid) {
        const blob = new Blob([kept.bytes as BlobPart], { type: 'application/pdf' });
        setResult({ blob, sizeKB: blob.size / 1024, sizeValid: true, pageCount: pageCount ?? 0, textKept: true });
        trackEvent('processing_completed', { tool: 'compress-pdf', mode: 'keep-text', output_size_bucket: sizeBucket(blob.size) });
        return;
      }

      // Phones can run out of memory holding every page; retry at lower render resolutions
      // before giving up. Password-protected or corrupt PDFs are not retried.
      let compressed: PdfCompressionResult | null = null;
      for (let attempt = 0; attempt < RASTER_SCALES.length && !compressed; attempt += 1) {
        const scale = RASTER_SCALES[attempt];
        try {
          throwIfCancelled(signal);
          setPhase('rendering');
          const rendered = await renderPdfPages(file, live(({ page, total }: { page: number; total: number }) => {
            setProgressLabel(`Processing page ${page} of ${total}`);
            setProgressStep({ done: page, total });
          }), scale, signal);

          throwIfCancelled(signal);
          setPhase('compressing');
          setProgressLabel('Optimizing file size...');
          setProgressStep(null);
          compressed = await raceCancel(
            compressRenderedPages(rendered, 0, effectiveTargetKB, live((pass: number) => {
              setProgressLabel(`Optimizing file size (pass ${pass})...`);
            }), () => renderPdfPages(file, undefined, scale)),
            signal
          );
        } catch (attemptError) {
          if (isCancelled(attemptError)) throw attemptError;
          const lastAttempt = isInputError(attemptError) || attempt === RASTER_SCALES.length - 1;
          // The text-keeping pass already produced a smaller (if not small enough) PDF: offer that instead of an error.
          if (lastAttempt && kept) break;
          if (lastAttempt) throw attemptError;
          console.warn(`PDF compression failed at scale ${scale}, retrying smaller:`, attemptError);
        }
      }
      if (!compressed && kept) {
        const blob = new Blob([kept.bytes as BlobPart], { type: 'application/pdf' });
        setResult({ blob, sizeKB: blob.size / 1024, sizeValid: false, pageCount: pageCount ?? 0, textKept: true });
        trackEvent('processing_completed', { tool: 'compress-pdf', mode: 'keep-text-best-effort', output_size_bucket: sizeBucket(blob.size) });
        return;
      }
      if (!compressed) throw new Error('PDF compression failed.');

      setResult({ ...compressed, textKept: false });
      trackEvent('processing_completed', {
        tool: 'compress-pdf',
        mode: 'raster',
        output_size_bucket: sizeBucket(compressed.blob.size),
      });
    } catch (processError) {
      if (isCancelled(processError)) {
        setCancelled(true);
        trackEvent('processing_cancelled', { tool: 'compress-pdf', page_count_bucket: pageCount ?? 0 });
      } else {
        setFailure(errorTypeOf(processError));
        trackEvent('processing_failed', { tool: 'compress-pdf', error_type: errorTypeOf(processError), file_type: fileTypeOf(file) });
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setPhase('idle');
      setProgressLabel('');
      setProgressStep(null);
    }
  }


  function handleDownload() {
    if (!result || result.blob.size === 0) return;
    downloadBlob(result.blob, outputName(file, result.blob));
    trackEvent('download_completed', { tool: 'compress-pdf' });
    setDownloadedFor(result);
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: 'compress-pdf' });
    setCancelled(false);
    setFile(null);
    setPageCount(null);
    setResult(null);
    setError('');
    setFailure(null);
    setPhase('idle');
    setProgressLabel('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  const shareFiles = useMemo(
    () => (result ? [{ blob: result.blob, fileName: outputName(file, result.blob) }] : []),
    [result, file]
  );
  const isProcessing = phase !== 'idle';
  const legibility =
    file && pageCount !== null && targetIsValid
      ? pdfLegibilityCheck({ targetKB: effectiveTargetKB, pageCount, fileBytes: file.size })
      : { level: 'ok' as const, kbPerPage: 0, message: '' };
  const reductionPercent = result && file ? Math.round((1 - result.blob.size / file.size) * 100) : 0;

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      {urlPreset && (
        <SizePresetSync
          config={urlPreset}
          onPreset={({ size }) => {
            if (size === null) return;
            setUseCustom(false);
            setTargetKB(size);
            setResult(null);
          }}
        />
      )}
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 p-4 sm:p-6 lg:col-start-1 lg:row-start-1 lg:p-8">
          {!file ? (
            <label
              className="flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                void handleFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">Choose a PDF</span>
              <span className="mt-2 text-sm text-gray-600">PDF files up to 50MB</span>
              <input
                ref={fileInputRef}
                data-testid="tool-file-input"
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="flex flex-wrap items-center gap-3 border border-gray-200 bg-gray-50 p-3 sm:min-h-72 sm:flex-col sm:flex-nowrap sm:justify-center sm:px-6 sm:text-center">
              <FileText className="flex-none text-blue-700 sm:mb-1 sm:h-10 sm:w-10" size={28} aria-hidden="true" />
              <div className="min-w-0 flex-1 sm:flex-none">
                <p className="truncate text-sm font-semibold text-gray-900 sm:whitespace-normal sm:break-all sm:text-lg">{file.name}</p>
                <p className="mt-1 text-xs text-gray-600 sm:text-sm">
                  {(file.size / 1024).toFixed(0)}KB
                  {pageCount !== null ? ` · ${pageCount} page${pageCount === 1 ? '' : 's'}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={resetAll}
                disabled={isProcessing}
                className="inline-flex min-h-11 flex-none items-center border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 hover:border-blue-500 disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          )}

          {error && (
            <p role="alert" data-testid="tool-error" className="mt-4 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
        </div>

        <div className="min-w-0 px-4 pb-4 empty:hidden sm:px-6 sm:pb-6 lg:col-start-1 lg:row-start-2 lg:-mt-8 lg:px-8 lg:pb-8">
          {failure && !isProcessing && (
            <ProcessingErrorNotice reason={failure} context={{ kind: 'pdf' }} tool="compress-pdf" fileType={fileTypeOf(file)} onRetry={handleProcess} />
          )}

          {isProcessing && (
            <ToolProgress
              label={progressLabel}
              done={progressStep?.done}
              total={progressStep?.total}
              onCancel={() => abortRef.current?.abort()}
            />
          )}

          {cancelled && !isProcessing && !result && (
            <p role="status" data-testid="job-stopped" className="mt-6 border-l-4 border-gray-400 bg-gray-50 p-3 text-sm text-gray-800">
              Compression cancelled. Your PDF is still selected — change the target size or press Compress to try again.
            </p>
          )}

          {result && (
            <div className="mt-6 border-t border-gray-200 pt-6" data-testid="tool-result">
              <PassFailSeal
                status={result.sizeValid ? 'pass' : 'fail'}
                message={result.sizeValid ? 'Ready to download' : 'Target not reached (best effort)'}
                details={`${(file!.size / 1024).toFixed(0)}KB → ${result.sizeKB.toFixed(0)}KB (${reductionPercent}% smaller)`}
              />
              <p className="mt-4 text-sm text-gray-700" data-testid="compression-mode">
                {result.textKept
                  ? 'Text stays sharp and selectable — only the images inside the PDF were compressed.'
                  : 'Pages were converted to compressed images to reach this size, so text is no longer selectable.'}
              </p>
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
                tool="compress-pdf"
                onShared={() => setDownloadedFor(result)}
              />
              <PdfPagePreview blob={result.blob} caption="Page 1 preview — check the text is readable" />
              <DownloadFeedback visible={result !== null && downloadedFor === result} tool="compress-pdf" />
              <ResultNextSteps from="compress-pdf" steps={PDF_NEXT_STEPS} />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-l lg:border-t-0">
          <div className="mb-6 flex items-center gap-3">
            <FileText className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Target size</h2>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {QUICK_TARGETS.map((quickTarget) => (
              <button
                key={quickTarget}
                type="button"
                onClick={() => {
                  setUseCustom(false);
                  setTargetKB(quickTarget);
                  setResult(null);
                }}
                className={`min-h-11 border px-2 text-sm font-semibold ${!useCustom && targetKB === quickTarget ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white text-gray-800 hover:border-blue-500'}`}
                aria-pressed={!useCustom && targetKB === quickTarget}
              >
                {quickTarget}KB
              </button>
            ))}
          </div>

          <label className="mt-4 flex items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={useCustom}
              onChange={(event) => {
                setUseCustom(event.target.checked);
                setResult(null);
              }}
            />
            Custom target (KB)
          </label>
          {useCustom && (
            <input
              type="number"
              min="20"
              max="51200"
              value={customKB}
              onChange={(event) => {
                const rawValue = event.target.value;
                setCustomKB(rawValue === '' ? '' : Number(rawValue));
                setResult(null);
              }}
              className="mt-2 w-full"
              aria-label="Custom target size in KB"
            />
          )}

          {!targetIsValid && (
            <p className="mt-2 text-xs text-red-700">Choose a target between 20KB and 51,200KB.</p>
          )}

          <p className="mt-4 text-xs leading-relaxed text-gray-600">
            Target size is best effort. KbSnap first compresses the images inside your PDF and keeps text
            selectable. If that is not enough, pages are converted to images to reach the target.
          </p>

          {legibility.level !== 'ok' && (
            <p
              data-testid="legibility-warning"
              data-level={legibility.level}
              className={`mt-4 border-l-4 p-3 text-sm leading-6 ${
                legibility.level === 'risky' ? 'border-red-600 bg-red-50 text-red-900' : 'border-amber-500 bg-amber-50 text-amber-900'
              }`}
            >
              {legibility.message}
            </p>
          )}

          <HeavyJobNotice job={file && pageCount !== null ? { totalBytes: file.size, pages: pageCount, rendersPages: true } : null} />

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleProcess}
              disabled={!file || !targetIsValid || isProcessing}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isProcessing ? 'Processing...' : `Compress to ${effectiveTargetKB}KB`}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-800 hover:bg-gray-100"
            >
              <RotateCcw size={17} aria-hidden="true" />
              Compress another PDF
            </button>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-gray-500">
            Processing stays in this browser. The PDF is not uploaded to KbSnap.
          </p>
        </aside>
      </div>
      <MobileActionBar
        active={Boolean(file) && !result}
        targetRef={actionRef}
        label={isProcessing ? 'Processing...' : `Compress to ${effectiveTargetKB}KB`}
        status={file ? `${formatBytes(file.size)} PDF` : undefined}
        disabled={!file || !targetIsValid || isProcessing}
        onAction={handleProcess}
      />
    </div>
  );
}

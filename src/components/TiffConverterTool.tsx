'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Archive, Download, FileImage, RotateCcw, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import ToolProgress from './tool-ui/ToolProgress';
import MobileActionBar from './tool-ui/MobileActionBar';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import ShareFileButton from './tool-ui/ShareFileButton';
import {
  MAX_CANVAS_PIXELS,
  MAX_TIFF_PAGES,
  MAX_TIFF_SIZE_MB,
  colorModeName,
  compressionName,
  hexToRgb,
  tiffOutputName,
  tiffSignatureError,
  type TiffPageInfo,
} from '@/processing/tiff';
import { encodeTiffPage, openTiffDocument, type TiffDocument, type TiffOutputFormat } from '@/processing/tiffRunner';
import { smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, fileTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';

const TOOL = 'tiff-to-jpg';
const INPUT_ID = 'tiff-converter-input';
/** Pages that get a thumbnail; longer files list the rest by number and size. */
const MAX_THUMBNAILS = 60;
const THUMB_SIDE = 240;

const QUALITY_OPTIONS = [
  { label: 'High (92%)', value: 0.92 },
  { label: 'Smaller file (80%)', value: 0.8 },
];
const BACKGROUNDS = [
  { label: 'White', value: '#ffffff' },
  { label: 'Black', value: '#000000' },
];

interface PageResult {
  pageNumber: number;
  name: string;
  blob: Blob;
  url: string;
  width: number;
  height: number;
  scaled: boolean;
  flattened: boolean;
}

interface PageFailure {
  pageNumber: number;
  message: string;
}

export default function TiffConverterTool({ initialFormat = 'jpeg' }: { initialFormat?: TiffOutputFormat }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<TiffPageInfo[]>([]);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [format, setFormat] = useState<TiffOutputFormat>(initialFormat);
  const [quality, setQuality] = useState(0.92);
  const [background, setBackground] = useState('#ffffff');
  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const [failure, setFailure] = useState<string | null>(null);
  const [results, setResults] = useState<PageResult[]>([]);
  const [pageFailures, setPageFailures] = useState<PageFailure[]>([]);
  const [stopped, setStopped] = useState<{ done: number; total: number } | null>(null);
  const [downloadedFor, setDownloadedFor] = useState<PageResult[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const docRef = useRef<TiffDocument | null>(null);
  const urlsRef = useRef<Set<string>>(new Set());
  const cancelRef = useRef(false);
  const sessionRef = useRef(0);

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: TOOL });
    const urls = urlsRef.current;
    return () => {
      docRef.current?.close();
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function trackUrl(blob: Blob) {
    const url = URL.createObjectURL(blob);
    urlsRef.current.add(url);
    return url;
  }

  function revoke(url: string) {
    URL.revokeObjectURL(url);
    urlsRef.current.delete(url);
  }

  function clearResults() {
    setResults((current) => {
      current.forEach((result) => revoke(result.url));
      return [];
    });
    setPageFailures([]);
    setStopped(null);
    setFailure(null);
  }

  function closeDocument() {
    sessionRef.current += 1;
    docRef.current?.close();
    docRef.current = null;
    setThumbs((current) => {
      Object.values(current).forEach(revoke);
      return {};
    });
  }

  async function loadThumbnails(doc: TiffDocument, session: number) {
    const count = Math.min(doc.pages.length, MAX_THUMBNAILS);
    for (let index = 0; index < count; index += 1) {
      if (sessionRef.current !== session) return;
      try {
        const page = await doc.decodePage(index, { maxSide: THUMB_SIDE });
        const blob = await encodeTiffPage(page, 'png');
        if (!blob || sessionRef.current !== session) return;
        const url = trackUrl(blob);
        setThumbs((current) => ({ ...current, [index + 1]: url }));
      } catch {
        // A page that can't be previewed is reported when it is converted.
        if (sessionRef.current !== session) return;
      }
    }
  }

  async function handleFile(chosen: File | null) {
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!chosen || busy) return;
    closeDocument();
    clearResults();
    setError('');
    setFile(null);
    setPages([]);
    setSelected(new Set());

    if (chosen.size === 0) {
      setError('This file is empty. Choose the TIFF again or export a new copy.');
      return;
    }
    if (chosen.size > MAX_TIFF_SIZE_MB * 1024 * 1024) {
      setError(`This TIFF is ${formatBytes(chosen.size)}. Choose a file up to ${MAX_TIFF_SIZE_MB}MB.`);
      return;
    }
    const signatureError = tiffSignatureError(new Uint8Array(await chosen.slice(0, 4).arrayBuffer()));
    if (signatureError) {
      setError(signatureError);
      return;
    }

    setIsReading(true);
    const session = sessionRef.current;
    try {
      const doc = await openTiffDocument(chosen);
      if (sessionRef.current !== session) {
        doc.close();
        return;
      }
      docRef.current = doc;
      setFile(chosen);
      setPages(doc.pages);
      setSelected(new Set(doc.pages.map((page) => page.pageNumber)));
      trackEvent('upload_started', { tool: TOOL, page_count: doc.pages.length, file_type: 'image/tiff' });
      void loadThumbnails(doc, session);
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : 'This TIFF couldn’t be read. It may be damaged.');
      trackEvent('processing_failed', { tool: TOOL, error_type: errorTypeOf(caught), file_type: 'image/tiff', stage: 'open' });
    } finally {
      setIsReading(false);
    }
  }

  const chosenPages = useMemo(() => pages.filter((page) => selected.has(page.pageNumber)), [pages, selected]);
  const busy = isReading || progress !== null;
  const extension = format === 'png' ? 'png' : 'jpg';
  const extensionLabel = format === 'png' ? 'PNG' : 'JPG';

  function settingChange<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      clearResults();
    };
  }

  function togglePage(pageNumber: number) {
    clearResults();
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(pageNumber)) next.delete(pageNumber);
      else next.add(pageNumber);
      return next;
    });
  }

  async function convertPage(doc: TiffDocument, info: TiffPageInfo): Promise<PageResult> {
    const options = { background: hexToRgb(background), quality };
    let page = await doc.decodePage(info.pageNumber - 1);
    let flattened = format === 'jpeg' && page.transparent;
    let blob = await encodeTiffPage(page, format, options);
    let scaled = page.scaled;
    if (!blob && page.width * page.height > MAX_CANVAS_PIXELS) {
      // This browser can't draw a canvas this big (iOS Safari caps it); save a scaled copy instead.
      page = await doc.decodePage(info.pageNumber - 1, { maxPixels: MAX_CANVAS_PIXELS });
      flattened = format === 'jpeg' && page.transparent;
      blob = await encodeTiffPage(page, format, options);
      scaled = true;
    }
    if (!blob) throw new Error('Canvas could not render this page; the device may be out of memory.');
    const name = tiffOutputName(file?.name ?? 'image.tif', info.pageNumber, pages.length, extension);
    return { pageNumber: info.pageNumber, name, blob, url: trackUrl(blob), width: page.width, height: page.height, scaled, flattened };
  }

  async function handleConvert() {
    const doc = docRef.current;
    if (!doc || !file || chosenPages.length === 0 || busy) return;
    clearResults();
    cancelRef.current = false;
    trackEvent('processing_started', { tool: TOOL, page_count: chosenPages.length, format });
    setProgress({ done: 0, total: chosenPages.length });
    const failures: PageFailure[] = [];
    let converted = 0;
    let outputBytes = 0;
    let lastError: unknown = null;
    try {
      for (let i = 0; i < chosenPages.length; i += 1) {
        if (cancelRef.current) {
          setStopped({ done: converted, total: chosenPages.length });
          trackEvent('processing_cancelled', { tool: TOOL, page_count: chosenPages.length, done_count: converted });
          return;
        }
        const info = chosenPages[i];
        try {
          const result = await convertPage(doc, info);
          converted += 1;
          outputBytes += result.blob.size;
          setResults((current) => [...current, result]);
        } catch (caught) {
          lastError = caught;
          failures.push({ pageNumber: info.pageNumber, message: caught instanceof Error ? caught.message : 'This page couldn’t be converted.' });
          // A dead worker can't convert the remaining pages.
          if (caught instanceof Error && /timed out|stopped unexpectedly|was closed/.test(caught.message)) break;
        }
        setProgress({ done: i + 1, total: chosenPages.length });
      }
      setPageFailures(failures);
      if (converted === 0) {
        setFailure(errorTypeOf(lastError));
        trackEvent('processing_failed', { tool: TOOL, error_type: errorTypeOf(lastError), file_type: fileTypeOf(file) });
      } else {
        trackEvent('processing_completed', {
          tool: TOOL,
          page_count: converted,
          failed_count: failures.length,
          format,
          output_size_bucket: sizeBucket(outputBytes),
        });
      }
    } finally {
      setProgress(null);
    }
  }

  function downloadOne(result: PageResult) {
    downloadBlob(result.blob, smartNameFromFile(result.name, result.blob.size, 'image'));
    setDownloadedFor(results);
    trackEvent('download_completed', { tool: TOOL, file_count: 1, output_format: format });
  }

  async function downloadAll() {
    const { createZip } = await import('@/lib/zip');
    const zip = await createZip(results.map((result) => ({ name: smartNameFromFile(result.name, result.blob.size, 'image'), data: result.blob })));
    const base = (file?.name ?? 'tiff').replace(/\.tiff?$/i, '');
    downloadBlob(zip, smartNameFromFile(`${base}-${extension}.zip`, zip.size, 'tiff-images'));
    setDownloadedFor(results);
    trackEvent('download_completed', { tool: TOOL, file_count: results.length, zip: true, output_format: format });
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: TOOL, page_count: pages.length });
    cancelRef.current = true;
    closeDocument();
    clearResults();
    setFile(null);
    setPages([]);
    setSelected(new Set());
    setError('');
  }

  const downloadRef = useRevealDownload(!progress && results.length > 0);
  const shareFiles = useMemo(
    () => (progress ? [] : results.map((result) => ({ blob: result.blob, fileName: smartNameFromFile(result.name, result.blob.size, 'image') }))),
    [results, progress]
  );
  const totalPixels = chosenPages.reduce((sum, page) => sum + page.width * page.height, 0);
  const scaledCount = results.filter((result) => result.scaled).length;
  const flattenedCount = results.filter((result) => result.flattened).length;
  const first = pages[0];
  const sameSize = pages.every((page) => page.displayWidth === first?.displayWidth && page.displayHeight === first?.displayHeight);

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      <input
        ref={fileInputRef}
        data-testid="tool-file-input"
        type="file"
        accept=".tif,.tiff,image/tiff"
        onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
        className="sr-only"
        id={INPUT_ID}
        aria-label="Choose a TIFF file to convert"
        aria-describedby="tiff-limits"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 p-4 sm:p-6 lg:p-8">
          {!file ? (
            <label
              htmlFor={INPUT_ID}
              className="flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">{isReading ? 'Reading TIFF…' : 'Choose a TIFF file'}</span>
              <span id="tiff-limits" className="mt-2 text-sm text-gray-600">
                .tif or .tiff, single or multi-page · up to {MAX_TIFF_SIZE_MB}MB and {MAX_TIFF_PAGES} pages
              </span>
              <span className="mt-1 text-xs text-gray-500">Converted on your device — the file is not uploaded.</span>
            </label>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-gray-200 bg-gray-50 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">{file.name}</p>
                <p className="text-xs text-gray-600" data-testid="tiff-info">
                  {pages.length} page{pages.length === 1 ? '' : 's'} · {formatBytes(file.size)}
                  {first && sameSize ? ` · ${first.displayWidth}×${first.displayHeight}px` : ''}
                  {first ? ` · ${colorModeName(first)} · ${compressionName(first.compression)}` : ''}
                </p>
              </div>
              <label
                htmlFor={INPUT_ID}
                className={`inline-flex min-h-11 cursor-pointer items-center border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500 ${busy ? 'pointer-events-none opacity-50' : ''}`}
              >
                Change file
              </label>
            </div>
          )}

          {error && (
            <p role="alert" data-testid="tool-error" className="mt-4 text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          {pages.length > 0 && (
            <fieldset className="mt-6" disabled={busy}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <legend className="text-sm font-semibold text-gray-900">
                  Pages to convert ({chosenPages.length} of {pages.length})
                </legend>
                {pages.length > 1 && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => settingChange(setSelected)(new Set(pages.map((page) => page.pageNumber)))}
                      className="min-h-11 border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500"
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      onClick={() => settingChange(setSelected)(new Set())}
                      className="min-h-11 border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4" data-testid="tiff-pages">
                {pages.map((page) => {
                  const checked = selected.has(page.pageNumber);
                  return (
                    <li key={page.pageNumber}>
                      <label
                        className={`block cursor-pointer border p-2 ${checked ? 'border-blue-700 bg-blue-50' : 'border-gray-200 bg-gray-50'}`}
                      >
                        <div className="flex aspect-[3/4] items-center justify-center border border-gray-200 bg-white">
                          {thumbs[page.pageNumber] ? (
                            // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                            <img src={thumbs[page.pageNumber]} alt={`Preview of page ${page.pageNumber}`} className="max-h-full max-w-full object-contain" />
                          ) : (
                            <span className="px-2 text-center text-xs text-gray-500">
                              {page.pageNumber <= MAX_THUMBNAILS ? 'Loading preview…' : 'No preview'}
                            </span>
                          )}
                        </div>
                        <span className="mt-2 flex min-h-11 items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePage(page.pageNumber)}
                            className="h-5 w-5 flex-none"
                          />
                          <span>
                            <span className="block font-semibold text-gray-900">Page {page.pageNumber}</span>
                            <span className="text-gray-600">
                              {page.displayWidth}×{page.displayHeight}px
                            </span>
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          )}

          {failure && !progress && (
            <ProcessingErrorNotice reason={failure} context={{ kind: 'image' }} tool={TOOL} fileType={fileTypeOf(file)} onRetry={handleConvert} />
          )}

          {progress && (
            <ToolProgress
              className="mt-6"
              label={`Converting page ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…`}
              done={progress.done}
              total={progress.total}
              onCancel={progress.total > 1 ? () => (cancelRef.current = true) : undefined}
              cancelLabel="Stop converting"
            />
          )}

          {stopped && !progress && (
            <p role="status" data-testid="job-stopped" className="mt-6 border-l-4 border-gray-400 bg-gray-50 p-3 text-sm text-gray-800">
              Stopped. {stopped.done} of {stopped.total} pages converted
              {stopped.done > 0 ? ' and ready to download below.' : '.'}
            </p>
          )}

          {pageFailures.length > 0 && results.length > 0 && !progress && (
            <div role="alert" data-testid="partial-failure" className="mt-6 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="flex items-start gap-2 font-semibold">
                <AlertTriangle size={18} className="mt-0.5 flex-none" aria-hidden="true" />
                {pageFailures.length} page{pageFailures.length === 1 ? '' : 's'} couldn’t be converted. The other pages are ready below.
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-6">
                {pageFailures.map((item) => (
                  <li key={item.pageNumber}>{item.message}</li>
                ))}
              </ul>
            </div>
          )}

          {results.length > 0 && (
            <div className="mt-6 border-t border-gray-200 pt-6" data-testid="tool-result">
              <p className="mb-2 text-sm font-semibold text-gray-900" data-testid="result-summary">
                {results.length} {extensionLabel} image{results.length === 1 ? '' : 's'} ·{' '}
                {formatBytes(results.reduce((sum, result) => sum + result.blob.size, 0))} total (TIFF was {formatBytes(file?.size ?? 0)})
              </p>
              {(scaledCount > 0 || flattenedCount > 0) && (
                <ul className="mb-4 space-y-1 text-sm text-amber-800" data-testid="result-notes">
                  {scaledCount > 0 && (
                    <li>
                      {scaledCount} page{scaledCount === 1 ? ' was' : 's were'} too large for this browser to draw at full size and{' '}
                      {scaledCount === 1 ? 'was' : 'were'} saved at a smaller size (shown below). A desktop browser can usually keep the full size.
                    </li>
                  )}
                  {flattenedCount > 0 && (
                    <li>
                      Transparent areas on {flattenedCount} page{flattenedCount === 1 ? '' : 's'} were filled with{' '}
                      {background === '#ffffff' ? 'white' : background === '#000000' ? 'black' : background}, because JPG has no transparency. Choose PNG to keep them.
                    </li>
                  )}
                </ul>
              )}
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {results.map((result) => (
                  <li key={result.pageNumber} className="border border-gray-200 bg-gray-50 p-2" data-testid="page-image">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                    <img
                      src={result.url}
                      alt={`Converted page ${result.pageNumber}`}
                      className="aspect-[3/4] w-full border border-gray-200 bg-white object-contain"
                    />
                    <p className="mt-2 text-xs font-semibold text-gray-900">Page {result.pageNumber}</p>
                    <p className="text-xs text-gray-600">
                      {formatBytes(result.blob.size)} · {result.width}×{result.height}px
                    </p>
                    <button
                      type="button"
                      onClick={() => downloadOne(result)}
                      className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-1 border border-gray-300 bg-white text-xs font-semibold hover:border-blue-500"
                      aria-label={`Download page ${result.pageNumber} as ${extensionLabel}`}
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
                  Download {extensionLabel}
                </button>
              )}
              <ShareFileButton files={shareFiles} tool={TOOL} onShared={() => setDownloadedFor(results)} />
              <DownloadFeedback visible={!progress && results.length > 0 && downloadedFor === results} tool={TOOL} />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center gap-3">
            <FileImage className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Output settings</h2>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Convert to</legend>
            <div className="grid grid-cols-2 gap-2">
              {(['jpeg', 'png'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={format === value}
                  onClick={() => settingChange(setFormat)(value)}
                  disabled={busy}
                  className={`min-h-11 border px-2 text-sm font-semibold ${format === value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                >
                  {value === 'jpeg' ? 'JPG' : 'PNG'}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-600">
              {format === 'jpeg'
                ? 'Smaller files for photos and colour scans. Some detail is lost.'
                : 'Lossless and keeps transparency. Best for documents, line art and faxes.'}
            </p>
          </fieldset>

          {format === 'jpeg' && (
            <>
              <label className="mt-5 block text-sm font-medium">
                JPG quality
                <select
                  value={quality}
                  onChange={(event) => settingChange(setQuality)(Number(event.target.value))}
                  disabled={busy}
                  className="mt-1 w-full"
                >
                  {QUALITY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <fieldset className="mt-5">
                <legend className="mb-2 text-sm font-medium">Background for transparent areas</legend>
                <div className="grid grid-cols-3 gap-2">
                  {BACKGROUNDS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={background === option.value}
                      onClick={() => settingChange(setBackground)(option.value)}
                      disabled={busy}
                      className={`min-h-11 border px-2 text-sm font-semibold ${background === option.value ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                    >
                      {option.label}
                    </button>
                  ))}
                  <label className="flex min-h-11 items-center justify-center gap-1 border border-gray-300 bg-white px-1 text-sm font-semibold">
                    <span className="sr-only">Custom background colour</span>
                    <input
                      type="color"
                      value={background}
                      onChange={(event) => settingChange(setBackground)(event.target.value)}
                      disabled={busy}
                      className="h-7 w-10 cursor-pointer border-0 p-0"
                    />
                  </label>
                </div>
                <p className="mt-2 text-xs text-gray-600">Only used where the TIFF is transparent.</p>
              </fieldset>
            </>
          )}

          <HeavyJobNotice
            job={file ? { totalBytes: Math.max(file.size, totalPixels * 4), pages: chosenPages.length, rendersPages: true } : null}
          />

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleConvert}
              disabled={!file || chosenPages.length === 0 || busy}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {progress
                ? 'Converting…'
                : `Convert ${chosenPages.length > 0 ? `${chosenPages.length} page${chosenPages.length === 1 ? '' : 's'}` : 'TIFF'} to ${extensionLabel}`}
            </button>
            <button
              type="button"
              onClick={resetAll}
              disabled={isReading}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-800 hover:bg-gray-100 disabled:opacity-50"
            >
              <RotateCcw size={17} aria-hidden="true" />
              Start over
            </button>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-gray-500">
            Processing stays in this browser. Your TIFF is not uploaded to KbSnap. Metadata such as DPI, EXIF and colour profiles is not copied into
            the new images.
          </p>
        </aside>
      </div>
      <MobileActionBar
        active={Boolean(file) && results.length === 0}
        targetRef={actionRef}
        label={progress ? 'Converting…' : `Convert to ${extensionLabel}`}
        status={chosenPages.length > 0 ? `${chosenPages.length} page${chosenPages.length === 1 ? '' : 's'} selected` : undefined}
        disabled={!file || chosenPages.length === 0 || busy}
        onAction={handleConvert}
      />
    </div>
  );
}

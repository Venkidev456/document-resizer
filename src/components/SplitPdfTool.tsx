'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, Download, RotateCcw, Scissors, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import ToolProgress from './tool-ui/ToolProgress';
import MobileActionBar from './tool-ui/MobileActionBar';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import PdfFullPreview from './tool-ui/PdfFullPreview';
import ShareFileButton from './tool-ui/ShareFileButton';
import { MergeInputError, readMergeFile } from '@/processing/pdfMerge';
import { planSplit, splitPdf, type SplitMode, type SplitPart } from '@/processing/pdfSplit';
import { smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, trackEvent } from '@/lib/analytics';

const TOOL = 'split-pdf';
type ModeKind = SplitMode['kind'];
const MODES: { kind: ModeKind; label: string }[] = [
  { kind: 'extract', label: 'Extract pages' },
  { kind: 'each', label: 'Every page' },
  { kind: 'ranges', label: 'Custom ranges' },
  { kind: 'every', label: 'Every N pages' },
];

export default function SplitPdfTool() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [source, setSource] = useState<{ name: string; size: number; bytes: Uint8Array; pageCount: number } | null>(null);
  const [modeKind, setModeKind] = useState<ModeKind>('extract');
  const [selection, setSelection] = useState('1');
  const [ranges, setRanges] = useState('');
  const [everyN, setEveryN] = useState('2');
  const [isBusy, setIsBusy] = useState(false);
  const [splitProgress, setSplitProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const [parts, setParts] = useState<SplitPart[]>([]);
  const [failure, setFailure] = useState<string | null>(null);
  const [downloadedFor, setDownloadedFor] = useState<SplitPart[] | null>(null);
  const downloadRef = useRevealDownload(parts.length > 0);
  const actionRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: TOOL });
  }, []);

  async function handleFile(file: File | null) {
    if (!file) return;
    setError('');
    setFailure(null);
    setParts([]);
    setIsBusy(true);
    try {
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        throw new MergeInputError(`${file.name} is not a PDF. Choose a PDF file to split.`);
      }
      const item = await readMergeFile(file);
      if (item.type !== 'pdf') throw new MergeInputError(`${file.name} is an image. Choose a PDF file to split.`);
      setSource({ name: item.name, size: item.size, bytes: item.bytes, pageCount: item.pageCount });
      setSelection('1');
      const half = Math.ceil(item.pageCount / 2);
      setRanges(item.pageCount > 1 ? `1-${half}, ${half + 1}-${item.pageCount}` : '1');
      trackEvent('upload_started', { tool: TOOL, page_count: item.pageCount });
    } catch (caught) {
      setSource(null);
      setError(caught instanceof MergeInputError ? caught.message : `${file.name} could not be read.`);
    } finally {
      setIsBusy(false);
    }
  }

  const mode: SplitMode =
    modeKind === 'extract'
      ? { kind: 'extract', selection }
      : modeKind === 'ranges'
        ? { kind: 'ranges', ranges }
        : modeKind === 'every'
          ? { kind: 'every', n: Number(everyN) }
          : { kind: 'each' };
  const plan = source ? planSplit(mode, source.pageCount) : null;
  const planError = plan && !Array.isArray(plan) ? plan.error : '';
  const groups = Array.isArray(plan) ? plan : [];

  async function handleSplit() {
    if (!source || groups.length === 0 || isBusy) return;
    setIsBusy(true);
    setError('');
    setFailure(null);
    setParts([]);
    trackEvent('processing_started', { tool: TOOL, mode: modeKind, part_count: groups.length });
    try {
      setSplitProgress({ done: 0, total: groups.length });
      const result = await splitPdf(source.bytes, source.name, groups, (done, total) => setSplitProgress({ done, total }));
      setParts(result);
      trackEvent('processing_completed', { tool: TOOL, part_count: result.length });
    } catch (error) {
      setFailure(errorTypeOf(error));
      trackEvent('processing_failed', { tool: TOOL, error_type: errorTypeOf(error), file_type: 'application/pdf' });
    } finally {
      setIsBusy(false);
      setSplitProgress(null);
    }
  }

  const toBlob = (part: SplitPart) => new Blob([part.bytes as BlobPart], { type: 'application/pdf' });

  const shareFiles = useMemo(
    () =>
      parts.map((part) => ({
        blob: new Blob([part.bytes as BlobPart], { type: 'application/pdf' }),
        fileName: smartNameFromFile(part.name, part.bytes.length, 'document'),
      })),
    [parts]
  );
  const partFileName = (part: SplitPart) => smartNameFromFile(part.name, part.bytes.length, 'document');

  function downloadOne(part: SplitPart) {
    downloadBlob(toBlob(part), partFileName(part));
    setDownloadedFor(parts);
    trackEvent('download_completed', { tool: TOOL, file_count: 1 });
  }

  async function downloadAll() {
    const { createZip } = await import('@/lib/zip');
    const zip = await createZip(parts.map((part) => ({ name: smartNameFromFile(part.name, part.bytes.length, 'document'), data: part.bytes })));
    downloadBlob(zip, smartNameFromFile(`${(source?.name ?? 'document').replace(/\.pdf$/i, '')}-split.zip`, zip.size, 'document-split'));
    setDownloadedFor(parts);
    trackEvent('download_completed', { tool: TOOL, file_count: parts.length, zip: true });
  }

  const changeMode = (kind: ModeKind) => {
    setModeKind(kind);
    setParts([]);
  };
  const edit = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setParts([]);
  };

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      <input
        data-testid="tool-file-input"
        type="file"
        accept="application/pdf,.pdf"
        onChange={(event) => {
          handleFile(event.target.files?.[0] ?? null);
          event.target.value = '';
        }}
        className="sr-only"
        id="split-pdf-input"
        aria-label="Choose a PDF to split"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 p-4 sm:p-6 lg:col-start-1 lg:row-start-1 lg:p-8">
          {!source ? (
            <label
              htmlFor="split-pdf-input"
              className="upload-zone flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">{isBusy ? 'Reading PDF...' : 'Choose a PDF'}</span>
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
                htmlFor="split-pdf-input"
                className={`upload-zone inline-flex min-h-11 cursor-pointer items-center border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500 ${isBusy ? 'pointer-events-none opacity-50' : ''}`}
              >
                Change PDF
              </label>
            </div>
          )}

          {(error || planError) && (
            <p role="alert" data-testid="tool-error" className="mt-4 text-sm font-medium text-red-700">
              {error || planError}
            </p>
          )}
        </div>

        <div className="min-w-0 px-4 pb-4 empty:hidden sm:px-6 sm:pb-6 lg:col-start-1 lg:row-start-2 lg:-mt-8 lg:px-8 lg:pb-8">
          {isBusy && source && splitProgress && (
            <ToolProgress
              label={`Creating PDF ${Math.min(splitProgress.done + 1, splitProgress.total)} of ${splitProgress.total}...`}
              done={splitProgress.done}
              total={splitProgress.total}
            />
          )}

          {failure && !isBusy && (
            <ProcessingErrorNotice reason={failure} context={{ kind: 'pdf' }} tool={TOOL} fileType="application/pdf" onRetry={handleSplit} />
          )}

          {parts.length > 0 && (
            <div className="mt-6 border-t border-gray-200 pt-6" data-testid="tool-result">
              <p className="mb-3 text-sm font-semibold text-gray-900">
                {parts.length} PDF{parts.length === 1 ? '' : 's'} created · pages copied without quality loss
              </p>
              <ul className="space-y-2">
                {parts.map((part) => (
                  <li key={part.name} data-testid="split-part" className="flex items-center gap-3 border border-gray-200 bg-gray-50 p-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">{part.name}</p>
                      <p className="text-xs text-gray-600">
                        {part.pages.length} page{part.pages.length === 1 ? '' : 's'} · {formatBytes(part.bytes.byteLength)}
                      </p>
                    </div>
                    <PartPreview bytes={part.bytes} />
                    <button
                      type="button"
                      onClick={() => downloadOne(part)}
                      aria-label={`Download ${part.name}`}
                      className="flex h-11 w-11 flex-none items-center justify-center bg-green-700 text-white hover:bg-green-800"
                    >
                      <Download size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                ref={downloadRef}
                type="button"
                onClick={() => (parts.length === 1 ? downloadOne(parts[0]) : downloadAll())}
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
              >
                {parts.length === 1 ? <Download size={18} aria-hidden="true" /> : <Archive size={18} aria-hidden="true" />}
                {parts.length === 1 ? 'Download PDF' : `Download all (${parts.length}) as ZIP`}
              </button>
              <ShareFileButton files={shareFiles} tool={TOOL} onShared={() => setDownloadedFor(parts)} />
              <DownloadFeedback visible={parts.length > 0 && downloadedFor === parts} tool={TOOL} />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center gap-3">
            <Scissors className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Split settings</h2>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">How to split</legend>
            <div className="grid grid-cols-2 gap-2">
              {MODES.map((option) => (
                <button
                  key={option.kind}
                  type="button"
                  aria-pressed={modeKind === option.kind}
                  onClick={() => changeMode(option.kind)}
                  className={`min-h-11 border px-2 text-sm font-semibold ${modeKind === option.kind ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          {modeKind === 'extract' && (
            <label className="mt-4 block text-sm font-medium">
              Pages to keep
              <input type="text" inputMode="text" autoComplete="off" value={selection} placeholder="e.g. 1-3, 5" onChange={(event) => edit(setSelection)(event.target.value)} className="mt-1 w-full" />
              <span className="mt-1 block text-xs text-gray-600">Creates one PDF with just these pages.</span>
            </label>
          )}
          {modeKind === 'ranges' && (
            <label className="mt-4 block text-sm font-medium">
              Ranges (one file each)
              <input type="text" inputMode="text" autoComplete="off" value={ranges} placeholder="e.g. 1-3, 4-6" onChange={(event) => edit(setRanges)(event.target.value)} className="mt-1 w-full" />
            </label>
          )}
          {modeKind === 'every' && (
            <label className="mt-4 block text-sm font-medium">
              Pages per file
              <input type="number" inputMode="numeric" min={1} value={everyN} onChange={(event) => edit(setEveryN)(event.target.value)} className="mt-1 w-full" />
            </label>
          )}
          {modeKind === 'each' && <p className="mt-4 text-sm text-gray-600">Saves every page as its own PDF.</p>}

          {groups.length > 0 && (
            <p className="mt-4 text-sm text-gray-700" data-testid="split-plan">
              Creates {groups.length} PDF{groups.length === 1 ? '' : 's'}.
            </p>
          )}

          <HeavyJobNotice job={source ? { totalBytes: source.size, pages: source.pageCount, rendersPages: false } : null} />

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleSplit}
              disabled={!source || groups.length === 0 || isBusy}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isBusy && source ? 'Splitting...' : 'Split PDF'}
            </button>
            <button
              type="button"
              onClick={() => {
                trackEvent('workflow_reset', { tool: TOOL, page_count: source?.pageCount ?? 0 });
                setSource(null);
                setParts([]);
                setError('');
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
        active={Boolean(source) && parts.length === 0}
        targetRef={actionRef}
        label={isBusy && source ? 'Splitting...' : 'Split PDF'}
        status={groups.length > 0 ? `Creates ${groups.length} PDF${groups.length === 1 ? '' : 's'}` : undefined}
        disabled={!source || groups.length === 0 || isBusy}
        onAction={handleSplit}
      />
    </div>
  );
}

function PartPreview({ bytes }: { bytes: Uint8Array }) {
  const blob = useMemo(() => new Blob([bytes as BlobPart], { type: 'application/pdf' }), [bytes]);
  return <PdfFullPreview blob={blob} label="Preview" />;
}

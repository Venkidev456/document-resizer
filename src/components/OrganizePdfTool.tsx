'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, Download, GripVertical, LayoutGrid, RotateCcw, RotateCw, Trash2, Undo2, Upload } from 'lucide-react';
import { moveInArray } from './tool-ui/FileQueue';
import { dropIndexForPoint } from './tool-ui/mobileTools';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import ToolProgress from './tool-ui/ToolProgress';
import MobileActionBar from './tool-ui/MobileActionBar';
import HeavyJobNotice from './tool-ui/HeavyJobNotice';
import ShareFileButton from './tool-ui/ShareFileButton';
import { useSinglePdf, type SinglePdf } from './tool-ui/useSinglePdf';
import { runPdfLibJob } from '@/processing/pdfLibRunner';
import type { QuarterTurn } from '@/processing/pdfAssemble';
import { MAX_THUMBNAILS, renderPdfThumbnails } from '@/processing/pdfThumbnails';
import { smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, trackEvent } from '@/lib/analytics';

type Variant = 'organize' | 'rotate';

interface PageCard {
  source: number;
  rotate: QuarterTurn;
  deleted: boolean;
}

const COPY: Record<Variant, { tool: string; action: string; heading: string; button: string; busy: string; suffix: string }> = {
  organize: { tool: 'organize-pdf', action: 'organize', heading: 'Organize pages', button: 'Save PDF', busy: 'Saving...', suffix: 'organized' },
  rotate: { tool: 'rotate-pdf', action: 'rotate', heading: 'Rotate pages', button: 'Save rotated PDF', busy: 'Saving...', suffix: 'rotated' },
};

const turn = (value: number, by: number) => ((((value + by) % 360) + 360) % 360) as QuarterTurn;

export default function OrganizePdfTool({ variant = 'organize' }: { variant?: Variant }) {
  const copy = COPY[variant];
  const inputId = `${copy.tool}-input`;
  const [isHydrated, setIsHydrated] = useState(false);
  const [pages, setPages] = useState<PageCard[]>([]);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [isBusy, setIsBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState<Uint8Array | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [downloadedFor, setDownloadedFor] = useState<Uint8Array | null>(null);
  const downloadRef = useRevealDownload(Boolean(result));
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const thumbRun = useRef(0);
  const gridRef = useRef<HTMLOListElement | null>(null);
  // Mouse: native drag-and-drop on the whole card. Touch/pen: the grip handle (native drag doesn't fire for touch).
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [pointerDrag, setPointerDrag] = useState<{ from: number; over: number } | null>(null);

  const pdf = useSinglePdf((loaded: SinglePdf) => {
    setPages(Array.from({ length: loaded.pageCount }, (_, index) => ({ source: index + 1, rotate: 0, deleted: false })));
    setResult(null);
    setFailure(null);
    trackEvent('upload_started', { tool: copy.tool, page_count: loaded.pageCount });
  });
  const source = pdf.source;

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: copy.tool });
  }, [copy.tool]);

  // Thumbnails are a nice-to-have: if pdf.js can't render a page, its card just shows the number.
  useEffect(() => {
    const run = ++thumbRun.current;
    const urls: string[] = [];
    setThumbs({});
    if (!source) return;
    renderPdfThumbnails(
      source.file,
      source.pageCount,
      (pageNumber, url) => {
        urls.push(url);
        setThumbs((current) => ({ ...current, [pageNumber]: url }));
      },
      () => thumbRun.current !== run
    ).catch(() => undefined);
    return () => {
      thumbRun.current += 1;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [source]);

  const kept = pages.filter((page) => !page.deleted);
  const changed = pages.some((page, index) => page.deleted || page.rotate !== 0 || page.source !== index + 1);

  function update(next: PageCard[]) {
    setPages(next);
    setResult(null);
    setFailure(null);
  }
  const rotateAt = (index: number, by: number) =>
    update(pages.map((page, i) => (i === index ? { ...page, rotate: turn(page.rotate, by) } : page)));
  const rotateAll = (by: number) => update(pages.map((page) => (page.deleted ? page : { ...page, rotate: turn(page.rotate, by) })));
  const toggleDelete = (index: number) => update(pages.map((page, i) => (i === index ? { ...page, deleted: !page.deleted } : page)));
  function move(index: number, by: number) {
    const target = index + by;
    if (target < 0 || target >= pages.length) return;
    const next = [...pages];
    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  }

  function moveTo(from: number, to: number) {
    if (from === to || from < 0 || to < 0 || from >= pages.length || to >= pages.length) return;
    update(moveInArray(pages, from, to));
  }

  function cardIndexAt(x: number, y: number): number {
    const cards = gridRef.current?.querySelectorAll<HTMLElement>(':scope > li') ?? [];
    return dropIndexForPoint(Array.from(cards, (card) => card.getBoundingClientRect()), x, y);
  }

  function startPointerDrag(event: PointerEvent<HTMLSpanElement>, index: number) {
    if (isBusy || event.pointerType === 'mouse') return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Unknown pointer id (e.g. synthetic events); dragging still works while over the handle.
    }
    setPointerDrag({ from: index, over: index });
  }

  function movePointerDrag(event: PointerEvent<HTMLSpanElement>) {
    if (!pointerDrag) return;
    const over = cardIndexAt(event.clientX, event.clientY);
    if (over !== pointerDrag.over) setPointerDrag({ ...pointerDrag, over });
  }

  function endPointerDrag() {
    if (pointerDrag) moveTo(pointerDrag.from, pointerDrag.over);
    setPointerDrag(null);
  }

  async function handleSave() {
    if (!source || kept.length === 0 || isBusy) return;
    setIsBusy(true);
    setFailure(null);
    setResult(null);
    trackEvent('processing_started', { tool: copy.tool, page_count: kept.length });
    try {
      setProgress({ done: 0, total: kept.length });
      const [bytes] = await runPdfLibJob(
        { type: 'organize', bytes: source.bytes, name: source.name, pages: kept.map(({ source: page, rotate }) => ({ source: page, rotate })) },
        (done, total) => setProgress({ done, total })
      );
      setResult(bytes);
      trackEvent('processing_completed', { tool: copy.tool, page_count: kept.length });
    } catch (error) {
      setFailure(errorTypeOf(error));
      trackEvent('processing_failed', { tool: copy.tool, error_type: errorTypeOf(error), file_type: 'application/pdf' });
    } finally {
      setIsBusy(false);
      setProgress(null);
    }
  }

  const outputName = source ? `${source.name.replace(/\.pdf$/i, '')}-${copy.suffix}.pdf` : `document-${copy.suffix}.pdf`;
  const blob = useMemo(() => (result ? new Blob([result as BlobPart], { type: 'application/pdf' }) : null), [result]);
  const fileName = blob ? smartNameFromFile(outputName, blob.size, 'document') : '';
  const shareFiles = useMemo(() => (blob ? [{ blob, fileName }] : []), [blob, fileName]);

  function handleDownload() {
    if (!blob) return;
    downloadBlob(blob, fileName);
    setDownloadedFor(result);
    trackEvent('download_completed', { tool: copy.tool, file_count: 1 });
  }

  function startOver() {
    trackEvent('workflow_reset', { tool: copy.tool, page_count: source?.pageCount ?? 0 });
    pdf.clear();
    setPages([]);
    setResult(null);
    setFailure(null);
  }

  const status = source
    ? `${kept.length} of ${source.pageCount} page${source.pageCount === 1 ? '' : 's'}${changed ? '' : ' · no changes yet'}`
    : undefined;
  const iconButton =
    'flex h-11 w-11 flex-none items-center justify-center border border-gray-300 bg-white text-gray-800 hover:border-blue-500 disabled:opacity-40';

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      <input
        data-testid="tool-file-input"
        type="file"
        accept="application/pdf,.pdf"
        onChange={(event) => {
          pdf.load(event.target.files?.[0] ?? null, copy.action);
          event.target.value = '';
        }}
        className="sr-only"
        id={inputId}
        aria-label={`Choose a PDF to ${copy.action}`}
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 p-4 sm:p-6 lg:col-start-1 lg:row-start-1 lg:p-8">
          {!source ? (
            <label
              htmlFor={inputId}
              className="upload-zone flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                pdf.load(event.dataTransfer.files?.[0] ?? null, copy.action);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">{pdf.isReading ? 'Reading PDF...' : 'Choose a PDF'}</span>
              <span className="mt-2 text-sm text-gray-600">One PDF up to 50MB</span>
            </label>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border border-gray-200 bg-gray-50 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">{source.name}</p>
                  <p className="text-xs text-gray-600" data-testid="pdf-info">
                    {source.pageCount} page{source.pageCount === 1 ? '' : 's'} · {formatBytes(source.size)}
                  </p>
                </div>
                <label
                  htmlFor={inputId}
                  className={`upload-zone inline-flex min-h-11 cursor-pointer items-center border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500 ${isBusy ? 'pointer-events-none opacity-50' : ''}`}
                >
                  Change PDF
                </label>
              </div>
              {source.pageCount > MAX_THUMBNAILS && (
                <p className="mt-3 text-xs text-gray-600">Previews are shown for the first {MAX_THUMBNAILS} pages.</p>
              )}
              <ol ref={gridRef} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4" aria-label="Pages">
                {pages.map((page, index) => {
                  const draggable = variant === 'organize' && pages.length > 1;
                  const isDragged = pointerDrag?.from === index || dragFrom === index;
                  const isTarget = !isDragged && (pointerDrag?.over === index || (dragFrom !== null && dragOver === index));
                  return (
                  <li
                    key={page.source}
                    data-testid="page-card"
                    data-deleted={page.deleted}
                    draggable={draggable && !isBusy}
                    onDragStart={(event) => {
                      setDragFrom(index);
                      event.dataTransfer.effectAllowed = 'move';
                      // Firefox needs data set for the drag to start.
                      event.dataTransfer.setData('text/plain', String(page.source));
                    }}
                    onDragOver={(event) => {
                      if (dragFrom === null) return;
                      event.preventDefault();
                      if (dragOver !== index) setDragOver(index);
                    }}
                    onDrop={(event) => {
                      if (dragFrom === null) return;
                      event.preventDefault();
                      moveTo(dragFrom, index);
                      setDragFrom(null);
                      setDragOver(null);
                    }}
                    onDragEnd={() => {
                      setDragFrom(null);
                      setDragOver(null);
                    }}
                    className={`relative flex min-w-0 flex-col border p-2 ${draggable && !isBusy ? '[@media(pointer:fine)]:cursor-grab' : ''} ${
                      isDragged
                        ? 'border-blue-700 bg-blue-50 opacity-60'
                        : isTarget
                          ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500'
                          : page.deleted
                            ? 'border-dashed border-gray-300 bg-gray-100'
                            : 'border-gray-200 bg-white'
                    }`}
                  >
                    {draggable && (
                      // Touch shortcut; keyboard and screen-reader users have the move buttons.
                      <span
                        aria-hidden="true"
                        data-testid="page-drag-handle"
                        onPointerDown={(event) => startPointerDrag(event, index)}
                        onPointerMove={movePointerDrag}
                        onPointerUp={endPointerDrag}
                        onPointerCancel={() => setPointerDrag(null)}
                        className={`absolute left-1 top-1 z-10 flex h-11 w-11 touch-none items-center justify-center border border-gray-300 bg-white/90 text-gray-500 [@media(pointer:fine)]:hidden ${isBusy ? 'opacity-40' : 'cursor-grab'}`}
                      >
                        <GripVertical size={18} />
                      </span>
                    )}
                    <div className="flex aspect-[3/4] items-center justify-center overflow-hidden bg-gray-50">
                      {thumbs[page.source] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumbs[page.source]}
                          alt=""
                          draggable={false}
                          className={`max-h-full max-w-full shadow transition-transform ${page.deleted ? 'opacity-30' : ''}`}
                          style={{ transform: `rotate(${page.rotate}deg)` }}
                        />
                      ) : (
                        <span className="text-2xl font-bold text-gray-300" style={{ transform: `rotate(${page.rotate}deg)` }}>
                          {page.source}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-center text-xs font-semibold text-gray-700">
                      Page {page.source}
                      {page.rotate ? ` · ${page.rotate}°` : ''}
                      {page.deleted ? ' · removed' : ''}
                    </p>
                    <div className="mt-1 flex justify-center gap-1">
                      <button type="button" className={iconButton} disabled={isBusy || page.deleted} onClick={() => rotateAt(index, -90)} aria-label={`Rotate page ${page.source} left`}>
                        <RotateCcw size={16} aria-hidden="true" />
                      </button>
                      <button type="button" className={iconButton} disabled={isBusy || page.deleted} onClick={() => rotateAt(index, 90)} aria-label={`Rotate page ${page.source} right`}>
                        <RotateCw size={16} aria-hidden="true" />
                      </button>
                    </div>
                    {variant === 'organize' && (
                      <div className="mt-1 flex justify-center gap-1">
                        <button type="button" className={iconButton} disabled={isBusy || index === 0} onClick={() => move(index, -1)} aria-label={`Move page ${page.source} earlier`}>
                          <ArrowLeft size={16} aria-hidden="true" />
                        </button>
                        <button type="button" className={iconButton} disabled={isBusy || index === pages.length - 1} onClick={() => move(index, 1)} aria-label={`Move page ${page.source} later`}>
                          <ArrowRight size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={`${iconButton} ${page.deleted ? 'text-blue-700' : 'text-red-700'}`}
                          disabled={isBusy}
                          onClick={() => toggleDelete(index)}
                          aria-label={page.deleted ? `Restore page ${page.source}` : `Remove page ${page.source}`}
                        >
                          {page.deleted ? <Undo2 size={16} aria-hidden="true" /> : <Trash2 size={16} aria-hidden="true" />}
                        </button>
                      </div>
                    )}
                  </li>
                  );
                })}
              </ol>
            </>
          )}

          {pdf.error && (
            <p role="alert" data-testid="tool-error" className="mt-4 text-sm font-medium text-red-700">
              {pdf.error}
            </p>
          )}
        </div>

        <div className="min-w-0 px-4 pb-4 empty:hidden sm:px-6 sm:pb-6 lg:col-start-1 lg:row-start-2 lg:-mt-8 lg:px-8 lg:pb-8">
          {isBusy && progress && <ToolProgress label="Saving PDF..." done={progress.done} total={progress.total} />}

          {failure && !isBusy && (
            <ProcessingErrorNotice reason={failure} context={{ kind: 'pdf' }} tool={copy.tool} fileType="application/pdf" onRetry={handleSave} />
          )}

          {blob && (
            <div className="mt-6 space-y-4 border-t border-gray-200 pt-6" data-testid="tool-result">
              <p className="text-sm font-semibold text-gray-900">
                PDF ready · {kept.length} page{kept.length === 1 ? '' : 's'} · {formatBytes(blob.size)}
              </p>
              <p className="text-sm text-gray-600">Pages were copied without re-compressing — text stays sharp and selectable.</p>
              <button
                ref={downloadRef}
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
              >
                <Download size={18} aria-hidden="true" />
                Download PDF
              </button>
              <ShareFileButton files={shareFiles} tool={copy.tool} onShared={() => setDownloadedFor(result)} />
              <DownloadFeedback visible={Boolean(result) && downloadedFor === result} tool={copy.tool} />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center gap-3">
            <LayoutGrid className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">{copy.heading}</h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!source || isBusy}
              onClick={() => rotateAll(-90)}
              className="inline-flex min-h-11 items-center justify-center gap-1 border border-gray-300 bg-white px-2 text-sm font-semibold hover:border-blue-500 disabled:opacity-50"
            >
              <RotateCcw size={16} aria-hidden="true" />
              All left
            </button>
            <button
              type="button"
              disabled={!source || isBusy}
              onClick={() => rotateAll(90)}
              className="inline-flex min-h-11 items-center justify-center gap-1 border border-gray-300 bg-white px-2 text-sm font-semibold hover:border-blue-500 disabled:opacity-50"
            >
              <RotateCw size={16} aria-hidden="true" />
              All right
            </button>
          </div>
          {variant === 'organize' && (
            <button
              type="button"
              disabled={!source || isBusy}
              onClick={() => update([...pages].reverse())}
              className="mt-2 min-h-11 w-full border border-gray-300 bg-white px-2 text-sm font-semibold hover:border-blue-500 disabled:opacity-50"
            >
              Reverse page order
            </button>
          )}
          <p className="mt-4 text-sm text-gray-600">
            {variant === 'organize'
              ? 'Drag a page to move it (on touch screens, drag its grip), or use the arrows. The bin removes a page and the arrows in a circle turn it.'
              : 'Turn single pages with their buttons, or every page at once.'}
          </p>

          {status && (
            <p className="mt-4 text-sm text-gray-700" data-testid="organize-status">
              {status}
            </p>
          )}
          {source && kept.length === 0 && (
            <p role="alert" className="mt-2 text-sm font-medium text-red-700">
              Keep at least one page.
            </p>
          )}

          <HeavyJobNotice job={source ? { totalBytes: source.size, pages: source.pageCount, rendersPages: false } : null} />

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleSave}
              disabled={!source || kept.length === 0 || isBusy}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isBusy ? copy.busy : copy.button}
            </button>
            <button
              type="button"
              onClick={startOver}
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
        label={isBusy ? copy.busy : copy.button}
        status={status}
        disabled={!source || kept.length === 0 || isBusy}
        onAction={handleSave}
      />
    </div>
  );
}

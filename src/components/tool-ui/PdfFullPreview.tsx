'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { renderPdfPagesEach } from '@/processing/pdfCompressor';
import PreviewDialog from './PreviewDialog';
import { ZoomControls, ZoomableImage } from './ZoomableImage';

/** Scale picked from the screen so a phone gets a sharp fit-width page without a huge bitmap. */
export function pickPreviewScale(viewportWidth: number, devicePixelRatio: number): number {
  const target = viewportWidth * Math.min(devicePixelRatio || 1, 2);
  return Math.min(3, Math.max(1, target / 612));
}

/** "View all pages" button + dialog. Renders only the visible page, one at a time, to keep memory low. */
export default function PdfFullPreview({ blob, label = 'View all pages' }: { blob: Blob; label?: string }) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    let created: string | null = null;
    setUrl(null);
    setFailed(false);
    const canvas = document.createElement('canvas');
    const file = new File([blob], 'preview.pdf', { type: 'application/pdf' });
    const scale = pickPreviewScale(window.innerWidth, window.devicePixelRatio);
    renderPdfPagesEach(file, [page], scale, async (bitmap) => {
      try {
        if (cancelled) return;
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
        const image = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
        if (image && !cancelled) {
          created = URL.createObjectURL(image);
          setUrl(created);
        }
      } finally {
        bitmap.close();
        canvas.width = 0;
        canvas.height = 0;
      }
    })
      .then((count) => {
        if (!cancelled) setPageCount(count);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      if (created) URL.revokeObjectURL(created);
    };
  }, [open, page, blob]);

  const nav = 'inline-flex min-h-11 min-w-11 items-center justify-center border border-gray-300 bg-white hover:border-blue-500 disabled:opacity-40';
  const toolbar = (
    <>
      <div className="flex flex-none items-center gap-1" role="group" aria-label="Pages">
        <button type="button" className={nav} aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <span className="min-w-14 text-center text-xs tabular-nums text-gray-700" aria-live="polite" data-testid="pdf-page-indicator">
          {page}{pageCount ? ` / ${pageCount}` : ''}
        </span>
        <button type="button" className={nav} aria-label="Next page" disabled={pageCount > 0 && page >= pageCount} onClick={() => setPage((p) => p + 1)}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      <span className="hidden sm:block">
        <ZoomControls zoom={zoom} onChange={setZoom} />
      </span>
    </>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setPage(1);
          setZoom(1);
          setPageCount(0);
          setOpen(true);
        }}
        className="inline-flex min-h-11 items-center gap-1 border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500"
      >
        <Eye size={16} aria-hidden="true" />
        {label}
      </button>
      <PreviewDialog open={open} onClose={() => setOpen(false)} title="PDF preview" toolbar={toolbar}>
        {url ? (
          <ZoomableImage src={url} alt={`Page ${page} of the PDF`} zoom={zoom} />
        ) : (
          <p className="p-6 text-center text-sm text-gray-600" role="status">
            {failed ? 'This preview could not be shown on this device. Your file is still ready to download.' : 'Loading page…'}
          </p>
        )}
      </PreviewDialog>
    </>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { renderPdfPagesEach } from '@/processing/pdfCompressor';
import PdfFullPreview from './PdfFullPreview';

/** About 900px wide for an A4 page: sharp enough to judge small text, light enough for phones. */
const PREVIEW_SCALE = 1.5;

/**
 * One page of a generated PDF, so users can check it is readable before uploading it. Rendered only
 * after the result exists and placed below the download button, so it never delays or moves the
 * download. If the page can't be rendered (e.g. low memory), nothing is shown.
 */
export default function PdfPagePreview({
  blob,
  pageNumber = 1,
  caption,
}: {
  blob: Blob;
  pageNumber?: number;
  caption: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let created: string | null = null;
    setUrl(null);
    setZoomed(false);
    const canvas = document.createElement('canvas');
    const file = new File([blob], 'preview.pdf', { type: 'application/pdf' });

    renderPdfPagesEach(file, [pageNumber], PREVIEW_SCALE, async (bitmap) => {
      try {
        if (cancelled) return;
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
        const image = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
        if (image && !cancelled) {
          created = URL.createObjectURL(image);
          setUrl(created);
        }
      } finally {
        bitmap.close();
        canvas.width = 0;
        canvas.height = 0;
      }
    }).catch(() => undefined);

    return () => {
      cancelled = true;
      if (created) URL.revokeObjectURL(created);
    };
  }, [blob, pageNumber]);

  if (!url) return null;

  return (
    <figure className="mt-5 border border-gray-200 bg-gray-50 p-3" data-testid="pdf-page-preview">
      <figcaption className="mb-2 flex items-center justify-between gap-2 text-sm text-gray-700">
        <span>{caption}</span>
        <span className="flex flex-none items-center gap-2">
        <PdfFullPreview blob={blob} label="All pages" />
        <button
          type="button"
          onClick={() => setZoomed((value) => !value)}
          aria-pressed={zoomed}
          className="inline-flex min-h-11 flex-none items-center gap-1 border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500"
        >
          {zoomed ? <ZoomOut size={16} aria-hidden="true" /> : <ZoomIn size={16} aria-hidden="true" />}
          {zoomed ? 'Fit' : 'Zoom'}
        </button>
        </span>
      </figcaption>
      <div className={`overflow-auto bg-white ${zoomed ? 'max-h-[70vh]' : ''}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={`Preview of page ${pageNumber} of the result`}
          className={zoomed ? 'max-w-none' : 'mx-auto max-h-96 w-auto max-w-full'}
        />
      </div>
    </figure>
  );
}

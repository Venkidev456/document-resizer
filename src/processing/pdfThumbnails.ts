// Small JPEG previews of PDF pages for Organize/Rotate PDF, rendered one page at a time with pdf.js.
import { renderPdfPagesEach } from './pdfCompressor';

/** Thumbnails stop after this many pages so long PDFs don't use up memory on phones. */
export const MAX_THUMBNAILS = 150;
const THUMB_SCALE = 0.3;

/**
 * Calls `onThumb` with an object URL per page (owned by the caller, who must revoke it). Stops early
 * when `isCancelled` turns true, e.g. the user picked another file.
 */
export async function renderPdfThumbnails(
  file: File,
  pageCount: number,
  onThumb: (pageNumber: number, url: string) => void,
  isCancelled: () => boolean
): Promise<void> {
  const pages = Array.from({ length: Math.min(pageCount, MAX_THUMBNAILS) }, (_, index) => index + 1);
  const canvas = document.createElement('canvas');
  try {
    await renderPdfPagesEach(file, pages, THUMB_SCALE, async (bitmap, pageNumber) => {
      try {
        if (isCancelled()) return;
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.7));
        if (blob && !isCancelled()) onThumb(pageNumber, URL.createObjectURL(blob));
      } finally {
        bitmap.close();
      }
    });
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

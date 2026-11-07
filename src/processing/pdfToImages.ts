'use client';

// PDF → JPG/PNG: render selected pages with pdf.js (one at a time) and encode each page,
// optionally under a KB limit per image. Encoding (the slow part, several passes under a KB limit)
// runs in the image worker where supported, so the page stays responsive.
import { type CompressMode, type OutputMime } from './imageCompress';
import { compressBitmapOffThread } from './imageCompressRunner';
import { renderPdfPagesEach } from './pdfCompressor';

export const MAX_PDF_TO_IMAGE_PAGES = 100;

export type PdfImageFormat = 'jpeg' | 'png';
export type PdfImageDpi = 72 | 150 | 300;

export interface PdfToImagesOptions {
  pages: number[];
  dpi: PdfImageDpi;
  format: PdfImageFormat;
  maxKB: number | null;
}

export interface PageImage {
  pageNumber: number;
  blob: Blob;
  name: string;
  width: number;
  height: number;
  /** Always true without a KB limit. */
  fits: boolean;
}

export function pageImageName(pdfName: string, pageNumber: number, format: PdfImageFormat): string {
  const base = pdfName.replace(/^.*[\\/]/, '').replace(/\.pdf$/i, '').trim() || 'document';
  return `${base}-page-${pageNumber}.${format === 'png' ? 'png' : 'jpg'}`;
}

export async function convertPdfToImages(
  file: File,
  options: PdfToImagesOptions,
  onProgress?: (done: number, total: number) => void,
  onPageReady?: (image: PageImage) => void,
  /** Stops before the next page; pages already delivered through onPageReady stay usable. */
  signal?: AbortSignal
): Promise<PageImage[]> {
  const mime: OutputMime = options.format === 'png' ? 'image/png' : 'image/jpeg';
  const mode: CompressMode = options.maxKB ? { kind: 'target', maxKB: options.maxKB } : { kind: 'quality', quality: 0.9 };
  const results: PageImage[] = [];

  onProgress?.(0, options.pages.length);
  await renderPdfPagesEach(file, options.pages, options.dpi / 72, async (bitmap, pageNumber, index, rerender) => {
    // Takes ownership of the bitmap and closes it.
    const { blob, width, height, fits } = await compressBitmapOffThread(bitmap, mime, mode, rerender);
    const image = { pageNumber, blob, name: pageImageName(file.name, pageNumber, options.format), width, height, fits };
    results.push(image);
    onPageReady?.(image);
    onProgress?.(index + 1, options.pages.length);
  }, signal);
  return results;
}

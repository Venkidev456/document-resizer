'use client';

// Merge PDFs and images into one PDF. PDFs are copied page-for-page with pdf-lib (lossless,
// text stays selectable); only when a KB limit can't be met are pages re-rendered as images.
import { PDF_MAGIC_BYTES, checkMagicBytes } from '@/lib/fileValidation';
import { MAX_IMAGE_SIDE, computePageLayout, createImageItem, validateImageForPdf, type ImageItem } from './imagesToPdf';
import { encodeCanvasToJpeg } from './jpegEncoder';
import { PdfEncryptedError, PdfInputError, loadPdf, type AssembleInput } from './pdfAssemble';
import { runPdfLibJob } from './pdfLibRunner';

export const MAX_MERGE_FILES = 20;
export const MAX_MERGE_PAGES = 300;
export const MAX_MERGE_TOTAL_MB = 150;
/** Re-rendering pages to hit a KB limit holds every page bitmap in memory. */
export const MAX_RASTER_PAGES = 60;
const MAX_PDF_SIZE_MB = 50;
const IMAGE_NAME = /\.(jpe?g|png|webp|heic|heif)$/i;

export { PdfInputError as MergeInputError };

export type MergeItem =
  | { id: string; name: string; size: number; type: 'pdf'; bytes: Uint8Array; pageCount: number }
  | { id: string; name: string; size: number; type: 'image'; image: ImageItem; pageCount: 1 };

export type MergeProgress =
  | { stage: 'merging'; current: number; total: number }
  | { stage: 'rendering'; page: number; total: number }
  | { stage: 'compressing'; pass: number; scale: number };

export interface MergeResult {
  blob: Blob;
  pageCount: number;
  sizeValid: boolean;
  /** True when pages were converted to images to reach the size limit (text no longer selectable). */
  rasterized: boolean;
}

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/**
 * Encrypted PDFs that open without a password only restrict editing/copying ("owner password").
 * pdf.js can tell them apart from ones that really need a password.
 */
async function opensWithoutPassword(file: File): Promise<boolean> {
  try {
    const { getPdfPageCount } = await import('./pdfCompressor');
    await getPdfPageCount(file);
    return true;
  } catch {
    return false;
  }
}

/** Validates and reads one uploaded file. Throws MergeInputError with a user-facing message. */
export async function readMergeFile(file: File): Promise<MergeItem> {
  if (file.size === 0) throw new PdfInputError(`${file.name}: this file is empty.`);
  const isPdf = await checkMagicBytes(file, PDF_MAGIC_BYTES);

  if (isPdf) {
    if (file.size > MAX_PDF_SIZE_MB * 1024 * 1024) {
      throw new PdfInputError(`${file.name} is larger than ${MAX_PDF_SIZE_MB} MB. Compress it first or choose a smaller file.`);
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    let doc;
    try {
      doc = await loadPdf(bytes, file.name);
    } catch (error) {
      if (error instanceof PdfEncryptedError && (await opensWithoutPassword(file))) {
        throw new PdfInputError(
          `${file.name} has editing restrictions, so its pages can't be copied here. Ask the sender for an unrestricted copy, or open it and use Print → Save as PDF, then add that file.`
        );
      }
      throw error;
    }
    const pageCount = doc.getPageCount();
    if (pageCount === 0) throw new PdfInputError(`${file.name} has no pages.`);
    return { id: newId(), name: file.name, size: file.size, type: 'pdf', bytes, pageCount };
  }

  if (file.name.toLowerCase().endsWith('.pdf')) {
    throw new PdfInputError(`${file.name} does not look like a valid PDF. It may be renamed or corrupted.`);
  }
  if (!IMAGE_NAME.test(file.name)) {
    throw new PdfInputError(`${file.name}: please choose a PDF, JPG, PNG, WebP, or HEIC file.`);
  }
  const check = await validateImageForPdf(file);
  if ('error' in check) throw new PdfInputError(check.error);
  try {
    const image = await createImageItem(file, check.kind);
    return { id: newId(), name: file.name, size: file.size, type: 'image', image, pageCount: 1 };
  } catch {
    throw new PdfInputError(`${file.name} could not be read. It may be corrupted or in an unsupported format.`);
  }
}

async function imageToJpegBytes(item: ImageItem): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(item.source, { imageOrientation: 'from-image' });
  } catch {
    bitmap = await createImageBitmap(item.source);
  }
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not create an image canvas.');
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  try {
    const blob = await encodeCanvasToJpeg(canvas, 0.9);
    return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/**
 * Lossless merge in list order. Images become A4 pages (auto orientation, small margin); they're
 * JPEG-encoded here (needs a canvas), then pdf-lib assembles everything in a worker.
 */
export async function mergeLossless(items: MergeItem[], onProgress?: (progress: MergeProgress) => void): Promise<Uint8Array> {
  const inputs: AssembleInput[] = [];
  for (const item of items) {
    if (item.type === 'pdf') {
      inputs.push({ kind: 'pdf', name: item.name, bytes: item.bytes });
      continue;
    }
    const { bytes, width, height } = await imageToJpegBytes(item.image);
    const layout = computePageLayout(width, height, { pageSize: 'a4', orientation: 'auto', margin: 'small' });
    inputs.push({
      kind: 'jpeg',
      bytes,
      pageWidth: layout.pageWidth,
      pageHeight: layout.pageHeight,
      draw: { x: layout.drawX, y: layout.drawY, width: layout.drawWidth, height: layout.drawHeight },
    });
  }
  const [merged] = await runPdfLibJob({ type: 'merge', inputs }, (current, total) =>
    onProgress?.({ stage: 'merging', current, total })
  );
  return merged;
}

// Render resolutions to try when the merged PDF must be squeezed under a KB limit.
const RASTER_SCALES = [1.5, 1.0, 0.7];

export async function mergeFiles(
  items: MergeItem[],
  maxKB: number | null,
  onProgress?: (progress: MergeProgress) => void
): Promise<MergeResult> {
  const merged = await mergeLossless(items, onProgress);
  const pageCount = items.reduce((sum, item) => sum + item.pageCount, 0);
  const lossless = { blob: new Blob([merged as BlobPart], { type: 'application/pdf' }), pageCount, rasterized: false };
  if (maxKB === null || merged.byteLength <= maxKB * 1024) return { ...lossless, sizeValid: true };
  if (pageCount > MAX_RASTER_PAGES) return { ...lossless, sizeValid: false };

  const { renderPdfPages, compressRenderedPages } = await import('./pdfCompressor');
  const mergedFile = new File([merged as BlobPart], 'merged.pdf', { type: 'application/pdf' });
  let best: MergeResult | null = null;
  for (const scale of RASTER_SCALES) {
    try {
      const rendered = await renderPdfPages(mergedFile, ({ page, total }) => onProgress?.({ stage: 'rendering', page, total }), scale);
      const compressed = await compressRenderedPages(
        rendered,
        0,
        maxKB,
        (pass) => onProgress?.({ stage: 'compressing', pass, scale }),
        () => renderPdfPages(mergedFile, undefined, scale)
      );
      best = { blob: compressed.blob, pageCount: compressed.pageCount, sizeValid: compressed.sizeValid, rasterized: true };
      if (compressed.sizeValid) break;
    } catch (error) {
      // Out of memory at this resolution: try the next, smaller one.
      console.warn(`Merge size reduction failed at scale ${scale}:`, error);
    }
  }
  // Re-rendering failed on this device: the lossless merge is still a valid (just larger) PDF.
  return best ?? { ...lossless, sizeValid: false };
}

export function validateMergeQueue(items: MergeItem[]): string {
  const pages = items.reduce((sum, item) => sum + item.pageCount, 0);
  if (pages > MAX_MERGE_PAGES) return `That is ${pages} pages. Merge up to ${MAX_MERGE_PAGES} pages at a time.`;
  const bytes = items.reduce((sum, item) => sum + item.size, 0);
  if (bytes > MAX_MERGE_TOTAL_MB * 1024 * 1024) return `Files total more than ${MAX_MERGE_TOTAL_MB} MB. Remove some files and try again.`;
  return '';
}

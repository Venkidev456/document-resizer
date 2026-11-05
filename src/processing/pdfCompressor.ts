'use client';

// PDF Compressor: main-thread rendering (pdfjs-dist) + off-thread rebuild/compression.
import { checkMagicBytes, PDF_MAGIC_BYTES } from '@/lib/fileValidation';
import { buildPdf } from './pdfBuildRunner';
import { throwIfCancelled } from '@/lib/cancel';

export const MAX_PDF_SIZE_MB = 50;

export class PdfPasswordProtectedError extends Error {}
export class PdfCorruptError extends Error {}

/** pdf.js needs Web Workers; OffscreenCanvas is optional (the build falls back to the main thread). */
export function isPdfProcessingSupported(): boolean {
  if (typeof window === 'undefined') return true;
  return typeof Worker !== 'undefined';
}

export async function validatePdfFile(file: File | null): Promise<string> {
  if (!file) return 'Choose a PDF to continue.';
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return 'Please choose a PDF file.';
  }
  if (file.size === 0) {
    return 'This file is empty. Choose a valid PDF.';
  }
  if (file.size > MAX_PDF_SIZE_MB * 1024 * 1024) {
    return `That PDF is larger than ${MAX_PDF_SIZE_MB} MB. Choose a smaller file.`;
  }
  const looksLikePdf = await checkMagicBytes(file, PDF_MAGIC_BYTES);
  if (!looksLikePdf) {
    return 'This file does not look like a valid PDF. It may be renamed or corrupted.';
  }
  return '';
}

export interface PdfRenderProgress {
  page: number;
  total: number;
}

export interface RenderedPdfPage {
  bitmap: ImageBitmap;
  width: number;
  height: number;
}

export interface RenderedPdf {
  pageCount: number;
  pages: RenderedPdfPage[];
}

async function loadPdfDocument(file: File) {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data });
  try {
    const doc = await loadingTask.promise;
    return { doc, loadingTask };
  } catch (error) {
    if (error instanceof pdfjsLib.PasswordException) {
      throw new PdfPasswordProtectedError(
        'This PDF is password protected. Please unlock it using your PDF viewer and try again.'
      );
    }
    throw new PdfCorruptError('Unable to read this PDF. The file may be corrupted.');
  }
}

/** Cheap metadata-only read (no page rasterization) — used to show the page count right after upload. */
export async function getPdfPageCount(file: File): Promise<number> {
  const { doc, loadingTask } = await loadPdfDocument(file);
  const pageCount = doc.numPages;
  await loadingTask.destroy();
  return pageCount;
}

/** Longest side cap for a single rendered page (~A4 at 300 DPI is 3508px). */
const MAX_RENDER_SIDE = 4000;
/** Pixel cap per page, under the iOS canvas limit with room to spare on low-memory phones. */
const MAX_RENDER_PIXELS = 12_000_000;

type PdfDocumentProxy = Awaited<ReturnType<typeof loadPdfDocument>>['doc'];

/** Largest scale ≤ `scale` that keeps the page within the side and pixel caps. */
function safeRenderScale(width: number, height: number, scale: number): number {
  return Math.min(scale, MAX_RENDER_SIDE / Math.max(width, height), Math.sqrt(MAX_RENDER_PIXELS / (width * height)));
}

async function renderPageOnce(doc: PdfDocumentProxy, pageNumber: number, scale: number): Promise<RenderedPdfPage> {
  const page = await doc.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: safeRenderScale(base.width, base.height, scale) });
  const canvas = document.createElement('canvas');
  try {
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not create a canvas to render this PDF.');
    // Transparent PDF backgrounds would turn black in JPEG.
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, viewport }).promise;
    const bitmap = await createImageBitmap(canvas);
    return { bitmap, width: canvas.width, height: canvas.height };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    page.cleanup();
  }
}

/** Renders one page, halving the scale (up to twice) when the browser runs out of canvas memory. */
async function renderPage(doc: PdfDocumentProxy, pageNumber: number, scale: number): Promise<RenderedPdfPage> {
  let lastError: unknown;
  for (const factor of [1, 0.5, 0.25]) {
    try {
      return await renderPageOnce(doc, pageNumber, scale * factor);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

/** Loads and rasterizes every page on the main thread (pdf.js offloads parsing to its own worker). */
export async function renderPdfPages(
  file: File,
  onProgress?: (progress: PdfRenderProgress) => void,
  scale = 1.5,
  signal?: AbortSignal
): Promise<RenderedPdf> {
  throwIfCancelled(signal);
  const { doc, loadingTask } = await loadPdfDocument(file);
  const pageCount = doc.numPages;
  const pages: RenderedPdfPage[] = [];

  try {
    for (let i = 1; i <= pageCount; i += 1) {
      throwIfCancelled(signal);
      pages.push(await renderPage(doc, i, scale));
      onProgress?.({ page: i, total: pageCount });
    }
  } catch (error) {
    for (const page of pages) page.bitmap.close();
    throw error;
  } finally {
    await loadingTask.destroy();
  }

  return { pageCount, pages };
}

/**
 * Renders the chosen 1-based pages one at a time and hands each bitmap to `onPage`, which owns
 * (and must close) it. Keeps memory flat for long PDFs, unlike renderPdfPages. `rerender` renders
 * the same page again, for when the first bitmap was handed off (e.g. to a worker) and lost.
 */
export async function renderPdfPagesEach(
  file: File,
  pageNumbers: number[],
  scale: number,
  onPage: (bitmap: ImageBitmap, pageNumber: number, index: number, rerender: () => Promise<ImageBitmap>) => Promise<void>,
  signal?: AbortSignal
): Promise<number> {
  throwIfCancelled(signal);
  const { doc, loadingTask } = await loadPdfDocument(file);
  try {
    for (let index = 0; index < pageNumbers.length; index += 1) {
      throwIfCancelled(signal);
      const pageNumber = pageNumbers[index];
      if (pageNumber < 1 || pageNumber > doc.numPages) continue;
      const { bitmap } = await renderPage(doc, pageNumber, scale);
      await onPage(bitmap, pageNumber, index, async () => (await renderPage(doc, pageNumber, scale)).bitmap);
    }
    return doc.numPages;
  } finally {
    await loadingTask.destroy();
  }
}

export interface PdfCompressionResult {
  blob: Blob;
  sizeKB: number;
  sizeValid: boolean;
  pageCount: number;
}

/**
 * Hands already-rendered page bitmaps to the shared build (worker, or main-thread fallback).
 * `rerender` re-creates the pages if the worker fails after taking them.
 */
export function compressRenderedPages(
  rendered: RenderedPdf,
  minKB: number,
  maxKB: number,
  onProgress?: (pass: number) => void,
  rerender?: () => Promise<RenderedPdf>
): Promise<PdfCompressionResult> {
  return buildPdf(rendered.pages, { minKB, maxKB }, onProgress, rerender && (async () => (await rerender()).pages));
}

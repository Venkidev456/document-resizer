'use client';

// PDF Compressor: main-thread rendering (pdfjs-dist) + off-thread rebuild/compression.
import { checkMagicBytes, PDF_MAGIC_BYTES } from '@/lib/fileValidation';

export const MAX_PDF_SIZE_MB = 50;

export class PdfPasswordProtectedError extends Error {}
export class PdfCorruptError extends Error {}

/** Some WebKit builds still lack OffscreenCanvas/module Workers — detect and degrade gracefully. */
export function isPdfProcessingSupported(): boolean {
  if (typeof window === 'undefined') return true;
  return typeof (window as unknown as { OffscreenCanvas?: unknown }).OffscreenCanvas !== 'undefined'
    && typeof Worker !== 'undefined';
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

/** Loads and rasterizes every page on the main thread (pdf.js offloads parsing to its own worker). */
export async function renderPdfPages(
  file: File,
  onProgress?: (progress: PdfRenderProgress) => void,
  scale = 1.5
): Promise<RenderedPdf> {
  const { doc, loadingTask } = await loadPdfDocument(file);
  const pageCount = doc.numPages;
  const pages: RenderedPdfPage[] = [];

  try {
    for (let i = 1; i <= pageCount; i += 1) {
      const page = await doc.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const context = canvas.getContext('2d');
      if (!context) throw new PdfCorruptError('Your browser could not render this PDF.');
      await page.render({ canvas, viewport }).promise;
      const bitmap = await createImageBitmap(canvas);
      pages.push({ bitmap, width: canvas.width, height: canvas.height });
      onProgress?.({ page: i, total: pageCount });
    }
  } finally {
    await loadingTask.destroy();
  }

  return { pageCount, pages };
}

export interface PdfCompressionResult {
  blob: Blob;
  sizeKB: number;
  sizeValid: boolean;
  pageCount: number;
}

/** Hands already-rendered page bitmaps to a dedicated worker for the JPEG-quality binary search + rebuild. */
export function compressRenderedPages(
  rendered: RenderedPdf,
  minKB: number,
  maxKB: number,
  onProgress?: (pass: number) => void
): Promise<PdfCompressionResult> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./pdf-rebuild.worker.ts', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (event: MessageEvent) => {
      const message = event.data;
      if (message.type === 'progress') {
        onProgress?.(message.pass);
        return;
      }
      if (message.type === 'error') {
        worker.terminate();
        reject(new Error(message.message));
        return;
      }
      worker.terminate();
      resolve({
        blob: new Blob([message.buffer], { type: 'application/pdf' }),
        sizeKB: message.sizeKB,
        sizeValid: message.sizeValid,
        pageCount: message.pageCount,
      });
    };
    worker.onerror = (event: ErrorEvent) => {
      worker.terminate();
      reject(new Error(event.message || 'PDF compression failed.'));
    };

    const transferable = rendered.pages.map((p) => p.bitmap);
    worker.postMessage(
      {
        pages: rendered.pages.map((p) => ({ bitmap: p.bitmap, width: p.width, height: p.height })),
        minKB,
        maxKB,
      },
      transferable
    );
  });
}

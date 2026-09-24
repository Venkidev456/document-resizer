'use client';

// Main-thread entry to the shared PDF build: prefers the Web Worker, and falls back to running on
// the main thread with a DOM canvas when OffscreenCanvas is unavailable (some Safari/WebKit builds).
import {
  buildPdfToTarget,
  encodeWithDomCanvas,
  type BuildTarget,
  type PdfPageInput,
} from './pdfBuild';

export interface BuiltPdf {
  blob: Blob;
  sizeKB: number;
  sizeValid: boolean;
  pageCount: number;
}

function canUseWorker(): boolean {
  return (
    typeof Worker !== 'undefined' &&
    typeof (globalThis as unknown as { OffscreenCanvas?: unknown }).OffscreenCanvas !== 'undefined'
  );
}

function runInWorker(pages: PdfPageInput[], target: BuildTarget, onPass?: (pass: number) => void): Promise<BuiltPdf> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./pdf-rebuild.worker.ts', import.meta.url), { type: 'module' });

    worker.onmessage = (event: MessageEvent) => {
      const message = event.data;
      if (message.type === 'progress') {
        onPass?.(message.pass);
        return;
      }
      worker.terminate();
      if (message.type === 'error') {
        reject(new Error(message.message));
        return;
      }
      resolve({
        blob: new Blob([message.buffer], { type: 'application/pdf' }),
        sizeKB: message.sizeKB,
        sizeValid: message.sizeValid,
        pageCount: message.pageCount,
      });
    };
    worker.onerror = (event: ErrorEvent) => {
      worker.terminate();
      reject(new Error(event.message || 'PDF creation failed.'));
    };

    worker.postMessage({ pages, ...target }, pages.map((p) => p.bitmap));
  });
}

async function runOnMainThread(
  pages: PdfPageInput[],
  target: BuildTarget,
  onPass?: (pass: number) => void
): Promise<BuiltPdf> {
  try {
    const result = await buildPdfToTarget(pages, target, encodeWithDomCanvas, onPass);
    return {
      blob: new Blob([result.bytes as BlobPart], { type: 'application/pdf' }),
      sizeKB: result.sizeKB,
      sizeValid: result.sizeValid,
      pageCount: result.pageCount,
    };
  } finally {
    for (const page of pages) page.bitmap.close();
  }
}

/** Takes ownership of the page bitmaps — they are closed or transferred once the build finishes. */
export function buildPdf(pages: PdfPageInput[], target: BuildTarget, onPass?: (pass: number) => void): Promise<BuiltPdf> {
  return canUseWorker() ? runInWorker(pages, target, onPass) : runOnMainThread(pages, target, onPass);
}

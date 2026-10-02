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

// Set once the worker fails (module workers blocked, OffscreenCanvas without JPEG support, worker
// out of memory) so later builds in this session go straight to the main thread.
let workerBroken = false;

function canUseWorker(): boolean {
  return (
    !workerBroken &&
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

/**
 * Takes ownership of the page bitmaps — they are closed or transferred once the build finishes.
 * Transferred bitmaps are gone if the worker fails, so `reloadPages` re-creates them for a
 * main-thread retry; without it a worker failure is rethrown.
 */
export async function buildPdf(
  pages: PdfPageInput[],
  target: BuildTarget,
  onPass?: (pass: number) => void,
  reloadPages?: () => Promise<PdfPageInput[]>
): Promise<BuiltPdf> {
  if (!canUseWorker()) return runOnMainThread(pages, target, onPass);
  try {
    return await runInWorker(pages, target, onPass);
  } catch (error) {
    workerBroken = true;
    if (!reloadPages) throw error;
    console.warn('PDF worker failed, retrying on the main thread:', error);
    return runOnMainThread(await reloadPages(), target, onPass);
  }
}

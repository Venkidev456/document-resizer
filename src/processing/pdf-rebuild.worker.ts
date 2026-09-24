// Dedicated worker: runs the shared PDF build (encode + quality search + validation) off the main
// thread. Pages arrive already rasterized, so pdf.js's own worker is never nested inside this one.
import { buildPdfToTarget, encodeWithOffscreenCanvas, type BuildTarget, type PdfPageInput } from './pdfBuild';

// Project's tsconfig lib is DOM-only (no "webworker"), so the ambient `self` types as Window —
// alias it to `any` for this file, which only ever runs in a DedicatedWorkerGlobalScope.
const workerSelf: any = self;

interface IncomingMessage extends BuildTarget {
  pages: PdfPageInput[];
}

workerSelf.onmessage = async (event: MessageEvent<IncomingMessage>) => {
  const { pages, ...target } = event.data;
  try {
    const result = await buildPdfToTarget(pages, target, encodeWithOffscreenCanvas, (pass) =>
      workerSelf.postMessage({ type: 'progress', pass })
    );
    const { bytes } = result;
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    workerSelf.postMessage(
      { type: 'result', buffer, sizeKB: result.sizeKB, sizeValid: result.sizeValid, pageCount: result.pageCount },
      [buffer]
    );
  } catch (error) {
    workerSelf.postMessage({
      type: 'error',
      message: error instanceof Error ? error.message : 'PDF creation failed.',
    });
  } finally {
    for (const page of pages) page.bitmap.close();
  }
};

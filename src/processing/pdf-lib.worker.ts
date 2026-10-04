// Dedicated worker for Merge PDF and Split PDF: pdf-lib parsing, page copying and saving can take
// seconds on large files, which would otherwise freeze the page on low-end phones.
import { assembleMerge, assembleSplit, PdfInputError } from './pdfAssemble';
import type { PdfLibJob } from './pdfLibRunner';

// Project's tsconfig lib is DOM-only (no "webworker"), so the ambient `self` types as Window —
// alias it to `any` for this file, which only ever runs in a DedicatedWorkerGlobalScope.
const workerSelf: any = self;

const toBuffer = (bytes: Uint8Array) =>
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;

workerSelf.onmessage = async (event: MessageEvent<PdfLibJob>) => {
  const job = event.data;
  const onStep = (done: number, total: number) => workerSelf.postMessage({ type: 'progress', done, total });
  try {
    const outputs =
      job.type === 'merge'
        ? [await assembleMerge(job.inputs, onStep)]
        : await assembleSplit(job.bytes, job.name, job.groups, onStep);
    const buffers = outputs.map(toBuffer);
    workerSelf.postMessage({ type: 'result', buffers }, buffers);
  } catch (error) {
    workerSelf.postMessage({
      type: 'error',
      message: error instanceof Error ? error.message : 'PDF processing failed.',
      input: error instanceof PdfInputError,
    });
  }
};

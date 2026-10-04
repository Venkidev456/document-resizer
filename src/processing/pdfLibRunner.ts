// Runs a Merge/Split pdf-lib job in a Web Worker so the page stays responsive, falling back to the
// main thread where module workers aren't available (old browsers, tests).
import { assembleMerge, assembleSplit, PdfInputError, type AssembleInput } from './pdfAssemble';

export type PdfLibJob =
  | { type: 'merge'; inputs: AssembleInput[] }
  | { type: 'split'; bytes: Uint8Array; name: string; groups: number[][] };

// Set when the worker can't start (blocked or unsupported) so later jobs skip straight to the
// main thread. A worker that starts but fails on the file reports the error instead.
let workerBroken = false;

function runOnMainThread(job: PdfLibJob, onStep?: (done: number, total: number) => void): Promise<Uint8Array[]> {
  return job.type === 'merge'
    ? assembleMerge(job.inputs, onStep).then((bytes) => [bytes])
    : assembleSplit(job.bytes, job.name, job.groups, onStep);
}

function runInWorker(job: PdfLibJob, onStep?: (done: number, total: number) => void): Promise<Uint8Array[]> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./pdf-lib.worker.ts', import.meta.url), { type: 'module' });
    let started = false;

    worker.onmessage = (event: MessageEvent) => {
      const message = event.data;
      started = true;
      if (message.type === 'progress') {
        onStep?.(message.done, message.total);
        return;
      }
      worker.terminate();
      if (message.type === 'error') {
        reject(message.input ? new PdfInputError(message.message) : new Error(message.message));
        return;
      }
      resolve((message.buffers as ArrayBuffer[]).map((buffer) => new Uint8Array(buffer)));
    };
    worker.onerror = (event: ErrorEvent) => {
      event.preventDefault();
      worker.terminate();
      if (!started) {
        workerBroken = true;
        runOnMainThread(job, onStep).then(resolve, reject);
        return;
      }
      // A worker that dies mid-job without a message has almost always run out of memory.
      reject(new Error(event.message || 'PDF processing stopped: the browser ran out of memory.'));
    };

    // Inputs are copied, not transferred: the tools keep the source bytes to process again.
    worker.postMessage(job);
  });
}

export function runPdfLibJob(job: PdfLibJob, onStep?: (done: number, total: number) => void): Promise<Uint8Array[]> {
  if (workerBroken || typeof Worker === 'undefined') return runOnMainThread(job, onStep);
  return runInWorker(job, onStep);
}

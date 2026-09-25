'use client';

// Runs compressImage in a reusable Web Worker when OffscreenCanvas is available, otherwise (or if
// the worker can't start) on the main thread.
import { compressImage, type CompressImageOptions, type CompressInput, type CompressedImage } from './imageCompress';

type Pending = { resolve: (output: CompressedImage) => void; reject: (error: Error) => void };

class WorkerUnavailableError extends Error {}

let worker: Worker | null = null;
let workerBroken = false;
let nextId = 1;
const pending = new Map<number, Pending>();

function canUseWorker(): boolean {
  return !workerBroken && typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined';
}

function failAll(error: Error) {
  pending.forEach(({ reject }) => reject(error));
  pending.clear();
}

function getWorker(): Worker {
  if (worker) return worker;
  const created = new Worker(new URL('./imageCompress.worker.ts', import.meta.url), { type: 'module' });
  created.onmessage = (event: MessageEvent) => {
    const { id, ok, output, message } = event.data;
    const entry = pending.get(id);
    if (!entry) return;
    pending.delete(id);
    if (ok) entry.resolve(output);
    else entry.reject(new Error(message));
  };
  created.onerror = () => {
    workerBroken = true;
    created.terminate();
    worker = null;
    failAll(new WorkerUnavailableError());
  };
  worker = created;
  return created;
}

function runInWorker(item: CompressInput, options: CompressImageOptions): Promise<CompressedImage> {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, item: { source: item.source, kind: item.kind, name: item.name, size: item.size }, options });
  });
}

export async function compressImageOffThread(item: CompressInput, options: CompressImageOptions): Promise<CompressedImage> {
  if (!canUseWorker()) return compressImage(item, options);
  try {
    return await runInWorker(item, options);
  } catch (error) {
    // Some browsers have OffscreenCanvas without a 2D context in workers; stop using the worker.
    if (error instanceof WorkerUnavailableError || (error instanceof Error && /canvas/i.test(error.message))) {
      workerBroken = true;
    }
    return compressImage(item, options);
  }
}

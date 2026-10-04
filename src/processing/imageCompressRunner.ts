'use client';

// Runs compressImage in a reusable Web Worker when OffscreenCanvas is available, otherwise (or if
// the worker can't start) on the main thread.
import {
  compressBitmap,
  compressImage,
  type CompressImageOptions,
  type CompressInput,
  type CompressMode,
  type CompressedImage,
  type OutputMime,
} from './imageCompress';

type Pending = { resolve: (output: any) => void; reject: (error: Error) => void };
export type EncodedBitmap = Awaited<ReturnType<typeof compressBitmap>>;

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

function post<T>(message: Record<string, unknown>, transfer: Transferable[] = []): Promise<T> {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, ...message }, transfer);
  });
}

function runInWorker(item: CompressInput, options: CompressImageOptions): Promise<CompressedImage> {
  return post({ item: { source: item.source, kind: item.kind, name: item.name, size: item.size }, options });
}

/** Errors that mean the worker can't do canvas work at all, as opposed to one bad input. */
function markBrokenIfUnavailable(error: unknown) {
  // Some browsers have OffscreenCanvas without a 2D context in workers; stop using the worker.
  if (error instanceof WorkerUnavailableError || (error instanceof Error && /canvas/i.test(error.message))) {
    workerBroken = true;
  }
}

export async function compressImageOffThread(item: CompressInput, options: CompressImageOptions): Promise<CompressedImage> {
  if (!canUseWorker()) return compressImage(item, options);
  try {
    return await runInWorker(item, options);
  } catch (error) {
    markBrokenIfUnavailable(error);
    return compressImage(item, options);
  }
}

/**
 * Encodes a bitmap (compressBitmap) in the worker. The bitmap is transferred, not copied, so it is
 * unusable afterwards either way; if the worker fails, `recreate` supplies a fresh one and the
 * encode runs on the main thread. Without a worker, the bitmap is encoded here and closed.
 */
export async function compressBitmapOffThread(
  bitmap: ImageBitmap,
  mime: OutputMime,
  mode: CompressMode,
  recreate: () => Promise<ImageBitmap>
): Promise<EncodedBitmap> {
  if (canUseWorker()) {
    try {
      return await post<EncodedBitmap>({ kind: 'bitmap', bitmap, mime, mode }, [bitmap]);
    } catch (error) {
      markBrokenIfUnavailable(error);
      bitmap.close();
      bitmap = await recreate();
    }
  }
  try {
    return await compressBitmap(bitmap, mime, mode, null);
  } finally {
    bitmap.close();
  }
}

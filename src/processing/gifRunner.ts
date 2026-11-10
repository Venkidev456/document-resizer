'use client';

// Runs GIF inspection and compression in a fresh worker per job. Cancelling terminates the worker at once.
// Falls back to the main thread (yielding between frames) only if the worker can't start.
import { GifError, compressGif, openGif, type GifCompressOptions, type GifCompressResult, type GifInfo } from './gif';

/** A job that sends no progress for this long is treated as stuck. */
const STALL_TIMEOUT_MS = 60_000;

interface JobHooks {
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

function abortError() {
  const error = new Error('Stopped.');
  error.name = 'AbortError';
  return error;
}

function runInWorker<T>(message: Record<string, unknown>, buffer: ArrayBuffer, { onProgress, signal }: JobHooks): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('./gif.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      const error = new Error('The GIF compressor could not start in this browser.');
      error.name = 'WorkerStartError';
      reject(error);
      return;
    }
    let ready = false;
    let settled = false;
    let timer: ReturnType<typeof setTimeout>;
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      worker.terminate();
      fn();
    };
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () => finish(() => reject(new Error('Processing this GIF timed out. It may be too large for this device.'))),
        STALL_TIMEOUT_MS
      );
    };
    const onAbort = () => finish(() => reject(abortError()));
    if (signal?.aborted) {
      finish(() => reject(abortError()));
      return;
    }
    signal?.addEventListener('abort', onAbort);
    arm();

    worker.onmessage = (event: MessageEvent) => {
      const data = event.data;
      if (data?.type === 'ready') {
        ready = true;
        return;
      }
      if (data?.type === 'progress') {
        arm();
        onProgress?.(data.done, data.total);
        return;
      }
      if (data?.type === 'done') finish(() => resolve(data.output));
      else if (data?.type === 'error') {
        finish(() => reject(data.code ? new GifError(data.code, data.message) : new Error(data.message || 'This GIF couldn’t be processed.')));
      }
    };
    worker.onerror = (event) => {
      event.preventDefault?.();
      const error = new Error(
        ready ? 'The GIF compressor stopped unexpectedly. The file may be too large for this device.' : 'The GIF compressor could not start in this browser.'
      );
      if (!ready) error.name = 'WorkerStartError';
      finish(() => reject(error));
    };
    worker.postMessage({ ...message, buffer }, [buffer]);
  });
}

async function runJob<T>(message: Record<string, unknown>, file: Blob, hooks: JobHooks, fallback: (buffer: ArrayBuffer) => Promise<T>) {
  if (typeof Worker !== 'undefined') {
    try {
      return await runInWorker<T>(message, await file.arrayBuffer(), hooks);
    } catch (error) {
      if (!(error instanceof Error && error.name === 'WorkerStartError')) throw error;
    }
  }
  return fallback(await file.arrayBuffer());
}

export function inspectGif(file: Blob, hooks: JobHooks = {}): Promise<GifInfo> {
  return runJob<GifInfo>({ type: 'inspect' }, file, hooks, async (buffer) => openGif(buffer).info);
}

export function compressGifFile(file: Blob, options: GifCompressOptions, hooks: JobHooks = {}): Promise<GifCompressResult> {
  return runJob<GifCompressResult>({ type: 'compress', options }, file, hooks, (buffer) =>
    compressGif(openGif(buffer), options, {
      shouldStop: () => Boolean(hooks.signal?.aborted),
      onProgress: async (done, total) => {
        hooks.onProgress?.(done, total);
        // Let the page repaint and respond to Stop between frames.
        await new Promise((resolve) => setTimeout(resolve, 0));
      },
    })
  );
}

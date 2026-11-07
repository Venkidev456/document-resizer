// User-initiated cancellation for long in-browser jobs. Loops call throwIfCancelled between steps
// (pages, files, passes), so a job stops at the next step boundary rather than mid-encode.

export class JobCancelledError extends Error {
  constructor() {
    super('Cancelled by the user.');
    this.name = 'AbortError';
  }
}

export function throwIfCancelled(signal?: AbortSignal | null): void {
  if (signal?.aborted) throw new JobCancelledError();
}

export function isCancelled(error: unknown): boolean {
  return error instanceof JobCancelledError || (error instanceof Error && error.name === 'AbortError');
}

/**
 * Settles with the promise, or rejects with JobCancelledError as soon as the signal aborts.
 * For steps that can't be interrupted (worker builds): the UI frees up at once and the late result is ignored.
 */
export function raceCancel<T>(promise: Promise<T>, signal?: AbortSignal | null): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(new JobCancelledError());
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new JobCancelledError());
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener('abort', onAbort);
        reject(error);
      }
    );
  });
}

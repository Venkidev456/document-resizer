import { describe, expect, it } from 'vitest';
import { JobCancelledError, isCancelled, raceCancel, throwIfCancelled } from './cancel';
import { errorTypeOf } from './analytics';

describe('cancel helpers', () => {
  it('throws only once the signal is aborted', () => {
    const controller = new AbortController();
    expect(() => throwIfCancelled(controller.signal)).not.toThrow();
    expect(() => throwIfCancelled(undefined)).not.toThrow();
    controller.abort();
    expect(() => throwIfCancelled(controller.signal)).toThrow(JobCancelledError);
  });

  it('recognises cancellation errors and classifies them as aborted', () => {
    expect(isCancelled(new JobCancelledError())).toBe(true);
    expect(isCancelled(new DOMException('x', 'AbortError'))).toBe(true);
    expect(isCancelled(new Error('other'))).toBe(false);
    expect(errorTypeOf(new JobCancelledError())).toBe('aborted');
  });
});

describe('raceCancel', () => {
  it('passes results and errors through when not cancelled', async () => {
    const controller = new AbortController();
    await expect(raceCancel(Promise.resolve(3), controller.signal)).resolves.toBe(3);
    await expect(raceCancel(Promise.reject(new Error('boom')), controller.signal)).rejects.toThrow('boom');
    await expect(raceCancel(Promise.resolve(4), undefined)).resolves.toBe(4);
  });

  it('rejects as soon as the signal aborts, without waiting for the work', async () => {
    const controller = new AbortController();
    const never = new Promise<number>(() => {});
    const raced = raceCancel(never, controller.signal);
    controller.abort();
    await expect(raced).rejects.toBeInstanceOf(JobCancelledError);
    await expect(raceCancel(Promise.resolve(1), controller.signal)).rejects.toBeInstanceOf(JobCancelledError);
  });
});

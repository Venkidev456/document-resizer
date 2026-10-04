import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const encoded = { blob: new Blob(['x']), width: 10, height: 10, fits: true };
const compressBitmap = vi.fn(async () => encoded);
vi.mock('./imageCompress', () => ({ compressBitmap, compressImage: vi.fn() }));

const bitmap = () => ({ close: vi.fn() }) as unknown as ImageBitmap & { close: ReturnType<typeof vi.fn> };

class FailingWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  static created = 0;
  constructor() {
    FailingWorker.created += 1;
  }
  postMessage() {
    setTimeout(() => this.onerror?.({ message: 'Failed to load module script' } as ErrorEvent), 0);
  }
  terminate() {}
}

class EchoWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  static messages: { data: Record<string, unknown>; transfer: unknown[] }[] = [];
  postMessage(data: Record<string, unknown>, transfer: unknown[]) {
    EchoWorker.messages.push({ data, transfer });
    setTimeout(() => this.onmessage?.({ data: { id: data.id, ok: true, output: encoded } } as MessageEvent), 0);
  }
  terminate() {}
}

describe('compressBitmapOffThread', () => {
  beforeEach(() => {
    vi.resetModules();
    compressBitmap.mockClear();
    FailingWorker.created = 0;
    EchoWorker.messages = [];
    vi.stubGlobal('OffscreenCanvas', class {});
  });
  afterEach(() => vi.unstubAllGlobals());

  it('transfers the bitmap to the worker', async () => {
    vi.stubGlobal('Worker', EchoWorker);
    const { compressBitmapOffThread } = await import('./imageCompressRunner');
    const page = bitmap();
    const recreate = vi.fn();

    await expect(compressBitmapOffThread(page, 'image/jpeg', { kind: 'target', maxKB: 100 }, recreate)).resolves.toBe(encoded);
    expect(EchoWorker.messages[0].data).toMatchObject({ kind: 'bitmap', bitmap: page, mime: 'image/jpeg' });
    expect(EchoWorker.messages[0].transfer).toEqual([page]);
    expect(compressBitmap).not.toHaveBeenCalled();
    expect(recreate).not.toHaveBeenCalled();
  });

  it('re-renders and encodes on the main thread when the worker fails, then stops using it', async () => {
    vi.stubGlobal('Worker', FailingWorker);
    const { compressBitmapOffThread } = await import('./imageCompressRunner');
    const lost = bitmap();
    const fresh = bitmap();

    const result = await compressBitmapOffThread(lost, 'image/png', { kind: 'quality', quality: 0.9 }, async () => fresh);
    expect(result).toBe(encoded);
    expect(compressBitmap).toHaveBeenCalledWith(fresh, 'image/png', { kind: 'quality', quality: 0.9 }, null);
    expect(lost.close).toHaveBeenCalled();
    expect(fresh.close).toHaveBeenCalled();

    const next = bitmap();
    const recreate = vi.fn();
    await compressBitmapOffThread(next, 'image/png', { kind: 'quality', quality: 0.9 }, recreate);
    expect(FailingWorker.created).toBe(1);
    expect(recreate).not.toHaveBeenCalled();
    expect(compressBitmap).toHaveBeenLastCalledWith(next, 'image/png', { kind: 'quality', quality: 0.9 }, null);
    expect(next.close).toHaveBeenCalled();
  });

  it('encodes on the main thread without OffscreenCanvas', async () => {
    vi.stubGlobal('Worker', EchoWorker);
    vi.stubGlobal('OffscreenCanvas', undefined);
    const { compressBitmapOffThread } = await import('./imageCompressRunner');
    const page = bitmap();

    await compressBitmapOffThread(page, 'image/jpeg', { kind: 'quality', quality: 0.9 }, vi.fn());
    expect(EchoWorker.messages).toHaveLength(0);
    expect(page.close).toHaveBeenCalled();
  });
});

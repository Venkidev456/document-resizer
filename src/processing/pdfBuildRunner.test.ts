import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const buildPdfToTarget = vi.fn(async (pages: unknown[]) => ({
  bytes: new Uint8Array([1, 2, 3]),
  sizeKB: 0.003,
  sizeValid: true,
  pageCount: pages.length,
}));
vi.mock('./pdfBuild', () => ({ buildPdfToTarget, encodeWithDomCanvas: vi.fn() }));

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

const page = () => ({ bitmap: { close: vi.fn() } as unknown as ImageBitmap, width: 10, height: 10, layout: undefined });

describe('buildPdf worker fallback', () => {
  beforeEach(() => {
    vi.resetModules();
    FailingWorker.created = 0;
    buildPdfToTarget.mockClear();
    vi.stubGlobal('Worker', FailingWorker);
    vi.stubGlobal('OffscreenCanvas', class {});
  });
  afterEach(() => vi.unstubAllGlobals());

  it('rebuilds on the main thread with reloaded pages when the worker fails', async () => {
    const { buildPdf } = await import('./pdfBuildRunner');
    const reloaded = [page(), page()];
    const result = await buildPdf([page(), page()], { minKB: 0, maxKB: 100 }, undefined, async () => reloaded);

    expect(result.sizeValid).toBe(true);
    expect(buildPdfToTarget).toHaveBeenCalledTimes(1);
    expect(buildPdfToTarget.mock.calls[0][0]).toBe(reloaded);
    reloaded.forEach((p) => expect(p.bitmap.close).toHaveBeenCalled());

    // The broken worker is not tried again in this session.
    await buildPdf([page()], { minKB: 0, maxKB: 100 });
    expect(FailingWorker.created).toBe(1);
  });

  it('rethrows the worker error when the pages cannot be reloaded', async () => {
    const { buildPdf } = await import('./pdfBuildRunner');
    await expect(buildPdf([page()], { minKB: 0, maxKB: 100 })).rejects.toThrow('Failed to load module script');
  });
});

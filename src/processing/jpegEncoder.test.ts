import { afterEach, describe, expect, it, vi } from 'vitest';

const encodeMock = vi.fn();
const initMock = vi.fn();
vi.mock('@jsquash/jpeg/encode', () => ({ default: encodeMock, init: initMock }));

const { createCanvasJpegEncoder, MOZJPEG_MAX_PIXELS, resetJpegEncoderForTests, searchJpegUnderLimit } = await import('./jpegEncoder');

function fakeCanvas(width: number, height: number, nativeSize = 999) {
  const getImageData = vi.fn(() => ({ data: new Uint8ClampedArray(width * height * 4), width, height }));
  const toBlob = vi.fn((callback: BlobCallback, type?: string) => callback(new Blob([new Uint8Array(nativeSize)], { type })));
  const canvas = { width, height, getContext: () => ({ getImageData }), toBlob } as unknown as HTMLCanvasElement;
  return { canvas, getImageData, toBlob };
}

afterEach(() => {
  encodeMock.mockReset();
  initMock.mockReset();
  resetJpegEncoderForTests();
});

describe('jpegEncoder', () => {
  it('uses MozJPEG and reads pixels only once per canvas', async () => {
    encodeMock.mockImplementation(async (_pixels, options) => new Uint8Array(options.quality).buffer);
    const { canvas, getImageData, toBlob } = fakeCanvas(10, 10);
    const encode = createCanvasJpegEncoder(canvas);

    const low = await encode(0.3);
    const high = await encode(0.8);

    expect(low.size).toBe(30);
    expect(high.size).toBe(80);
    expect(high.type).toBe('image/jpeg');
    expect(getImageData).toHaveBeenCalledTimes(1);
    expect(toBlob).not.toHaveBeenCalled();
  });

  it('falls back to the browser encoder when the codec fails to load', async () => {
    initMock.mockRejectedValue(new Error('wasm blocked'));
    const { canvas, toBlob } = fakeCanvas(10, 10, 123);

    const blob = await createCanvasJpegEncoder(canvas)(0.5);

    expect(blob.size).toBe(123);
    expect(toBlob).toHaveBeenCalledTimes(1);
    expect(encodeMock).not.toHaveBeenCalled();
  });

  it('falls back and stops retrying when encoding throws', async () => {
    encodeMock.mockRejectedValue(new Error('codec crashed'));
    const { canvas, toBlob } = fakeCanvas(10, 10, 55);
    const encode = createCanvasJpegEncoder(canvas);

    expect((await encode(0.5)).size).toBe(55);
    expect((await encode(0.6)).size).toBe(55);
    expect(encodeMock).toHaveBeenCalledTimes(1);
    expect(toBlob).toHaveBeenCalledTimes(2);
  });

  it('refines a native search result with a few MozJPEG encodes', async () => {
    // MozJPEG output: 80 bytes per quality point; limit is 60 bytes → best q ≈ 0.75.
    encodeMock.mockImplementation(async (_pixels, options) => new Uint8Array(Math.round(options.quality * 0.8)).buffer);
    const { canvas } = fakeCanvas(10, 10);
    const nativeSearch = vi.fn(async () => ({ blob: new Blob([new Uint8Array(50)]), quality: 0.5, fits: true }));

    const result = await searchJpegUnderLimit(canvas, 60, nativeSearch);

    expect(nativeSearch).toHaveBeenCalledTimes(1);
    expect(encodeMock).toHaveBeenCalledTimes(3);
    expect(result.fits).toBe(true);
    expect(result.quality).toBeGreaterThan(0.5);
    expect(result.blob.size).toBeLessThanOrEqual(60);
  });

  it('keeps the native result when MozJPEG cannot beat it', async () => {
    encodeMock.mockImplementation(async () => new Uint8Array(999).buffer);
    const { canvas } = fakeCanvas(10, 10);
    const native = { blob: new Blob([new Uint8Array(50)]), quality: 0.5, fits: true };

    const result = await searchJpegUnderLimit(canvas, 60, async () => native);

    expect(result).toBe(native);
  });

  it('uses the browser encoder for very large canvases', async () => {
    const side = Math.ceil(Math.sqrt(MOZJPEG_MAX_PIXELS)) + 1;
    const { canvas, getImageData, toBlob } = fakeCanvas(side, side);

    await createCanvasJpegEncoder(canvas)(0.5);

    expect(getImageData).not.toHaveBeenCalled();
    expect(toBlob).toHaveBeenCalledTimes(1);
  });
});

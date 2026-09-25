/**
 * JPEG encoding with MozJPEG (WASM, lazy-loaded) and a browser-canvas fallback.
 *
 * MozJPEG produces noticeably smaller files than the browser's built-in encoder at the
 * same visual quality, which matters when squeezing a photo under a strict KB limit.
 * If the WASM codec can't load (old browser, blocked request, CSP) we permanently fall
 * back to canvas encoding for this session so the tools keep working.
 */

export interface RgbaPixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

type MozjpegEncode = (pixels: RgbaPixels, quality: number) => Promise<Uint8Array>;

let mozjpegPromise: Promise<MozjpegEncode | null> | null = null;

function loadMozjpeg(): Promise<MozjpegEncode | null> {
  if (!mozjpegPromise) {
    mozjpegPromise = (async () => {
      if (typeof WebAssembly === 'undefined') return null;
      try {
        const codec = await import('@jsquash/jpeg/encode');
        const wasmUrl = new URL('@jsquash/jpeg/codec/enc/mozjpeg_enc.wasm', import.meta.url).href;
        await codec.init({ locateFile: () => wasmUrl });
        return async (pixels: RgbaPixels, quality: number) => {
          const buffer = await codec.default(pixels as unknown as ImageData, {
            quality: Math.round(Math.min(1, Math.max(0, quality)) * 100),
          });
          return new Uint8Array(buffer);
        };
      } catch {
        return null;
      }
    })();
  }
  return mozjpegPromise;
}

/** Encodes RGBA pixels with MozJPEG. Returns null when the codec is unavailable or fails. */
export async function encodePixelsWithMozjpeg(pixels: RgbaPixels, quality: number): Promise<Uint8Array | null> {
  const encode = await loadMozjpeg();
  if (!encode) return null;
  try {
    return await encode(pixels, quality);
  } catch {
    // A failure here means the codec itself is broken in this browser; stop retrying it.
    mozjpegPromise = Promise.resolve(null);
    return null;
  }
}

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

/**
 * MozJPEG is much slower than the native encoder (measured ~1s per encode at 4MP on desktop
 * Chrome). Exam photos/signatures are tiny, but a large photo binary-searched ~9 times would
 * take far too long on a phone, so large canvases use the native encoder.
 */
export const MOZJPEG_MAX_PIXELS = 2_000_000;

function readPixels(canvas: AnyCanvas): RgbaPixels | null {
  if (canvas.width <= 0 || canvas.height <= 0 || canvas.width * canvas.height > MOZJPEG_MAX_PIXELS) return null;
  const context = typeof canvas.getContext === 'function'
    ? (canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null)
    : null;
  if (!context || typeof context.getImageData !== 'function') return null;
  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
  return { data, width, height };
}

export function encodeWithCanvas(canvas: AnyCanvas, quality: number): Promise<Blob> {
  if (typeof (canvas as OffscreenCanvas).convertToBlob === 'function') {
    return (canvas as OffscreenCanvas).convertToBlob({ type: 'image/jpeg', quality });
  }
  return new Promise((resolve, reject) => {
    (canvas as HTMLCanvasElement).toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The browser could not encode this image as JPEG.'))),
      'image/jpeg',
      quality
    );
  });
}

/**
 * Returns an encoder bound to one canvas. Pixels are read once and reused, which keeps
 * quality binary searches (10+ encodes of the same canvas) cheap.
 */
export function createCanvasJpegEncoder(canvas: AnyCanvas): (quality: number) => Promise<Blob> {
  let pixels: RgbaPixels | null | undefined;
  return async (quality: number) => {
    if (pixels === undefined) pixels = readPixels(canvas);
    if (pixels) {
      const bytes = await encodePixelsWithMozjpeg(pixels, quality);
      if (bytes) return new Blob([bytes as BlobPart], { type: 'image/jpeg' });
    }
    return encodeWithCanvas(canvas, quality);
  };
}

/** Encodes a canvas to JPEG, preferring MozJPEG and falling back to the browser encoder. */
export function encodeCanvasToJpeg(canvas: AnyCanvas, quality: number): Promise<Blob> {
  return createCanvasJpegEncoder(canvas)(quality);
}

export type QualitySearch = (
  encode: (quality: number) => Promise<Blob>,
  maxBytes: number
) => Promise<{ blob: Blob; quality: number; fits: boolean }>;

/**
 * "Highest quality under N bytes" for large canvases without paying for a full MozJPEG
 * binary search: search with the fast native encoder, then spend a couple of MozJPEG encodes
 * refining upward (MozJPEG is smaller than native at equal quality, so the native answer is
 * a safe starting point).
 */
export async function searchJpegUnderLimit(
  canvas: AnyCanvas,
  maxBytes: number,
  search: QualitySearch,
  { refineSteps = 2, maxQuality = 0.92 } = {}
): Promise<{ blob: Blob; quality: number; fits: boolean }> {
  const native = await search((quality) => encodeWithCanvas(canvas, quality), maxBytes);
  if (!native.fits) return native;
  const pixels = readPixels(canvas);
  if (!pixels) return native;

  const start = await encodePixelsWithMozjpeg(pixels, native.quality);
  if (!start || start.byteLength > maxBytes) return native;
  const toBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'image/jpeg' });
  let best = { blob: toBlob(start), quality: native.quality };

  let low = native.quality;
  let high = Math.min(maxQuality, native.quality + 0.3);
  for (let i = 0; i < refineSteps && high - low > 0.01; i += 1) {
    const quality = (low + high) / 2;
    const bytes = await encodePixelsWithMozjpeg(pixels, quality);
    if (!bytes) break;
    if (bytes.byteLength <= maxBytes) {
      best = { blob: toBlob(bytes), quality };
      low = quality;
    } else {
      high = quality;
    }
  }
  return { ...best, fits: true };
}

/** Test hook: forget the cached codec so the next call re-imports it. */
export function resetJpegEncoderForTests() {
  mozjpegPromise = null;
}

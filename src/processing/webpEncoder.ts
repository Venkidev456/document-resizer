// WebP encoding that also works where the browser's canvas can't write WebP (Safari returns PNG).
import type { RgbaPixels } from './jpegEncoder';

type WebpEncode = (pixels: RgbaPixels, quality: number, lossless: boolean) => Promise<Uint8Array>;

let codecPromise: Promise<WebpEncode | null> | null = null;

function loadCodec(): Promise<WebpEncode | null> {
  if (!codecPromise) {
    codecPromise = (async () => {
      if (typeof WebAssembly === 'undefined') return null;
      try {
        const codec = await import('@jsquash/webp/encode');
        const plainUrl = new URL('@jsquash/webp/codec/enc/webp_enc.wasm', import.meta.url).href;
        const simdUrl = new URL('@jsquash/webp/codec/enc/webp_enc_simd.wasm', import.meta.url).href;
        await codec.init({ locateFile: (path: string) => (path.includes('simd') ? simdUrl : plainUrl) });
        return async (pixels, quality, lossless) => {
          const buffer = await codec.default(pixels as unknown as ImageData, {
            quality: Math.round(Math.min(1, Math.max(0, quality)) * 100),
            lossless: lossless ? 1 : 0,
          });
          return new Uint8Array(buffer);
        };
      } catch {
        return null;
      }
    })();
  }
  return codecPromise;
}

export async function encodePixelsToWebp(pixels: RgbaPixels, quality: number, lossless = false): Promise<Blob> {
  const encode = await loadCodec();
  if (!encode) throw new Error('This browser could not load the WebP encoder. Try Chrome, Edge or Firefox.');
  const bytes = await encode(pixels, quality, lossless);
  return new Blob([bytes as BlobPart], { type: 'image/webp' });
}

/** True when the blob really is WebP (RIFF....WEBP), not a PNG the browser returned instead. */
export async function isWebpBlob(blob: Blob): Promise<boolean> {
  if (blob.type && blob.type !== 'image/webp') return false;
  const head = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const ascii = (from: number, to: number) => String.fromCharCode(...head.slice(from, to));
  return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
}

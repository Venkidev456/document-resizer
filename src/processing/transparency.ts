'use client';

// Detects real transparency (not just an alpha channel) so tools can warn before a JPG output
// fills transparent areas with white. Runs on a small downscaled copy to stay fast on big photos.
import type { ImageKind } from '@/lib/fileValidation';

const SAMPLE_SIDE = 256;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** True when any pixel in RGBA data is not fully opaque. */
export function hasTransparentPixels(rgba: ArrayLike<number>): boolean {
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] < 255) return true;
  }
  return false;
}

/**
 * Reads the PNG header: colour types 4 and 6 carry alpha, and a tRNS chunk adds transparency to
 * other colour types. Returns false only when the file cannot contain transparency.
 */
export function pngMayHaveAlpha(bytes: Uint8Array): boolean {
  if (bytes.length < 33 || PNG_SIGNATURE.some((value, i) => bytes[i] !== value)) return true;
  const colourType = bytes[25];
  if (colourType === 4 || colourType === 6) return true;
  let offset = 8;
  while (offset + 8 <= bytes.length) {
    const length = ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
    const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
    if (type === 'tRNS') return true;
    if (type === 'IDAT' || type === 'IEND') return false;
    offset += 12 + length;
  }
  return false;
}

/** Whether a PNG or WebP image has visible transparent areas. JPG and HEIC never do. */
export async function detectTransparency(source: Blob, kind: ImageKind): Promise<boolean> {
  if (kind !== 'png' && kind !== 'webp') return false;
  try {
    if (kind === 'png') {
      // Chunks before IDAT are small; 64KB covers large text/ICC chunks too.
      const head = new Uint8Array(await source.slice(0, 65536).arrayBuffer());
      if (!pngMayHaveAlpha(head)) return false;
    }
    const bitmap = await createImageBitmap(source);
    try {
      const scale = Math.min(1, SAMPLE_SIDE / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return false;
      context.drawImage(bitmap, 0, 0, width, height);
      const transparent = hasTransparentPixels(context.getImageData(0, 0, width, height).data);
      canvas.width = 0;
      canvas.height = 0;
      return transparent;
    } finally {
      bitmap.close();
    }
  } catch {
    // Detection is advisory only; never block the tool on it.
    return false;
  }
}

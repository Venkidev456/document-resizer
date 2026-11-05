import { describe, expect, it } from 'vitest';
import { hasTransparentPixels, pngMayHaveAlpha } from './transparency';

function pngHeader(colourType: number, extraChunk?: string): Uint8Array {
  const bytes = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  // IHDR: length 13, type, width 1, height 1, bit depth 8, colour type, compression, filter, interlace, CRC
  bytes.push(0, 0, 0, 13, ...'IHDR'.split('').map((c) => c.charCodeAt(0)), 0, 0, 0, 1, 0, 0, 0, 1, 8, colourType, 0, 0, 0, 0, 0, 0, 0);
  if (extraChunk) bytes.push(0, 0, 0, 1, ...extraChunk.split('').map((c) => c.charCodeAt(0)), 0, 0, 0, 0, 0);
  bytes.push(0, 0, 0, 0, ...'IDAT'.split('').map((c) => c.charCodeAt(0)), 0, 0, 0, 0);
  return new Uint8Array(bytes);
}

describe('pngMayHaveAlpha', () => {
  it('is true for RGBA and grey+alpha PNGs', () => {
    expect(pngMayHaveAlpha(pngHeader(6))).toBe(true);
    expect(pngMayHaveAlpha(pngHeader(4))).toBe(true);
  });

  it('is false for opaque RGB PNGs and true when a tRNS chunk adds transparency', () => {
    expect(pngMayHaveAlpha(pngHeader(2))).toBe(false);
    expect(pngMayHaveAlpha(pngHeader(2, 'tEXt'))).toBe(false);
    expect(pngMayHaveAlpha(pngHeader(3, 'tRNS'))).toBe(true);
  });

  it('assumes alpha is possible when the header is unreadable', () => {
    expect(pngMayHaveAlpha(new Uint8Array([1, 2, 3]))).toBe(true);
  });
});

describe('hasTransparentPixels', () => {
  it('only looks at the alpha byte', () => {
    expect(hasTransparentPixels([0, 0, 0, 255, 10, 10, 10, 255])).toBe(false);
    expect(hasTransparentPixels([255, 255, 255, 255, 0, 0, 0, 254])).toBe(true);
    expect(hasTransparentPixels([])).toBe(false);
  });
});

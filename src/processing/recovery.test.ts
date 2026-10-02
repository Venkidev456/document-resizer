import { describe, expect, it } from 'vitest';
import { capToCanvasLimit, isInputError, padJpeg, paddingTarget } from './recovery';

// SOI, APP0 (JFIF, length 16), then a DQT marker standing in for the image data, then EOI.
const app0 = [0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00];
const jpeg = Uint8Array.from([0xff, 0xd8, ...app0, 0xff, 0xdb, 0x00, 0x04, 0x01, 0x02, 0xff, 0xd9]);

/** Walks the marker segments up to the first non-APP/COM marker. */
function headerMarkers(bytes: Uint8Array): number[] {
  const markers: number[] = [];
  let i = 2;
  while (bytes[i] === 0xff) {
    const marker = bytes[i + 1];
    markers.push(marker);
    if (!((marker >= 0xe0 && marker <= 0xef) || marker === 0xfe)) break;
    i += 2 + ((bytes[i + 2] << 8) | bytes[i + 3]);
  }
  return markers;
}

describe('padJpeg', () => {
  it('reaches the target size with comment segments after the JFIF header', () => {
    const padded = padJpeg(jpeg, 10 * 1024);
    expect(padded.length).toBeGreaterThanOrEqual(10 * 1024);
    expect(padded.length).toBeLessThan(10 * 1024 + 4);
    expect(Array.from(padded.subarray(0, 2 + app0.length))).toEqual([0xff, 0xd8, ...app0]);
    expect(headerMarkers(padded)).toEqual([0xe0, 0xfe, 0xdb]);
    // Image data after the header is byte-for-byte unchanged.
    expect(Array.from(padded.subarray(padded.length - 8))).toEqual(Array.from(jpeg.subarray(jpeg.length - 8)));
  });

  it('splits large padding into valid 64KB comment segments', () => {
    const padded = padJpeg(jpeg, 200 * 1024);
    expect(padded.length).toBeGreaterThanOrEqual(200 * 1024);
    const markers = headerMarkers(padded);
    expect(markers[0]).toBe(0xe0);
    expect(markers.filter((m) => m === 0xfe).length).toBe(4);
    expect(markers[markers.length - 1]).toBe(0xdb);
  });

  it('leaves big-enough files and non-JPEGs alone', () => {
    expect(padJpeg(jpeg, 4)).toBe(jpeg);
    const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47]);
    expect(padJpeg(png, 1024)).toBe(png);
  });
});

describe('recovery helpers', () => {
  it('pads to just above the minimum without passing the maximum', () => {
    expect(paddingTarget(10 * 1024, 20 * 1024)).toBe(12 * 1024);
    expect(paddingTarget(10 * 1024, 10 * 1024 + 100)).toBe(10 * 1024 + 50);
    expect(paddingTarget(10 * 1024, 10 * 1024)).toBe(10 * 1024);
  });

  it('caps canvas area and keeps the aspect ratio', () => {
    expect(capToCanvasLimit(4000, 3000)).toEqual({ width: 4000, height: 3000 });
    const capped = capToCanvasLimit(8160, 6120);
    expect(capped.width * capped.height).toBeLessThanOrEqual(16_777_216);
    expect(capped.width / capped.height).toBeCloseTo(8160 / 6120, 2);
  });

  it('only treats unfixable input problems as input errors', () => {
    expect(isInputError(new Error('This PDF is password protected.'))).toBe(true);
    expect(isInputError(new Error('Unable to read this PDF. The file may be corrupted.'))).toBe(true);
    expect(isInputError(new RangeError('Array buffer allocation failed'))).toBe(false);
    expect(isInputError(new Error('Your browser could not create a canvas to render this PDF.'))).toBe(false);
  });
});

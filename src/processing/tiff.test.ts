import { describe, expect, it } from 'vitest';
import {
  MAX_TIFF_PAGE_PIXELS,
  TiffError,
  applyOrientation,
  decodeTiffPage,
  downscaleRgba,
  fitTiffSize,
  flattenOnto,
  hexToRgb,
  isTiffSignature,
  openTiff,
  scanTiffHeader,
  tiffOutputName,
  tiffSignatureError,
} from './tiff';
import { makeTiff } from '../../e2e/helpers/tiffFixtures.js';

const toBuffer = (bytes: Uint8Array) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;

describe('TIFF signature', () => {
  it('accepts little- and big-endian TIFF and rejects other files', () => {
    expect(isTiffSignature(new Uint8Array([0x49, 0x49, 0x2a, 0x00]))).toBe(true);
    expect(isTiffSignature(new Uint8Array([0x4d, 0x4d, 0x00, 0x2a]))).toBe(true);
    expect(isTiffSignature(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(false);
    expect(tiffSignatureError(new Uint8Array([0x25, 0x50, 0x44, 0x46]))).toMatch(/not a TIFF/);
    expect(tiffSignatureError(new Uint8Array([0x49, 0x49, 0x2b, 0x00]))).toMatch(/BigTIFF/);
    expect(tiffSignatureError(new Uint8Array())).toMatch(/empty/);
  });
});

describe('scanTiffHeader', () => {
  it('counts directories and rejects a page chain that loops', () => {
    const ok = makeTiff({ pages: [{ width: 2, height: 2 }, { width: 3, height: 1 }] });
    expect(scanTiffHeader(toBuffer(ok)).directoryCount).toBe(2);
    const looping = makeTiff({ pages: [{ width: 2, height: 2 }, { width: 2, height: 2 }], loop: true });
    expect(() => scanTiffHeader(toBuffer(looping))).toThrow(/loops/);
  });

  it('rejects truncated files and pixel bombs before decoding', () => {
    const ok = makeTiff({ pages: [{ width: 2, height: 2 }] });
    expect(() => scanTiffHeader(toBuffer(ok.slice(0, 12)))).toThrow(TiffError);
    // Patch the width tag of a valid file to claim an enormous page.
    const bomb = makeTiff({ pages: [{ width: 2, height: 2 }] });
    const view = new DataView(bomb.buffer);
    const ifd = view.getUint32(4, true);
    for (let i = 0; i < view.getUint16(ifd, true); i += 1) {
      const entry = ifd + 2 + i * 12;
      if (view.getUint16(entry, true) === 256) view.setUint32(entry + 8, 100_000, true);
      if (view.getUint16(entry, true) === 257) view.setUint32(entry + 8, 100_000, true);
    }
    expect(100_000 * 100_000).toBeGreaterThan(MAX_TIFF_PAGE_PIXELS);
    expect(() => scanTiffHeader(toBuffer(bomb))).toThrow(/million pixels/);
  });
});

describe('openTiff and decodeTiffPage', () => {
  it('lists every page in order and skips thumbnail directories', () => {
    const file = makeTiff({
      pages: [
        { width: 4, height: 3 },
        { width: 2, height: 2, thumbnail: true },
        { width: 5, height: 6, channels: 4 },
      ],
    });
    const opened = openTiff(toBuffer(file));
    expect(opened.pages.map((p) => [p.pageNumber, p.width, p.height])).toEqual([
      [1, 4, 3],
      [2, 5, 6],
    ]);
  });

  it('decodes RGB and RGBA pixels, including big-endian files', () => {
    for (const bigEndian of [false, true]) {
      const file = makeTiff({
        bigEndian,
        pages: [
          { width: 2, height: 1, pixel: (x: number) => (x === 0 ? [10, 20, 30] : [200, 100, 50]) },
          { width: 1, height: 1, channels: 4, pixel: () => [0, 0, 255, 0] },
        ],
      });
      const buffer = toBuffer(file);
      const opened = openTiff(buffer);
      const first = decodeTiffPage(buffer, opened, 0);
      expect([first.width, first.height]).toEqual([2, 1]);
      expect(Array.from(first.rgba)).toEqual([10, 20, 30, 255, 200, 100, 50, 255]);
      expect(first.transparent).toBe(false);
      const second = decodeTiffPage(buffer, opened, 1);
      expect(second.transparent).toBe(true);
    }
  });

  it('turns pages upright using the Orientation tag', () => {
    const file = makeTiff({ pages: [{ width: 3, height: 2, orientation: 6 }] });
    const buffer = toBuffer(file);
    const opened = openTiff(buffer);
    expect([opened.pages[0].displayWidth, opened.pages[0].displayHeight]).toEqual([2, 3]);
    const page = decodeTiffPage(buffer, opened, 0);
    expect([page.width, page.height]).toEqual([2, 3]);
  });

  it('scales large pages down for previews', () => {
    const file = makeTiff({ pages: [{ width: 40, height: 20 }] });
    const buffer = toBuffer(file);
    const page = decodeTiffPage(buffer, openTiff(buffer), 0, { maxSide: 10 });
    expect([page.width, page.height, page.scaled]).toEqual([10, 5, true]);
  });
});

describe('pixel helpers', () => {
  it('applies all eight orientations', () => {
    // 2×1 image: red, green.
    const src = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255]);
    const first = (o: number) => Array.from(applyOrientation(src, 2, 1, o).rgba.slice(0, 4));
    expect(first(1)).toEqual([255, 0, 0, 255]);
    expect(first(2)).toEqual([0, 255, 0, 255]);
    expect(first(3)).toEqual([0, 255, 0, 255]);
    expect(applyOrientation(src, 2, 1, 6)).toMatchObject({ width: 1, height: 2 });
    expect(first(6)).toEqual([255, 0, 0, 255]);
    expect(first(8)).toEqual([0, 255, 0, 255]);
  });

  it('flattens transparency onto the chosen background', () => {
    const rgba = new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 128]);
    flattenOnto(rgba, hexToRgb('#ffffff'));
    expect(Array.from(rgba)).toEqual([255, 255, 255, 255, 127, 127, 127, 255]);
    expect(hexToRgb('bad')).toEqual([255, 255, 255]);
  });

  it('fits sizes without upscaling and averages when downscaling', () => {
    expect(fitTiffSize(100, 50, null, null)).toEqual({ width: 100, height: 50, scaled: false });
    expect(fitTiffSize(5000, 5000, null, 16_777_216)).toMatchObject({ width: 4096, height: 4096, scaled: true });
    const checker = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]);
    expect(Array.from(downscaleRgba(checker, 2, 1, 1, 1))).toEqual([128, 128, 128, 255]);
  });

  it('names outputs after the original file', () => {
    expect(tiffOutputName('Scan 01.TIF', 1, 1, 'jpg')).toBe('Scan 01.jpg');
    expect(tiffOutputName('fax.tiff', 3, 4, 'png')).toBe('fax-page-3.png');
  });
});

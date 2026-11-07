// TIFF reading for the TIFF to JPG/PNG converter. Everything here is pure (no DOM), so it runs in the
// worker, on the main thread as a fallback, and in unit tests.
//
// UTIF walks the IFD chain with no loop guard, so scanTiffHeader checks the chain first (cycles, page
// count, pixel count) and only then hands the file to UTIF.
import * as UTIFTyped from 'utif2';
import { downscaleRgba } from './rgba';

export { downscaleRgba };

// utif2's typings omit the optional arguments that UTIF.js accepts at runtime.
const UTIF = UTIFTyped as unknown as {
  decode(buffer: ArrayBuffer, options?: { parseMN?: boolean; debug?: boolean }): unknown[];
  decodeImage(buffer: ArrayBuffer, ifd: unknown, ifds?: unknown[]): void;
  toRGBA8(ifd: unknown): Uint8Array;
};

export const MAX_TIFF_SIZE_MB = 100;
export const MAX_TIFF_PAGES = 200;
/** Largest page we decode. A 600 DPI A4 scan is ~35 million pixels; RGBA needs 4 bytes per pixel. */
export const MAX_TIFF_PAGE_PIXELS = 40_000_000;
/** Pages larger than this are scaled down for the canvas: iOS Safari can't draw bigger canvases. */
export const MAX_CANVAS_PIXELS = 16_777_216;

export type TiffErrorCode = 'not_tiff' | 'bigtiff' | 'corrupt' | 'no_pages' | 'too_many_pages' | 'too_large' | 'empty';

export class TiffError extends Error {
  code: TiffErrorCode;
  constructor(code: TiffErrorCode, message: string) {
    super(message);
    this.name = 'TiffError';
    this.code = code;
  }
}

export interface TiffPageInfo {
  /** 1-based page number in reading order. */
  pageNumber: number;
  width: number;
  height: number;
  /** Width and height after the TIFF Orientation tag is applied. */
  displayWidth: number;
  displayHeight: number;
  bitsPerSample: number;
  samplesPerPixel: number;
  photometric: number;
  compression: number;
  orientation: number;
}

export interface DecodedTiffPage {
  width: number;
  height: number;
  /** RGBA, 8 bits per channel, already turned upright. */
  rgba: Uint8ClampedArray;
  /** True when any pixel is not fully opaque. */
  transparent: boolean;
  /** True when the page was scaled down to fit `maxPixels` / `maxSide`. */
  scaled: boolean;
}

const COMPRESSION_NAMES: Record<number, string> = {
  1: 'Uncompressed',
  2: 'CCITT RLE',
  3: 'CCITT Group 3',
  4: 'CCITT Group 4',
  5: 'LZW',
  6: 'Old-style JPEG',
  7: 'JPEG',
  8: 'Deflate',
  32773: 'PackBits',
  32946: 'Deflate',
};

export function compressionName(code: number): string {
  return COMPRESSION_NAMES[code] ?? `Compression ${code}`;
}

export function colorModeName(page: Pick<TiffPageInfo, 'photometric' | 'bitsPerSample'>): string {
  if (page.photometric <= 1) return page.bitsPerSample === 1 ? 'Black & white' : 'Greyscale';
  if (page.photometric === 3) return 'Palette colour';
  if (page.photometric === 5) return 'CMYK';
  return 'Colour';
}

/** True for the first bytes of a classic TIFF ("II*\0" or "MM\0*"). */
export function isTiffSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  return (
    (bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2a && bytes[3] === 0x00) ||
    (bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[2] === 0x00 && bytes[3] === 0x2a)
  );
}

function isBigTiffSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  return (
    (bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2b && bytes[3] === 0x00) ||
    (bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[2] === 0x00 && bytes[3] === 0x2b)
  );
}

/** Quick check on the first bytes of a file; returns a user-facing error message or ''. */
export function tiffSignatureError(bytes: Uint8Array): string {
  if (bytes.length === 0) return 'This file is empty.';
  if (isBigTiffSignature(bytes)) return 'This is a BigTIFF file, which this tool can’t read yet. Save it as a standard TIFF and try again.';
  if (!isTiffSignature(bytes)) return 'This file is not a TIFF image. Choose a .tif or .tiff file.';
  return '';
}

export interface TiffHeaderScan {
  /** Top-level IFDs in the chain (pages plus any thumbnails). */
  directoryCount: number;
  littleEndian: boolean;
}

/**
 * Walks the top-level IFD chain without decoding anything. Rejects cycles, chains that leave the file,
 * oversized pages and too many pages, so UTIF never loops forever or allocates a decompression bomb.
 */
export function scanTiffHeader(buffer: ArrayBuffer): TiffHeaderScan {
  const bytes = new Uint8Array(buffer);
  const signatureError = tiffSignatureError(bytes);
  if (signatureError) {
    throw new TiffError(bytes.length === 0 ? 'empty' : isBigTiffSignature(bytes) ? 'bigtiff' : 'not_tiff', signatureError);
  }
  if (bytes.length < 8) throw new TiffError('corrupt', 'This TIFF file is damaged or incomplete.');
  const view = new DataView(buffer);
  const le = bytes[0] === 0x49;
  const u16 = (offset: number) => view.getUint16(offset, le);
  const u32 = (offset: number) => view.getUint32(offset, le);

  const seen = new Set<number>();
  let offset = u32(4);
  let count = 0;
  while (offset !== 0) {
    if (seen.has(offset)) throw new TiffError('corrupt', 'This TIFF file is damaged (its page list loops back on itself).');
    if (offset < 8 || offset + 2 > bytes.length) throw new TiffError('corrupt', 'This TIFF file is damaged or incomplete.');
    seen.add(offset);
    const entries = u16(offset);
    const end = offset + 2 + entries * 12;
    if (entries === 0 || end + 4 > bytes.length) throw new TiffError('corrupt', 'This TIFF file is damaged or incomplete.');

    let width = 0;
    let height = 0;
    for (let i = 0; i < entries; i += 1) {
      const entry = offset + 2 + i * 12;
      const tag = u16(entry);
      if (tag !== 256 && tag !== 257) continue;
      const type = u16(entry + 2);
      const value = type === 3 ? u16(entry + 8) : u32(entry + 8);
      if (tag === 256) width = value;
      else height = value;
    }
    if (width * height > MAX_TIFF_PAGE_PIXELS) {
      throw new TiffError(
        'too_large',
        `Page ${count + 1} is ${width.toLocaleString('en-US')} × ${height.toLocaleString('en-US')} pixels, more than this tool can safely open (${MAX_TIFF_PAGE_PIXELS / 1_000_000} million pixels).`
      );
    }
    count += 1;
    if (count > MAX_TIFF_PAGES * 2) break;
    offset = u32(end);
  }
  if (count === 0) throw new TiffError('no_pages', 'This TIFF file has no pages.');
  return { directoryCount: count, littleEndian: le };
}

type Ifd = UTIFTyped.IFD & Record<string, any>;

const tagNumber = (ifd: Ifd, tag: number, fallback: number): number => {
  const value = ifd[`t${tag}`];
  return Array.isArray(value) && typeof value[0] === 'number' ? (value[0] as number) : fallback;
};

/** Orientation 5–8 swap width and height. */
export function orientedSize(width: number, height: number, orientation: number) {
  return orientation >= 5 && orientation <= 8 ? { width: height, height: width } : { width, height };
}

/** Pages are image IFDs that aren't reduced-resolution copies (thumbnails). */
function pageIfds(ifds: Ifd[]): Ifd[] {
  const images = ifds.filter((ifd) => tagNumber(ifd, 256, 0) > 0 && tagNumber(ifd, 257, 0) > 0);
  const full = images.filter((ifd) => (tagNumber(ifd, 254, 0) & 1) === 0 && tagNumber(ifd, 255, 1) !== 2);
  return full.length > 0 ? full : images;
}

export interface OpenedTiff {
  pages: TiffPageInfo[];
  ifds: Ifd[];
  pageIfds: Ifd[];
}

export function openTiff(buffer: ArrayBuffer): OpenedTiff {
  scanTiffHeader(buffer);
  let ifds: Ifd[];
  try {
    ifds = UTIF.decode(buffer, { parseMN: false, debug: false }) as Ifd[];
  } catch {
    throw new TiffError('corrupt', 'This TIFF file is damaged or uses a layout this tool can’t read.');
  }
  const pages = pageIfds(ifds);
  if (pages.length === 0) throw new TiffError('no_pages', 'This TIFF file has no pages.');
  if (pages.length > MAX_TIFF_PAGES) {
    throw new TiffError('too_many_pages', `This TIFF has ${pages.length} pages. Convert files with up to ${MAX_TIFF_PAGES} pages.`);
  }
  return {
    ifds,
    pageIfds: pages,
    pages: pages.map((ifd, index) => {
      const width = tagNumber(ifd, 256, 0);
      const height = tagNumber(ifd, 257, 0);
      const orientation = tagNumber(ifd, 274, 1);
      const display = orientedSize(width, height, orientation);
      const bps = ifd.t258;
      return {
        pageNumber: index + 1,
        width,
        height,
        displayWidth: display.width,
        displayHeight: display.height,
        bitsPerSample: Array.isArray(bps) && typeof bps[0] === 'number' ? (bps[0] as number) : 1,
        samplesPerPixel: tagNumber(ifd, 277, Array.isArray(bps) ? bps.length : 1),
        photometric: tagNumber(ifd, 262, 2),
        compression: tagNumber(ifd, 259, 1),
        orientation: orientation >= 1 && orientation <= 8 ? orientation : 1,
      };
    }),
  };
}

/**
 * Returns a new RGBA buffer with the TIFF Orientation applied (1 = already upright).
 * Each output pixel (x, y) is read from the source pixel that maps onto it.
 */
export function applyOrientation(rgba: Uint8ClampedArray, width: number, height: number, orientation: number) {
  if (orientation <= 1 || orientation > 8) return { rgba, width, height };
  const out = orientedSize(width, height, orientation);
  const result = new Uint8ClampedArray(out.width * out.height * 4);
  const source32 = new Uint32Array(rgba.buffer, rgba.byteOffset, width * height);
  const target32 = new Uint32Array(result.buffer);
  for (let y = 0; y < out.height; y += 1) {
    for (let x = 0; x < out.width; x += 1) {
      let sx: number;
      let sy: number;
      switch (orientation) {
        case 2: sx = width - 1 - x; sy = y; break;
        case 3: sx = width - 1 - x; sy = height - 1 - y; break;
        case 4: sx = x; sy = height - 1 - y; break;
        case 5: sx = y; sy = x; break;
        case 6: sx = y; sy = height - 1 - x; break;
        case 7: sx = width - 1 - y; sy = height - 1 - x; break;
        default: sx = width - 1 - y; sy = x; break; // 8
      }
      target32[y * out.width + x] = source32[sy * width + sx];
    }
  }
  return { rgba: result, width: out.width, height: out.height };
}

/** Size that fits within `maxSide` and `maxPixels` without changing the aspect ratio (never upscales). */
export function fitTiffSize(width: number, height: number, maxSide: number | null, maxPixels: number | null) {
  let scale = 1;
  if (maxSide && Math.max(width, height) > maxSide) scale = Math.min(scale, maxSide / Math.max(width, height));
  if (maxPixels && width * height > maxPixels) scale = Math.min(scale, Math.sqrt(maxPixels / (width * height)));
  if (scale >= 1) return { width, height, scaled: false };
  return {
    width: Math.max(1, Math.floor(width * scale)),
    height: Math.max(1, Math.floor(height * scale)),
    scaled: true,
  };
}

export function hasTransparency(rgba: Uint8ClampedArray): boolean {
  for (let i = 3; i < rgba.length; i += 4) if (rgba[i] < 255) return true;
  return false;
}

/** Blends RGBA over a solid colour in place, for JPG output (JPG has no transparency). */
export function flattenOnto(rgba: Uint8ClampedArray, background: [number, number, number]) {
  const [br, bg, bb] = background;
  for (let i = 0; i < rgba.length; i += 4) {
    const a = rgba[i + 3];
    if (a === 255) continue;
    const f = a / 255;
    rgba[i] = rgba[i] * f + br * (1 - f);
    rgba[i + 1] = rgba[i + 1] * f + bg * (1 - f);
    rgba[i + 2] = rgba[i + 2] * f + bb * (1 - f);
    rgba[i + 3] = 255;
  }
  return rgba;
}

export function hexToRgb(hex: string): [number, number, number] {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return [255, 255, 255];
  const n = parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Decodes one page to upright RGBA, optionally scaled to fit `maxSide` / `maxPixels`. */
export function decodeTiffPage(
  buffer: ArrayBuffer,
  opened: OpenedTiff,
  pageIndex: number,
  { maxSide = null, maxPixels = null }: { maxSide?: number | null; maxPixels?: number | null } = {}
): DecodedTiffPage {
  const ifd = opened.pageIfds[pageIndex];
  const info = opened.pages[pageIndex];
  if (!ifd || !info) throw new TiffError('no_pages', `Page ${pageIndex + 1} does not exist in this TIFF.`);
  try {
    UTIF.decodeImage(buffer, ifd, opened.ifds);
  } catch {
    throw new TiffError('corrupt', `Page ${info.pageNumber} couldn’t be decoded. It may be damaged or use an unsupported compression (${compressionName(info.compression)}).`);
  }
  if (!ifd.data || !ifd.width || !ifd.height) {
    throw new TiffError('corrupt', `Page ${info.pageNumber} couldn’t be decoded (${compressionName(info.compression)}).`);
  }
  let rgba: Uint8ClampedArray;
  try {
    const raw = UTIF.toRGBA8(ifd);
    rgba = new Uint8ClampedArray(raw.buffer, raw.byteOffset, raw.byteLength);
  } catch {
    throw new TiffError('corrupt', `Page ${info.pageNumber} uses a colour format this tool can’t convert.`);
  } finally {
    // Release the decoded strip data; the RGBA copy is all we need.
    (ifd as any).data = null;
  }
  let width = ifd.width;
  let height = ifd.height;
  if (rgba.length < width * height * 4) {
    throw new TiffError('corrupt', `Page ${info.pageNumber} is incomplete or damaged.`);
  }

  const fit = fitTiffSize(width, height, maxSide, maxPixels);
  if (fit.scaled) {
    rgba = downscaleRgba(rgba, width, height, fit.width, fit.height);
    width = fit.width;
    height = fit.height;
  }
  const upright = applyOrientation(rgba, width, height, info.orientation);
  return {
    width: upright.width,
    height: upright.height,
    rgba: upright.rgba,
    transparent: hasTransparency(upright.rgba),
    scaled: fit.scaled,
  };
}

/** Output file name for one page: `scan.tif` page 2 of 5 → `scan-page-2.jpg`; single page → `scan.jpg`. */
export function tiffOutputName(originalName: string, pageNumber: number, pageCount: number, extension: 'jpg' | 'png'): string {
  const base = originalName.replace(/^.*[\\/]/, '').replace(/\.tiff?$/i, '') || 'image';
  return pageCount > 1 ? `${base}-page-${pageNumber}.${extension}` : `${base}.${extension}`;
}

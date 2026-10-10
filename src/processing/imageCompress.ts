'use client';

// Batch image compressor: re-encode JPG/PNG/WebP/HEIC to a KB limit or a fixed quality,
// optionally converting format and capping the longest side. Runs on the main thread.
import type { ImageKind } from '@/lib/fileValidation';
import type { ImageItem } from './imagesToPdf';
import { createCanvasJpegEncoder, searchJpegUnderLimit } from './jpegEncoder';
import { encodePixelsToWebp, isWebpBlob } from './webpEncoder';
import { capToCanvasLimit } from './recovery';

export const MAX_COMPRESS_FILES = 20;

export type OutputFormat = 'jpeg' | 'webp' | 'png' | 'original';
export type OutputMime = 'image/jpeg' | 'image/webp' | 'image/png';

export type CompressMode = { kind: 'target'; maxKB: number } | { kind: 'quality'; quality: number };

export interface CompressImageOptions {
  mode: CompressMode;
  format: OutputFormat;
  /** Longest side in px, or null to keep the original dimensions. */
  maxSide: number | null;
  /** Appended to the output file name; converters use '' to keep the original name. */
  nameSuffix?: string;
}

export interface CompressedImage {
  blob: Blob;
  name: string;
  mime: OutputMime;
  width: number;
  height: number;
  originalSize: number;
  /** For target mode: whether the output is within the limit. Always true for quality mode. */
  sizeValid: boolean;
  /** The original file was already smaller than anything we could produce, so it was kept. */
  keptOriginal: boolean;
}

const KIND_MIME: Record<ImageKind, OutputMime> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/jpeg', // browsers can't display HEIC, so "original" means JPG here
};

const MIME_EXTENSION: Record<OutputMime, string> = {
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/png': 'png',
};

export function resolveOutputMime(kind: ImageKind, format: OutputFormat): OutputMime {
  if (format === 'jpeg') return 'image/jpeg';
  if (format === 'webp') return 'image/webp';
  if (format === 'png') return 'image/png';
  return KIND_MIME[kind];
}

export function outputFileName(originalName: string, mime: OutputMime, suffix = '-compressed'): string {
  const base = originalName.replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '').trim() || 'image';
  return `${base}${suffix}.${MIME_EXTENSION[mime]}`;
}

export function fitWithin(width: number, height: number, maxSide: number | null): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (!maxSide || longest <= maxSide) return { width, height };
  const scale = maxSide / longest;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

type Encode = (quality: number) => Promise<Blob>;

/** Binary-searches the highest quality whose output is at or under maxBytes. */
export async function searchQualityForSize(
  encode: Encode,
  maxBytes: number,
  { minQuality = 0.05, maxQuality = 0.92, iterations = 7 } = {}
): Promise<{ blob: Blob; quality: number; fits: boolean }> {
  const top = await encode(maxQuality);
  if (top.size <= maxBytes) return { blob: top, quality: maxQuality, fits: true };

  const bottom = await encode(minQuality);
  if (bottom.size > maxBytes) return { blob: bottom, quality: minQuality, fits: false };

  let low = minQuality;
  let high = maxQuality;
  let best = { blob: bottom, quality: minQuality };
  for (let i = 0; i < iterations; i += 1) {
    const quality = (low + high) / 2;
    const blob = await encode(quality);
    if (blob.size <= maxBytes) {
      best = { blob, quality };
      low = quality;
    } else {
      high = quality;
    }
  }
  return { ...best, fits: true };
}

/** Next size to try when even the lowest quality is too big. Area scales roughly with bytes. */
export function nextDownscale(width: number, height: number, currentBytes: number, maxBytes: number) {
  const factor = Math.min(0.85, Math.max(0.35, Math.sqrt(maxBytes / currentBytes) * 0.95));
  return { width: Math.max(1, Math.round(width * factor)), height: Math.max(1, Math.round(height * factor)) };
}

const MIN_SIDE = 48;
const MAX_DOWNSCALE_ATTEMPTS = 6;
const MAX_MEMORY_RETRIES = 3;

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

function nativeEncoder(canvas: AnyCanvas, mime: OutputMime): Encode {
  if (typeof (canvas as OffscreenCanvas).convertToBlob === 'function') {
    return (quality) => (canvas as OffscreenCanvas).convertToBlob({ type: mime, quality });
  }
  return (quality) =>
    new Promise((resolve, reject) => {
      (canvas as HTMLCanvasElement).toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('The browser could not encode this image.'))),
        mime,
        quality
      );
    });
}

function webpEncoder(canvas: AnyCanvas): Encode {
  const native = nativeEncoder(canvas, 'image/webp');
  let useWasm = false;
  return async (quality) => {
    if (!useWasm) {
      const blob = await native(quality);
      if (await isWebpBlob(blob)) return blob;
      useWasm = true;
    }
    const context = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
    if (!context) throw new Error('Your browser could not create an image canvas.');
    const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
    return encodePixelsToWebp({ data, width, height }, quality);
  };
}

export function canvasEncoder(canvas: AnyCanvas, mime: OutputMime): Encode {
  if (mime === 'image/jpeg') return createCanvasJpegEncoder(canvas);
  if (mime === 'image/webp') return webpEncoder(canvas);
  return nativeEncoder(canvas, mime);
}

async function decode(item: Pick<ImageItem, 'source'>): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(item.source, { imageOrientation: 'from-image' });
  } catch {
    return createImageBitmap(item.source);
  }
}

function createCanvas(width: number, height: number): AnyCanvas {
  if (typeof document === 'undefined') return new OffscreenCanvas(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function drawToCanvas(bitmap: ImageBitmap, width: number, height: number, mime: OutputMime): AnyCanvas {
  const canvas = createCanvas(width, height);
  const context = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!context) throw new Error('Your browser could not create an image canvas.');
  if (mime === 'image/jpeg') {
    // JPEG has no transparency — use white instead of black behind transparent PNG areas.
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  return canvas;
}

async function encodeAtSize(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  mime: OutputMime,
  mode: CompressMode
): Promise<{ blob: Blob; fits: boolean }> {
  const canvas = drawToCanvas(bitmap, width, height, mime);
  try {
    const encode = canvasEncoder(canvas, mime);
    if (mode.kind === 'quality') return { blob: await encode(mode.quality), fits: true };
    const maxBytes = mode.maxKB * 1024;
    if (mime === 'image/png') {
      // PNG is lossless: quality has no effect, only dimensions change the size.
      const blob = await encode(1);
      return { blob, fits: blob.size <= maxBytes };
    }
    if (mime === 'image/jpeg') {
      // `await` matters: the finally block below frees the canvas.
      return await searchJpegUnderLimit(canvas, maxBytes, (encodeFn, limit) => searchQualityForSize(encodeFn, limit));
    }
    const { blob, fits } = await searchQualityForSize(encode, maxBytes);
    return { blob, fits };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/** Encodes a decoded image, shrinking dimensions when quality alone can't reach a KB target. */
export async function compressBitmap(
  bitmap: ImageBitmap,
  mime: OutputMime,
  mode: CompressMode,
  maxSide: number | null
): Promise<{ blob: Blob; width: number; height: number; fits: boolean }> {
  let { width, height } = fitWithin(bitmap.width, bitmap.height, maxSide);
  let blob: Blob;
  let fits: boolean;
  // A canvas the device can't allocate (iOS caps area at ~16.7MP; low-end Android runs out of
  // memory) fails to draw or encode. Only then, shrink until it works instead of failing.
  for (let attempt = 0; ; attempt += 1) {
    try {
      ({ blob, fits } = await encodeAtSize(bitmap, width, height, mime, mode));
      break;
    } catch (error) {
      const capped = attempt === 0 ? capToCanvasLimit(width, height) : { width: Math.round(width * 0.7), height: Math.round(height * 0.7) };
      const next = capped.width === width && capped.height === height
        ? { width: Math.round(width * 0.7), height: Math.round(height * 0.7) }
        : capped;
      if (attempt >= MAX_MEMORY_RETRIES || Math.min(next.width, next.height) < MIN_SIDE) throw error;
      ({ width, height } = next);
    }
  }

  if (mode.kind === 'target') {
    const maxBytes = mode.maxKB * 1024;
    for (let attempt = 0; !fits && attempt < MAX_DOWNSCALE_ATTEMPTS; attempt += 1) {
      const next = nextDownscale(width, height, blob.size, maxBytes);
      if (Math.min(next.width, next.height) < MIN_SIDE) break;
      ({ width, height } = next);
      ({ blob, fits } = await encodeAtSize(bitmap, width, height, mime, mode));
    }
  }
  return { blob, width, height, fits };
}

export type CompressInput = Pick<ImageItem, 'source' | 'kind' | 'name' | 'size'>;

export async function compressImage(item: CompressInput, options: CompressImageOptions): Promise<CompressedImage> {
  const mime = resolveOutputMime(item.kind, options.format);

  const bitmap = await decode(item);
  try {
    const { blob, width, height, fits } = await compressBitmap(bitmap, mime, options.mode, options.maxSide);

    const scaled = width !== bitmap.width || height !== bitmap.height;
    const name = outputFileName(item.name, mime, options.nameSuffix);
    const sameFormat = KIND_MIME[item.kind] === mime && item.kind !== 'heic';
    const originalFits = options.mode.kind === 'quality' || item.size <= options.mode.maxKB * 1024;
    if (!scaled && sameFormat && originalFits && item.size <= blob.size) {
      return {
        blob: item.source,
        name,
        mime,
        width: bitmap.width,
        height: bitmap.height,
        originalSize: item.size,
        sizeValid: true,
        keptOriginal: true,
      };
    }

    return {
      blob,
      name,
      mime,
      width,
      height,
      originalSize: item.size,
      sizeValid: fits,
      keptOriginal: false,
    };
  } finally {
    bitmap.close();
  }
}

// Resize images to exact dimensions in px, cm, mm, inches or percent, and stamp the print DPI.
import type { ImageKind } from '@/lib/fileValidation';
import type { ImageItem } from './imagesToPdf';
import { canvasEncoder, outputFileName, resolveOutputMime, type OutputFormat, type OutputMime } from './imageCompress';

export type SizeUnit = 'px' | 'cm' | 'mm' | 'in' | 'percent';
/** How an image fills a box with a different shape: crop the overflow, pad with a colour, or stretch. */
export type FitMode = 'crop' | 'pad' | 'stretch';

export const MAX_OUTPUT_SIDE = 8000;
export const DEFAULT_DPI = 300;

const MM_PER_UNIT: Record<'cm' | 'mm' | 'in', number> = { cm: 10, mm: 1, in: 25.4 };

export function toPixels(value: number, unit: Exclude<SizeUnit, 'percent'>, dpi: number): number {
  if (unit === 'px') return Math.round(value);
  return Math.round(((value * MM_PER_UNIT[unit]) / 25.4) * dpi);
}

export function fromPixels(pixels: number, unit: Exclude<SizeUnit, 'percent'>, dpi: number): number {
  if (unit === 'px') return pixels;
  const value = ((pixels / dpi) * 25.4) / MM_PER_UNIT[unit];
  return Math.round(value * 100) / 100;
}

export interface ResizeSettings {
  unit: SizeUnit;
  /** Width/height in `unit`; for 'percent' only `width` is used as the scale. */
  width: number;
  height: number;
  dpi: number;
  /** Keep each image's own proportions; the width decides the size and height follows. */
  keepAspect: boolean;
  fit: FitMode;
}

export interface ResizePlan {
  width: number;
  height: number;
  /** Source rectangle to draw (crop mode trims it to the box shape). */
  source: { x: number; y: number; width: number; height: number };
  /** Where the source lands on the canvas (pad mode centres it inside the box). */
  dest: { x: number; y: number; width: number; height: number };
}

const clampSide = (value: number) => Math.min(MAX_OUTPUT_SIDE, Math.max(1, Math.round(value)));

export function planResize(srcWidth: number, srcHeight: number, settings: ResizeSettings): ResizePlan {
  const full = { x: 0, y: 0, width: srcWidth, height: srcHeight };
  let width: number;
  let height: number;
  if (settings.unit === 'percent') {
    const scale = settings.width / 100;
    width = clampSide(srcWidth * scale);
    height = clampSide(srcHeight * scale);
  } else if (settings.keepAspect) {
    width = clampSide(toPixels(settings.width, settings.unit, settings.dpi));
    height = clampSide((srcHeight / srcWidth) * width);
  } else {
    width = clampSide(toPixels(settings.width, settings.unit, settings.dpi));
    height = clampSide(toPixels(settings.height, settings.unit, settings.dpi));
  }

  const plan: ResizePlan = { width, height, source: full, dest: { x: 0, y: 0, width, height } };
  const sameShape = Math.abs(srcWidth / srcHeight - width / height) < 0.005;
  if (settings.unit === 'percent' || settings.keepAspect || sameShape || settings.fit === 'stretch') return plan;

  if (settings.fit === 'crop') {
    const scale = Math.max(width / srcWidth, height / srcHeight);
    const cropWidth = width / scale;
    const cropHeight = height / scale;
    plan.source = { x: (srcWidth - cropWidth) / 2, y: (srcHeight - cropHeight) / 2, width: cropWidth, height: cropHeight };
  } else {
    const scale = Math.min(width / srcWidth, height / srcHeight);
    const drawWidth = Math.round(srcWidth * scale);
    const drawHeight = Math.round(srcHeight * scale);
    plan.dest = { x: Math.round((width - drawWidth) / 2), y: Math.round((height - drawHeight) / 2), width: drawWidth, height: drawHeight };
  }
  return plan;
}

/** Sets the JFIF density of a JPEG to `dpi` (no-op when there is no JFIF header). */
export function setJpegDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff || bytes[3] !== 0xe0) return bytes;
  const id = String.fromCharCode(...bytes.slice(6, 11));
  if (id !== 'JFIF\0') return bytes;
  const out = bytes.slice();
  const value = Math.min(65535, Math.max(1, Math.round(dpi)));
  out[13] = 1; // density unit: dots per inch
  out[14] = value >> 8;
  out[15] = value & 0xff;
  out[16] = value >> 8;
  out[17] = value & 0xff;
  return out;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Writes a pHYs chunk (pixels per metre) right after IHDR, replacing any existing one. */
export function setPngDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (!signature.every((byte, i) => bytes[i] === byte)) return bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: Uint8Array[] = [bytes.slice(0, 8)];
  let offset = 8;
  let inserted = false;
  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(...bytes.slice(offset + 4, offset + 8));
    const end = offset + 12 + length;
    if (type !== 'pHYs') chunks.push(bytes.slice(offset, end));
    if (type === 'IHDR' && !inserted) {
      const ppm = Math.round(dpi / 0.0254);
      const chunk = new Uint8Array(21);
      const chunkView = new DataView(chunk.buffer);
      chunkView.setUint32(0, 9);
      chunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
      chunkView.setUint32(8, ppm);
      chunkView.setUint32(12, ppm);
      chunk[16] = 1; // unit: metre
      chunkView.setUint32(17, crc32(chunk.slice(4, 17)));
      chunks.push(chunk);
      inserted = true;
    }
    offset = end;
  }
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(total);
  let position = 0;
  for (const chunk of chunks) {
    out.set(chunk, position);
    position += chunk.length;
  }
  return out;
}

export async function stampDpi(blob: Blob, dpi: number): Promise<Blob> {
  if (blob.type !== 'image/jpeg' && blob.type !== 'image/png') return blob;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const stamped = blob.type === 'image/jpeg' ? setJpegDpi(bytes, dpi) : setPngDpi(bytes, dpi);
  return new Blob([stamped as BlobPart], { type: blob.type });
}

export interface ResizeOptions extends ResizeSettings {
  format: OutputFormat;
  /** Fill for pad mode and for JPG behind transparent areas. */
  background: string;
}

export interface ResizedImage {
  blob: Blob;
  name: string;
  mime: OutputMime;
  width: number;
  height: number;
  originalSize: number;
}

type AnyContext = CanvasRenderingContext2D;

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not create an image canvas.');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  return { canvas, context: context as AnyContext };
}

/** Halves the image step by step so big reductions stay sharp instead of aliased. */
function downscaleSteps(bitmap: ImageBitmap, source: ResizePlan['source'], targetWidth: number, targetHeight: number) {
  let current: CanvasImageSource = bitmap;
  let rect = { ...source };
  let scratch: HTMLCanvasElement | null = null;
  while (rect.width / 2 >= targetWidth && rect.height / 2 >= targetHeight) {
    const width = Math.max(1, Math.round(rect.width / 2));
    const height = Math.max(1, Math.round(rect.height / 2));
    const { canvas, context } = makeCanvas(width, height);
    context.drawImage(current, rect.x, rect.y, rect.width, rect.height, 0, 0, width, height);
    if (scratch) {
      scratch.width = 0;
      scratch.height = 0;
    }
    scratch = canvas;
    current = canvas;
    rect = { x: 0, y: 0, width, height };
  }
  return { image: current, rect, release: () => scratch && ((scratch.width = 0), (scratch.height = 0)) };
}

export async function resizeImage(item: Pick<ImageItem, 'source' | 'kind' | 'name' | 'size'>, options: ResizeOptions): Promise<ResizedImage> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(item.source, { imageOrientation: 'from-image' });
  } catch {
    bitmap = await createImageBitmap(item.source);
  }
  try {
    const plan = planResize(bitmap.width, bitmap.height, options);
    const mime = resolveOutputMime(item.kind as ImageKind, options.format);
    const { canvas, context } = makeCanvas(plan.width, plan.height);
    const padded = plan.dest.width !== plan.width || plan.dest.height !== plan.height;
    if (mime === 'image/jpeg' || padded) {
      context.fillStyle = options.background;
      context.fillRect(0, 0, plan.width, plan.height);
    }
    const steps = downscaleSteps(bitmap, plan.source, plan.dest.width, plan.dest.height);
    context.drawImage(steps.image, steps.rect.x, steps.rect.y, steps.rect.width, steps.rect.height, plan.dest.x, plan.dest.y, plan.dest.width, plan.dest.height);
    steps.release();
    try {
      const encoded = await canvasEncoder(canvas, mime)(mime === 'image/png' ? 1 : 0.92);
      const blob = await stampDpi(encoded, options.dpi);
      return {
        blob,
        name: outputFileName(item.name, mime, `-${plan.width}x${plan.height}`),
        mime,
        width: plan.width,
        height: plan.height,
        originalSize: item.size,
      };
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  } finally {
    bitmap.close();
  }
}

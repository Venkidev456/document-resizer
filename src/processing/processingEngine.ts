'use client';

import { drawNameDateStrip, getPhotoArea, type NameDateOverlay } from './nameDateOverlay';
import { createCanvasJpegEncoder, encodeCanvasToJpeg } from './jpegEncoder';
import { padJpeg, paddingTarget } from './recovery';

/**
 * Image processing engine with EXIF correction, HEIC decode, and compression
 */

export function canvasToJpeg(
  canvas: HTMLCanvasElement,
  quality: number = 0.8
): Promise<Blob> {
  return encodeCanvasToJpeg(canvas, quality);
}

export interface ProcessImageOptions {
  crop: { x: number; y: number; width: number; height: number };
  targetWidth: number;
  targetHeight: number;
  minKB: number;
  maxKB: number;
  rotation?: number;
  brightness?: number;
  contrast?: number;
  cleanupEnabled?: boolean;
  cleanupThreshold?: number | null;
  overlay?: NameDateOverlay | null;
  /**
   * When the KB limit can't be met at the requested size, shrink the output (keeping its aspect
   * ratio) instead of failing. Only for tools where the pixel size is not a portal requirement.
   */
  fitByDownscaling?: boolean;
}

export interface ProcessResult {
  blob: Blob;
  width: number;
  height: number;
  sizeKB: number;
  status: 'pass' | 'fail';
  message: string;
  /** Set when processing threw (as opposed to finishing outside the KB range). */
  error?: unknown;
}

export interface CompressionResult {
  blob: Blob;
  quality: number;
  iterations: number;
  sizeBytes: number;
  sizeKB: number;
  sizeValid: boolean;
}

const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif)$/i;

/** HEIC/HEIF by MIME type, or by extension when the browser reports no type (common on Windows and some Android pickers). */
export function isHeicFile(file: Pick<File, 'type' | 'name'>): boolean {
  const type = file.type.toLowerCase();
  if (type === 'image/heic' || type === 'image/heif' || type === 'image/heic-sequence' || type === 'image/heif-sequence') return true;
  return !type && /\.(heic|heif)$/i.test(file.name);
}

export function validateImageFile(file: File | null, maxSizeMB: number = 20): string {
  if (!file) return 'Choose an image to continue.';
  const looksLikeImage = file.type.startsWith('image/') || (!file.type && IMAGE_EXTENSIONS.test(file.name));
  if (!looksLikeImage) return 'Please choose a JPG, PNG, HEIC, or WebP image.';
  if (file.size === 0) return 'This file is empty. Choose the photo again.';
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `That image is larger than ${maxSizeMB} MB. Choose a smaller file.`;
  }
  return '';
}

export async function compressToTarget(
  canvas: HTMLCanvasElement,
  minKB: number,
  maxKB: number,
  settings: { maxIterations?: number; tolerance?: number } = {}
): Promise<CompressionResult> {
  const minBytes = minKB * 1024;
  const maxBytes = maxKB * 1024;
  const maxIterations = settings.maxIterations ?? 12;
  const tolerance = settings.tolerance ?? 0.01;
  let qualityLow = 0.02;
  let qualityHigh = 1;
  let iterations = 0;
  let best: Blob | null = null;
  let bestQuality = qualityLow;
  let bestDistance = Number.POSITIVE_INFINITY;
  const encode = createCanvasJpegEncoder(canvas);

  while (iterations < maxIterations && qualityHigh - qualityLow > tolerance) {
    iterations += 1;
    const quality = (qualityLow + qualityHigh) / 2;
    const blob = await encode(quality);
    const distance = blob.size < minBytes
      ? minBytes - blob.size
      : blob.size > maxBytes
        ? blob.size - maxBytes
        : 0;

    if (distance < bestDistance || (distance === bestDistance && quality > bestQuality)) {
      best = blob;
      bestQuality = quality;
      bestDistance = distance;
    }

    if (blob.size > maxBytes) qualityHigh = quality;
    else qualityLow = quality;
  }

  if (!best) best = await encode(qualityLow);

  return {
    blob: best,
    quality: bestQuality,
    iterations,
    sizeBytes: best.size,
    sizeKB: best.size / 1024,
    sizeValid: best.size >= minBytes && best.size <= maxBytes,
  };
}

export function getSizeState(sizeKB: number, minKB: number, maxKB: number): 'bad' | 'warn' | 'good' {
  if (sizeKB < minKB || sizeKB > maxKB) return 'bad';
  const warningBand = (maxKB - minKB) * 0.08;
  if (sizeKB - minKB < warningBand || maxKB - sizeKB < warningBand) return 'warn';
  return 'good';
}

/** Wraps a JPEG in a single-page PDF sized to the image's pixel dimensions (1px = 1pt). */
async function buildPdfFromJpegBytes(jpegBytes: Uint8Array, width: number, height: number): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.create();
  const jpgImage = await pdfDoc.embedJpg(jpegBytes);
  const page = pdfDoc.addPage([width, height]);
  page.drawImage(jpgImage, { x: 0, y: 0, width, height });
  return pdfDoc.save();
}

/** Same binary-search strategy as compressToTarget, but measures the final embedded-PDF byte size. */
export async function compressToPdfTarget(
  canvas: HTMLCanvasElement,
  minKB: number,
  maxKB: number,
  settings: { maxIterations?: number; tolerance?: number } = {}
): Promise<CompressionResult> {
  const minBytes = minKB * 1024;
  const maxBytes = maxKB * 1024;
  const maxIterations = settings.maxIterations ?? 10;
  const tolerance = settings.tolerance ?? 0.02;
  let qualityLow = 0.02;
  let qualityHigh = 1;
  let iterations = 0;
  let best: Blob | null = null;
  let bestQuality = qualityLow;
  let bestDistance = Number.POSITIVE_INFINITY;
  const encode = createCanvasJpegEncoder(canvas);

  const buildPdfBlob = async (quality: number): Promise<Blob> => {
    const jpegBlob = await encode(quality);
    const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
    const pdfBytes = await buildPdfFromJpegBytes(jpegBytes, canvas.width, canvas.height);
    return new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
  };

  while (iterations < maxIterations && qualityHigh - qualityLow > tolerance) {
    iterations += 1;
    const quality = (qualityLow + qualityHigh) / 2;
    const pdfBlob = await buildPdfBlob(quality);
    const distance = pdfBlob.size < minBytes
      ? minBytes - pdfBlob.size
      : pdfBlob.size > maxBytes
        ? pdfBlob.size - maxBytes
        : 0;

    if (distance < bestDistance || (distance === bestDistance && quality > bestQuality)) {
      best = pdfBlob;
      bestQuality = quality;
      bestDistance = distance;
    }

    if (pdfBlob.size > maxBytes) qualityHigh = quality;
    else qualityLow = quality;
  }

  if (!best) best = await buildPdfBlob(qualityLow);

  return {
    blob: best,
    quality: bestQuality,
    iterations,
    sizeBytes: best.size,
    sizeKB: best.size / 1024,
    sizeValid: best.size >= minBytes && best.size <= maxBytes,
  };
}

/** Thrown when a HEIC/HEIF photo can't be converted on this device. */
export const HEIC_DECODE_ERROR =
  'This HEIC photo could not be converted on this device. Save or share it as JPG from your Photos or Gallery app, then choose that copy.';

/** Converts HEIC/HEIF to a browser-decodable image (returns the file itself when the browser decodes HEIC natively). */
export async function decodeHeic(file: File): Promise<Blob> {
  // Safari 17+ decodes HEIC natively, which is faster and avoids heic2any's memory use.
  try {
    const native = await createImageBitmap(file);
    native.close();
    return file;
  } catch {
    // Not supported natively; convert below.
  }

  try {
    const heic2anyModule = await import('heic2any');
    const result = await heic2anyModule.default({ blob: file });
    const first = Array.isArray(result) ? result[0] : result;
    if (first instanceof Blob && first.size > 0) return first;
  } catch (error) {
    console.error('HEIC decode failed:', error);
  }
  throw new Error(HEIC_DECODE_ERROR);
}

/** Decodes HEIC when needed and loads the image with EXIF orientation applied. */
export async function loadImageBitmap(file: File): Promise<ImageBitmap> {
  let imageFile = file;
  if (isHeicFile(file)) {
    const decodedBlob = await decodeHeic(file);
    const arrayBuffer = await decodedBlob.arrayBuffer();
    imageFile = new File([new Uint8Array(arrayBuffer)], file.name, { type: 'image/jpeg' });
  }
  return createImageBitmapWithExif(imageFile);
}

/**
 * Decode, crop, rotate, and apply adjustments onto a canvas sized to the target dimensions.
 * Shared by processImage (JPEG output) and processImageToPdf (PDF output).
 */
function prepareCanvas(imageBitmap: ImageBitmap, options: ProcessImageOptions): HTMLCanvasElement {
  // Create canvas for processing
  const canvas = document.createElement('canvas');
  canvas.width = options.targetWidth;
  canvas.height = options.targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  // White background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const area = getPhotoArea(canvas.width, canvas.height, options.overlay);

  // Apply rotation if needed
  if (options.rotation) {
    ctx.save();
    ctx.translate(area.x + area.width / 2, area.y + area.height / 2);
    ctx.rotate((options.rotation * Math.PI) / 180);
    ctx.translate(-(area.x + area.width / 2), -(area.y + area.height / 2));
  }

  // Draw cropped region
  ctx.drawImage(
    imageBitmap,
    options.crop.x,
    options.crop.y,
    options.crop.width,
    options.crop.height,
    area.x,
    area.y,
    area.width,
    area.height
  );

  if (options.rotation) {
    ctx.restore();
  }

  // Apply brightness/contrast
  if (options.brightness || options.contrast) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyBrightnessContrast(imageData, options.brightness, options.contrast);
    ctx.putImageData(imageData, 0, 0);
  }

  if (options.cleanupEnabled) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applySignatureCleanup(imageData, options.cleanupThreshold ?? computeAutoCleanupThreshold(imageData));
    ctx.putImageData(imageData, 0, 0);
  }

  drawNameDateStrip(ctx, canvas.width, canvas.height, options.overlay);

  return canvas;
}

/** Pads a too-small JPEG with comment bytes (pixels unchanged) so it meets a portal's minimum size. */
async function padJpegResult(compression: CompressionResult, minKB: number, maxKB: number): Promise<CompressionResult> {
  const minBytes = minKB * 1024;
  if (compression.sizeBytes >= minBytes || compression.sizeBytes > maxKB * 1024) return compression;
  const bytes = padJpeg(new Uint8Array(await compression.blob.arrayBuffer()), paddingTarget(minBytes, maxKB * 1024));
  const blob = new Blob([bytes as BlobPart], { type: 'image/jpeg' });
  return { ...compression, blob, sizeBytes: blob.size, sizeKB: blob.size / 1024, sizeValid: blob.size >= minBytes && blob.size <= maxKB * 1024 };
}

/** Same as padJpegResult for the single-page PDF: pads the embedded JPEG and rebuilds the PDF. */
async function padPdfResult(
  compression: CompressionResult,
  canvas: HTMLCanvasElement,
  minKB: number,
  maxKB: number
): Promise<CompressionResult> {
  const minBytes = minKB * 1024;
  const maxBytes = maxKB * 1024;
  if (compression.sizeBytes >= minBytes || compression.sizeBytes > maxBytes) return compression;
  const jpeg = new Uint8Array(await (await createCanvasJpegEncoder(canvas)(compression.quality)).arrayBuffer());
  const deficit = paddingTarget(minBytes, maxBytes) - compression.sizeBytes;
  const pdfBytes = await buildPdfFromJpegBytes(padJpeg(jpeg, jpeg.length + deficit), canvas.width, canvas.height);
  const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
  const sizeValid = blob.size >= minBytes && blob.size <= maxBytes;
  return sizeValid ? { ...compression, blob, sizeBytes: blob.size, sizeKB: blob.size / 1024, sizeValid } : compression;
}

const MAX_FIT_ATTEMPTS = 6;
const MIN_FIT_SIDE = 48;

async function processToTarget(file: File, options: ProcessImageOptions, output: 'jpg' | 'pdf'): Promise<ProcessResult> {
  let imageBitmap: ImageBitmap | null = null;
  try {
    imageBitmap = await loadImageBitmap(file);
    let width = options.targetWidth;
    let height = options.targetHeight;
    let compression: CompressionResult | null = null;

    for (let attempt = 0; attempt <= MAX_FIT_ATTEMPTS; attempt += 1) {
      const canvas = prepareCanvas(imageBitmap, { ...options, targetWidth: width, targetHeight: height });
      try {
        compression = output === 'pdf'
          ? await padPdfResult(await compressToPdfTarget(canvas, options.minKB, options.maxKB), canvas, options.minKB, options.maxKB)
          : await padJpegResult(await compressToTarget(canvas, options.minKB, options.maxKB), options.minKB, options.maxKB);
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
      if (compression.sizeValid || !options.fitByDownscaling || compression.sizeKB <= options.maxKB || attempt === MAX_FIT_ATTEMPTS) break;
      // Bytes scale roughly with pixel area, so shrink by the square root of the overshoot.
      const factor = Math.min(0.85, Math.max(0.35, Math.sqrt((options.maxKB * 1024) / compression.sizeBytes) * 0.95));
      const next = { width: Math.round(width * factor), height: Math.round(height * factor) };
      if (Math.min(next.width, next.height) < MIN_FIT_SIDE) break;
      width = next.width;
      height = next.height;
    }

    const result = compression!;
    const sizeKB = result.sizeKB;
    const status = result.sizeValid ? 'pass' : 'fail';
    const resized = width !== options.targetWidth || height !== options.targetHeight;
    const suffix = output === 'pdf' ? 'KB PDF' : 'KB';
    const message =
      status === 'pass'
        ? resized
          ? `✓ Done! Reduced to ${width}×${height}px so it fits ${options.maxKB}KB, ${Math.round(sizeKB)}${suffix}`
          : `✓ Perfect! ${width}×${height}px, ${Math.round(sizeKB)}${suffix}`
        : sizeKB > options.maxKB
          ? `✗ Too large: ${Math.round(sizeKB)}KB (max: ${options.maxKB}KB)`
          : `✗ Too small: ${Math.round(sizeKB)}KB (min: ${options.minKB}KB)`;

    return {
      blob: result.blob,
      width,
      height,
      sizeKB: Number(sizeKB.toFixed(2)),
      status,
      message,
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    return {
      blob: new Blob(),
      width: 0,
      height: 0,
      sizeKB: 0,
      status: 'fail',
      message: `Error: ${errorMsg}`,
      error,
    };
  } finally {
    imageBitmap?.close();
  }
}

/**
 * Process image: crop, resize, compress to exact KB range
 */
export function processImage(file: File, options: ProcessImageOptions): Promise<ProcessResult> {
  return processToTarget(file, options, 'jpg');
}

/**
 * Process image and wrap the result in a single-page PDF, compressed to the target KB range.
 */
export function processImageToPdf(file: File, options: ProcessImageOptions): Promise<ProcessResult> {
  return processToTarget(file, options, 'pdf');
}

/**
 * Create ImageBitmap with automatic EXIF orientation correction
 */
async function createImageBitmapWithExif(file: File): Promise<ImageBitmap> {
  try {
    // Modern approach: use createImageBitmap with imageOrientation
    return await createImageBitmap(file, {
      imageOrientation: 'from-image' as any, // Auto-correct EXIF orientation
    });
  } catch {
    // Fallback: regular createImageBitmap
    return await createImageBitmap(file);
  }
}

/**
 * Apply brightness and contrast adjustments to pixel data
 */
export function applyBrightnessContrast(
  imageData: ImageData,
  brightness: number = 0,
  contrast: number = 0
): ImageData {
  if (!brightness && !contrast) return imageData;

  const data = imageData.data;
  const brightnessOffset = brightness * 2.55;
  const contrastFactor = (259 * (contrast + 255)) / (255 * (259 - contrast));

  for (let i = 0; i < data.length; i += 4) {
    for (let channel = 0; channel < 3; channel++) {
      const withBrightness = data[i + channel] + brightnessOffset;
      const withContrast = contrastFactor * (withBrightness - 128) + 128;
      data[i + channel] = Math.max(0, Math.min(255, withContrast));
    }
  }

  return imageData;
}

/** Otsu threshold on luminance, clamped to the manual slider range so paper never turns ink. */
export function computeAutoCleanupThreshold(imageData: ImageData): number {
  const data = imageData.data;
  const histogram = new Array<number>(256).fill(0);
  let total = 0;
  for (let index = 0; index < data.length; index += 4) {
    histogram[Math.round(0.299 * data[index] + 0.587 * data[index + 1] + 0.114 * data[index + 2])]++;
    total++;
  }
  if (total === 0) return 235;
  let sumAll = 0;
  for (let level = 0; level < 256; level++) sumAll += level * histogram[level];
  let weightBg = 0;
  let sumBg = 0;
  let best = 0;
  let bestVariance = -1;
  for (let level = 0; level < 256; level++) {
    weightBg += histogram[level];
    if (weightBg === 0) continue;
    const weightFg = total - weightBg;
    if (weightFg === 0) break;
    sumBg += level * histogram[level];
    const meanBg = sumBg / weightBg;
    const meanFg = (sumAll - sumBg) / weightFg;
    const variance = weightBg * weightFg * (meanBg - meanFg) ** 2;
    if (variance > bestVariance) {
      bestVariance = variance;
      best = level;
    }
  }
  return Math.max(180, Math.min(250, best + 1));
}

/** Width of the soft edge below the threshold, so anti-aliased pen strokes fade out instead of being cut off. */
const CLEANUP_SOFT_EDGE = 45;

export function applySignatureCleanup(
  imageData: ImageData,
  threshold: number = 235
): ImageData {
  const data = imageData.data;
  const knee = threshold - CLEANUP_SOFT_EDGE;
  for (let index = 0; index < data.length; index += 4) {
    const luminance = 0.299 * data[index] + 0.587 * data[index + 1] + 0.114 * data[index + 2];
    // 0 = solid ink, 1 = paper; strokes between the two blend smoothly so edges stay sharp but not jagged.
    const paper = luminance >= threshold ? 1 : luminance <= knee ? 0 : (luminance - knee) / CLEANUP_SOFT_EDGE;
    for (let channel = 0; channel < 3; channel++) {
      const ink = data[index + channel] * 0.85;
      data[index + channel] = ink + (255 - ink) * paper;
    }
  }
  return imageData;
}

/**
 * Get dimensions for rotated canvas
 */
export function getRotatedDrawRect(
  targetWidth: number,
  targetHeight: number,
  rotation: number
): { width: number; height: number } {
  const rotatedWidth = rotation % 180 === 0 ? targetWidth : targetHeight;
  const rotatedHeight = rotation % 180 === 0 ? targetHeight : targetWidth;
  const fitScale = Math.min(targetWidth / rotatedWidth, targetHeight / rotatedHeight);
  return { width: rotatedWidth * fitScale, height: rotatedHeight * fitScale };
}

/**
 * Fill canvas with opaque background
 */
export function fillOpaqueBackground(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  color: string = '#FFFFFF'
): void {
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
}

/**
 * Process image in Web Worker (for non-blocking compression)
 * @deprecated Use processImage directly for now; worker integration in next phase
 */
export function processImageInWorker(options: ProcessImageOptions): Promise<ProcessResult> {
  return processImage(new File([], 'temp'), options);
}

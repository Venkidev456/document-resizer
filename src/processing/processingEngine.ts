'use client';

import { drawNameDateStrip, getPhotoArea, type NameDateOverlay } from './nameDateOverlay';
import { createCanvasJpegEncoder, encodeCanvasToJpeg } from './jpegEncoder';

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
  cleanupThreshold?: number;
  overlay?: NameDateOverlay | null;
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

/**
 * Decode HEIC/HEIF images to ImageBitmap compatible format
 */
export async function decodeHeic(file: File): Promise<Blob> {
  try {
    // Dynamically import heic2any only when needed
    const heic2anyModule = await import('heic2any');
    const heic2anyFn = heic2anyModule.default;
    
    // Try native heic2any library
    const result = await heic2anyFn({ blob: file });
    if (result instanceof Blob) {
      return result;
    }
    // If result is an array of blobs or other format, take first or wrap
    if (Array.isArray(result)) {
      return result[0] instanceof Blob ? result[0] : new Blob([result[0]], { type: 'image/jpeg' });
    }
    // Fallback: wrap in Blob
    return new Blob([result as BlobPart], { type: 'image/jpeg' });
  } catch (error) {
    console.error('HEIC decode failed, returning original file:', error);
    return file;
  }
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
async function prepareCanvas(file: File, options: ProcessImageOptions): Promise<HTMLCanvasElement> {
  const imageBitmap = await loadImageBitmap(file);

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
    applySignatureCleanup(imageData, options.cleanupThreshold);
    ctx.putImageData(imageData, 0, 0);
  }

  drawNameDateStrip(ctx, canvas.width, canvas.height, options.overlay);

  return canvas;
}

/**
 * Process image: crop, resize, compress to exact KB range
 */
export async function processImage(
  file: File,
  options: ProcessImageOptions
): Promise<ProcessResult> {
  try {
    const canvas = await prepareCanvas(file, options);

    const compression = await compressToTarget(canvas, options.minKB, options.maxKB);
    const sizeKB = compression.sizeKB;
    const status = compression.sizeValid ? 'pass' : 'fail';
    const message =
      status === 'pass'
        ? `✓ Perfect! ${options.targetWidth}×${options.targetHeight}px, ${Math.round(sizeKB)}KB`
        : sizeKB > options.maxKB
          ? `✗ Too large: ${Math.round(sizeKB)}KB (max: ${options.maxKB}KB)`
          : `✗ Too small: ${Math.round(sizeKB)}KB (min: ${options.minKB}KB)`;

    return {
      blob: compression.blob,
      width: options.targetWidth,
      height: options.targetHeight,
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
  }
}

/**
 * Process image and wrap the result in a single-page PDF, compressed to the target KB range.
 */
export async function processImageToPdf(
  file: File,
  options: ProcessImageOptions
): Promise<ProcessResult> {
  try {
    const canvas = await prepareCanvas(file, options);

    const compression = await compressToPdfTarget(canvas, options.minKB, options.maxKB);
    const sizeKB = compression.sizeKB;
    const status = compression.sizeValid ? 'pass' : 'fail';
    const message =
      status === 'pass'
        ? `✓ Perfect! ${options.targetWidth}×${options.targetHeight}px, ${Math.round(sizeKB)}KB PDF`
        : sizeKB > options.maxKB
          ? `✗ Too large: ${Math.round(sizeKB)}KB (max: ${options.maxKB}KB)`
          : `✗ Too small: ${Math.round(sizeKB)}KB (min: ${options.minKB}KB)`;

    return {
      blob: compression.blob,
      width: options.targetWidth,
      height: options.targetHeight,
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
  }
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

export function applySignatureCleanup(
  imageData: ImageData,
  threshold: number = 235
): ImageData {
  const data = imageData.data;
  for (let index = 0; index < data.length; index += 4) {
    const luminance = 0.299 * data[index] + 0.587 * data[index + 1] + 0.114 * data[index + 2];
    if (luminance >= threshold) {
      data[index] = 255;
      data[index + 1] = 255;
      data[index + 2] = 255;
    } else {
      data[index] = Math.max(0, data[index] * 0.85);
      data[index + 1] = Math.max(0, data[index + 1] * 0.85);
      data[index + 2] = Math.max(0, data[index + 2] * 0.85);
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

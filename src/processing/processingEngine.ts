'use client';

/**
 * Image processing engine with EXIF correction, HEIC decode, and compression
 */

export async function canvasToJpeg(
  canvas: HTMLCanvasElement,
  quality: number = 0.8
): Promise<Blob> {
  // Use convertToBlob if available (OffscreenCanvas), otherwise toBlob
  const canvasAny = canvas as any;
  if (typeof canvasAny.convertToBlob === 'function') {
    return canvasAny.convertToBlob({ type: 'image/jpeg', quality });
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('The browser could not encode this image as JPEG.'));
        }
      },
      'image/jpeg',
      quality
    );
  });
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
}

export interface ProcessResult {
  blob: Blob;
  width: number;
  height: number;
  sizeKB: number;
  status: 'pass' | 'fail';
  message: string;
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

/**
 * Process image: crop, resize, compress to exact KB range
 */
export async function processImage(
  file: File,
  options: ProcessImageOptions
): Promise<ProcessResult> {
  try {
    // Decode HEIC if needed
    let imageFile = file;
    if (file.type === 'image/heic' || file.type === 'image/heif') {
      const decodedBlob = await decodeHeic(file);
      const arrayBuffer = await decodedBlob.arrayBuffer();
      imageFile = new File([new Uint8Array(arrayBuffer)], file.name, { type: 'image/jpeg' });
    }

    // Load image with EXIF orientation correction
    const imageBitmap = await createImageBitmapWithExif(imageFile);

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

    // Apply rotation if needed
    if (options.rotation) {
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((options.rotation * Math.PI) / 180);
      ctx.translate(-canvas.width / 2, -canvas.height / 2);
    }

    // Draw cropped region
    ctx.drawImage(
      imageBitmap,
      options.crop.x,
      options.crop.y,
      options.crop.width,
      options.crop.height,
      0,
      0,
      canvas.width,
      canvas.height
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

    // Binary search compression
    let quality = 0.9;
    let blob = await canvasToJpeg(canvas, quality);
    let sizeKB = blob.size / 1024;

    // Compress until within range
    let iterations = 0;
    while (iterations < 15) {
      if (sizeKB <= options.maxKB && sizeKB >= options.minKB) {
        break;
      }

      if (sizeKB > options.maxKB) {
        quality *= 0.95;
      } else {
        quality = Math.min(1, quality * 1.02);
      }

      blob = await canvasToJpeg(canvas, quality);
      sizeKB = blob.size / 1024;
      iterations++;
    }

    const status = sizeKB <= options.maxKB && sizeKB >= options.minKB ? 'pass' : 'fail';
    const message =
      status === 'pass'
        ? `✓ Perfect! ${options.targetWidth}×${options.targetHeight}px, ${Math.round(sizeKB)}KB`
        : sizeKB > options.maxKB
          ? `✗ Too large: ${Math.round(sizeKB)}KB (max: ${options.maxKB}KB)`
          : `✗ Too small: ${Math.round(sizeKB)}KB (min: ${options.minKB}KB)`;

    return {
      blob,
      width: options.targetWidth,
      height: options.targetHeight,
      sizeKB: Math.round(sizeKB),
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

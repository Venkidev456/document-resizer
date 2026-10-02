'use client';

import {
  applySignatureCleanup,
  compressToTarget,
  loadImageBitmap,
  type ProcessResult,
} from './processingEngine';
import type { Area } from './nameDateOverlay';

export type JoinLayout = 'stacked' | 'side-by-side';

export interface JoinLayoutOptions {
  width: number;
  height: number;
  layout: JoinLayout;
  /** Fraction of the height (stacked) or width (side-by-side) given to the photo. */
  photoShare: number;
  gap: number;
  border: boolean;
}

export const BORDER_WIDTH = 2;

/** Splits the canvas into a photo region and a signature region. */
export function computeJoinLayout(options: JoinLayoutOptions): { photo: Area; signature: Area } {
  const inset = options.border ? BORDER_WIDTH + 2 : 0;
  const innerW = Math.max(1, options.width - inset * 2);
  const innerH = Math.max(1, options.height - inset * 2);
  const share = Math.min(0.9, Math.max(0.3, options.photoShare));

  if (options.layout === 'stacked') {
    const photoH = Math.round((innerH - options.gap) * share);
    return {
      photo: { x: inset, y: inset, width: innerW, height: photoH },
      signature: { x: inset, y: inset + photoH + options.gap, width: innerW, height: innerH - photoH - options.gap },
    };
  }
  const photoW = Math.round((innerW - options.gap) * share);
  return {
    photo: { x: inset, y: inset, width: photoW, height: innerH },
    signature: { x: inset + photoW + options.gap, y: inset, width: innerW - photoW - options.gap, height: innerH },
  };
}

/** Largest centred rectangle with the source aspect ratio that fits inside the area. */
export function fitContain(sourceWidth: number, sourceHeight: number, area: Area): Area {
  const scale = Math.min(area.width / sourceWidth, area.height / sourceHeight);
  const width = Math.round(sourceWidth * scale);
  const height = Math.round(sourceHeight * scale);
  return {
    x: area.x + Math.round((area.width - width) / 2),
    y: area.y + Math.round((area.height - height) / 2),
    width,
    height,
  };
}

/** Area the photo covers, cropped from the centre so it fills the region without distortion. */
export function coverCrop(sourceWidth: number, sourceHeight: number, area: Area): Area {
  const targetRatio = area.width / area.height;
  const sourceRatio = sourceWidth / sourceHeight;
  if (sourceRatio > targetRatio) {
    const width = Math.round(sourceHeight * targetRatio);
    return { x: Math.round((sourceWidth - width) / 2), y: 0, width, height: sourceHeight };
  }
  const height = Math.round(sourceWidth / targetRatio);
  return { x: 0, y: Math.round((sourceHeight - height) / 3), width: sourceWidth, height };
}

export interface JoinOptions extends JoinLayoutOptions {
  maxKB: number;
  cleanupSignature: boolean;
}

export async function joinPhotoAndSignature(photoFile: File, signatureFile: File, options: JoinOptions): Promise<ProcessResult> {
  try {
    const [photo, signature] = await Promise.all([loadImageBitmap(photoFile), loadImageBitmap(signatureFile)]);
    const canvas = document.createElement('canvas');
    canvas.width = options.width;
    canvas.height = options.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser could not create an image canvas.');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const regions = computeJoinLayout(options);

    const crop = coverCrop(photo.width, photo.height, regions.photo);
    ctx.drawImage(photo, crop.x, crop.y, crop.width, crop.height, regions.photo.x, regions.photo.y, regions.photo.width, regions.photo.height);

    const sig = fitContain(signature.width, signature.height, regions.signature);
    ctx.drawImage(signature, sig.x, sig.y, sig.width, sig.height);
    photo.close();
    signature.close();

    if (options.cleanupSignature) {
      const r = regions.signature;
      const data = ctx.getImageData(r.x, r.y, r.width, r.height);
      applySignatureCleanup(data, 235);
      ctx.putImageData(data, r.x, r.y);
    }

    if (options.border) {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = BORDER_WIDTH;
      ctx.strokeRect(BORDER_WIDTH / 2, BORDER_WIDTH / 2, canvas.width - BORDER_WIDTH, canvas.height - BORDER_WIDTH);
    }

    const compression = await compressToTarget(canvas, 0, options.maxKB);
    const sizeKB = Number(compression.sizeKB.toFixed(2));
    return {
      blob: compression.blob,
      width: options.width,
      height: options.height,
      sizeKB,
      status: compression.sizeValid ? 'pass' : 'fail',
      message: compression.sizeValid
        ? `✓ ${options.width}×${options.height}px, ${Math.round(sizeKB)}KB`
        : `✗ Too large: ${Math.round(sizeKB)}KB (max: ${options.maxKB}KB). Try fewer pixels or a larger limit.`,
    };
  } catch (error) {
    return {
      blob: new Blob(),
      width: 0,
      height: 0,
      sizeKB: 0,
      status: 'fail',
      message: `Error: ${error instanceof Error ? error.message : 'The images could not be combined.'}`,
      error,
    };
  }
}

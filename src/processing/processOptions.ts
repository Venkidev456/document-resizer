import type { DocumentSpec } from '../data/exams';
import type { ProcessImageOptions } from './processingEngine';

interface ImageAdjustments {
  brightness: number;
  contrast: number;
}

export function createProcessImageOptions(
  spec: DocumentSpec,
  sourceSize: { width: number; height: number },
  adjustments: ImageAdjustments
): ProcessImageOptions {
  return {
    crop: {
      x: 0,
      y: 0,
      width: sourceSize.width,
      height: sourceSize.height,
    },
    targetWidth: spec.w,
    targetHeight: spec.h,
    minKB: spec.minKB,
    maxKB: spec.maxKB,
    rotation: 0,
    brightness: adjustments.brightness,
    contrast: adjustments.contrast,
  };
}
import { describe, expect, it } from 'vitest';
import {
  applySignatureCleanup,
  compressToTarget,
  computeAutoCleanupThreshold,
  getSizeState,
  isHeicFile,
  validateImageFile,
} from './processingEngine.ts';

function fakeCanvas(sizeForQuality: (quality: number) => number): HTMLCanvasElement {
  return {
    toBlob(callback: BlobCallback, type?: string, quality?: number) {
      callback(new Blob([new Uint8Array(sizeForQuality(quality ?? 0.8))], { type }));
    },
  } as unknown as HTMLCanvasElement;
}

describe('TypeScript processing engine', () => {
  it('finds a JPEG inside an achievable target range', async () => {
    const canvas = fakeCanvas((quality) => Math.round(8 * 1024 + quality * 8 * 1024));
    const result = await compressToTarget(canvas, 10, 20);

    expect(result.sizeValid).toBe(true);
    expect(result.sizeKB).toBeGreaterThanOrEqual(10);
    expect(result.sizeKB).toBeLessThanOrEqual(20);
  });

  it('keeps the highest available quality under a maximum-only target', async () => {
    const canvas = fakeCanvas((quality) => Math.round(quality * 40 * 1024));
    const result = await compressToTarget(canvas, 0, 20);

    expect(result.sizeValid).toBe(true);
    expect(result.sizeKB).toBeGreaterThan(19);
    expect(result.sizeKB).toBeLessThanOrEqual(20);
  });

  it('reports an impossible minimum instead of claiming success', async () => {
    const canvas = fakeCanvas(() => 2 * 1024);
    const result = await compressToTarget(canvas, 10, 20);

    expect(result.sizeValid).toBe(false);
    expect(result.sizeKB).toBe(2);
  });

  it('cleans light paper shadows while preserving dark ink', () => {
    const imageData = {
      data: Uint8ClampedArray.from([240, 240, 240, 255, 100, 100, 100, 255]),
    } as ImageData;

    applySignatureCleanup(imageData, 235);

    expect(Array.from(imageData.data)).toEqual([255, 255, 255, 255, 85, 85, 85, 255]);
  });

  it('fades anti-aliased strokes instead of cutting them off', () => {
    const imageData = {
      data: Uint8ClampedArray.from([210, 210, 210, 255, 150, 150, 150, 255]),
    } as ImageData;

    applySignatureCleanup(imageData, 235);

    const [soft, ink] = [imageData.data[0], imageData.data[4]];
    expect(soft).toBeGreaterThan(150);
    expect(soft).toBeLessThan(255);
    expect(ink).toBe(128);
  });

  it('picks an auto cleanup threshold between ink and shadowed paper', () => {
    const pixels: number[] = [];
    for (let i = 0; i < 90; i++) pixels.push(225, 225, 225, 255);
    for (let i = 0; i < 10; i++) pixels.push(40, 40, 40, 255);
    const threshold = computeAutoCleanupThreshold({ data: Uint8ClampedArray.from(pixels) } as ImageData);
    expect(threshold).toBeGreaterThanOrEqual(180);
    expect(threshold).toBeLessThanOrEqual(225);
  });

  it('validates uploads and classifies target boundaries', () => {
    expect(validateImageFile(new File(['photo'], 'photo.jpg', { type: 'image/jpeg' }))).toBe('');
    expect(validateImageFile(new File(['text'], 'notes.txt', { type: 'text/plain' }))).toContain('image');
    expect(getSizeState(10.2, 10, 20)).toBe('warn');
    expect(getSizeState(15, 10, 20)).toBe('good');
    expect(getSizeState(21, 10, 20)).toBe('bad');
  });

  it('accepts images the browser reports without a MIME type and rejects empty files', () => {
    expect(validateImageFile(new File(['photo'], 'IMG_0001.HEIC', { type: '' }))).toBe('');
    expect(validateImageFile(new File(['photo'], 'scan.jpeg', { type: '' }))).toBe('');
    expect(validateImageFile(new File(['data'], 'notes', { type: '' }))).toContain('image');
    expect(validateImageFile(new File([], 'photo.jpg', { type: 'image/jpeg' }))).toContain('empty');
  });

  it('detects HEIC by MIME type or, when the type is missing, by extension', () => {
    expect(isHeicFile({ type: 'image/heic', name: 'a.jpg' })).toBe(true);
    expect(isHeicFile({ type: 'image/HEIF', name: 'a' })).toBe(true);
    expect(isHeicFile({ type: '', name: 'IMG_1234.heic' })).toBe(true);
    expect(isHeicFile({ type: 'image/jpeg', name: 'IMG_1234.heic' })).toBe(false);
    expect(isHeicFile({ type: '', name: 'photo.jpg' })).toBe(false);
  });
});
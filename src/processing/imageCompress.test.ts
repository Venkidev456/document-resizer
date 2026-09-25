import { describe, expect, it } from 'vitest';
import {
  fitWithin,
  nextDownscale,
  outputFileName,
  resolveOutputMime,
  searchQualityForSize,
} from './imageCompress';

const sizedEncoder = (bytesForQuality: (q: number) => number) => {
  const calls: number[] = [];
  const encode = async (quality: number) => {
    calls.push(quality);
    return new Blob([new Uint8Array(Math.round(bytesForQuality(quality)))]);
  };
  return { encode, calls };
};

describe('imageCompress helpers', () => {
  it('resolves output format', () => {
    expect(resolveOutputMime('png', 'original')).toBe('image/png');
    expect(resolveOutputMime('webp', 'original')).toBe('image/webp');
    expect(resolveOutputMime('heic', 'original')).toBe('image/jpeg');
    expect(resolveOutputMime('png', 'jpeg')).toBe('image/jpeg');
    expect(resolveOutputMime('jpeg', 'webp')).toBe('image/webp');
    expect(resolveOutputMime('jpeg', 'png')).toBe('image/png');
  });

  it('builds safe output names', () => {
    expect(outputFileName('IMG_0001.HEIC', 'image/jpeg')).toBe('IMG_0001-compressed.jpg');
    expect(outputFileName('scan.final.png', 'image/webp')).toBe('scan.final-compressed.webp');
    expect(outputFileName('C:\\x\\.png', 'image/png')).toBe('image-compressed.png');
  });

  it('caps the longest side only when needed', () => {
    expect(fitWithin(4000, 3000, 2000)).toEqual({ width: 2000, height: 1500 });
    expect(fitWithin(3000, 4000, 1000)).toEqual({ width: 750, height: 1000 });
    expect(fitWithin(800, 600, 2000)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(800, 600, null)).toEqual({ width: 800, height: 600 });
  });

  it('returns max quality immediately when it already fits', async () => {
    const { encode, calls } = sizedEncoder(() => 10_000);
    const result = await searchQualityForSize(encode, 50_000);
    expect(result.fits).toBe(true);
    expect(calls).toHaveLength(1);
  });

  it('finds the highest quality under the limit', async () => {
    const { encode } = sizedEncoder((q) => q * 100_000);
    const result = await searchQualityForSize(encode, 50_000);
    expect(result.fits).toBe(true);
    expect(result.blob.size).toBeLessThanOrEqual(50_000);
    expect(result.blob.size).toBeGreaterThan(45_000);
  });

  it('reports when even the lowest quality is too large', async () => {
    const { encode } = sizedEncoder(() => 80_000);
    const result = await searchQualityForSize(encode, 50_000);
    expect(result.fits).toBe(false);
  });

  it('shrinks proportionally to the byte overshoot, within bounds', () => {
    expect(nextDownscale(1000, 800, 400_000, 100_000)).toEqual({ width: 475, height: 380 });
    expect(nextDownscale(1000, 800, 110_000, 100_000)).toEqual({ width: 850, height: 680 });
    expect(nextDownscale(1000, 800, 10_000_000, 100_000)).toEqual({ width: 350, height: 280 });
  });
});

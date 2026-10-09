import { describe, expect, it } from 'vitest';
import { isSignatureTooSmall, measureInkFill } from './signatureFill';

function whiteImage(width: number, height: number): Uint8ClampedArray {
  return new Uint8ClampedArray(width * height * 4).fill(255);
}

function drawInk(data: Uint8ClampedArray, width: number, x0: number, y0: number, x1: number, y1: number) {
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = 20;
    }
  }
}

describe('measureInkFill', () => {
  it('returns null on a blank page', () => {
    expect(measureInkFill(whiteImage(100, 50), 100, 50)).toBeNull();
  });

  it('measures the span of a signature that fills most of the box', () => {
    const data = whiteImage(100, 50);
    drawInk(data, 100, 5, 10, 95, 40);
    const fill = measureInkFill(data, 100, 50)!;
    expect(fill.width).toBeCloseTo(0.9, 2);
    expect(fill.height).toBeCloseTo(0.6, 2);
    expect(isSignatureTooSmall(fill)).toBe(false);
  });

  it('flags a small signature in a large white box', () => {
    const data = whiteImage(300, 100);
    drawInk(data, 300, 120, 40, 180, 60);
    const fill = measureInkFill(data, 300, 100)!;
    expect(fill.width).toBeCloseTo(0.2, 2);
    expect(isSignatureTooSmall(fill)).toBe(true);
  });

  it('ignores a single stray speck far from the signature', () => {
    const data = whiteImage(200, 100);
    drawInk(data, 200, 60, 30, 140, 70);
    drawInk(data, 200, 1, 1, 2, 2);
    expect(measureInkFill(data, 200, 100)!.width).toBeCloseTo(0.4, 2);
  });
});

import { describe, expect, it } from 'vitest';
import { clampZoom } from './ZoomableImage';
import { pickPreviewScale } from './PdfFullPreview';

describe('preview helpers', () => {
  it('clamps zoom', () => {
    expect(clampZoom(0)).toBe(1);
    expect(clampZoom(9)).toBe(4);
    expect(clampZoom(1.5)).toBe(1.5);
  });
  it('caps the PDF preview scale', () => {
    expect(pickPreviewScale(360, 3)).toBeGreaterThanOrEqual(1);
    expect(pickPreviewScale(3000, 3)).toBe(3);
  });
});

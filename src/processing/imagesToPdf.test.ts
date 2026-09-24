import { describe, expect, it } from 'vitest';
import { computePageLayout } from './imagesToPdf';
import { detectImageKind } from '@/lib/fileValidation';

describe('computePageLayout', () => {
  it('uses portrait A4 for a portrait image in auto mode and keeps the aspect ratio', () => {
    const layout = computePageLayout(1000, 2000, { pageSize: 'a4', orientation: 'auto', margin: 'none' });
    expect(layout.pageWidth).toBeCloseTo(595.28);
    expect(layout.pageHeight).toBeCloseTo(841.89);
    expect(layout.drawWidth / layout.drawHeight).toBeCloseTo(0.5);
    expect(layout.drawHeight).toBeCloseTo(841.89);
  });

  it('switches to landscape A4 for a wide image in auto mode', () => {
    const layout = computePageLayout(3000, 1000, { pageSize: 'a4', orientation: 'auto', margin: 'none' });
    expect(layout.pageWidth).toBeCloseTo(841.89);
    expect(layout.pageHeight).toBeCloseTo(595.28);
  });

  it('respects a forced orientation', () => {
    const layout = computePageLayout(3000, 1000, { pageSize: 'letter', orientation: 'portrait', margin: 'none' });
    expect(layout.pageWidth).toBe(612);
    expect(layout.pageHeight).toBe(792);
  });

  it('centres the image inside the margins without exceeding them', () => {
    const layout = computePageLayout(800, 800, { pageSize: 'a4', orientation: 'portrait', margin: 'large' });
    expect(layout.drawX).toBeGreaterThanOrEqual(36 - 1e-6);
    expect(layout.drawY).toBeGreaterThanOrEqual(36 - 1e-6);
    expect(layout.drawX + layout.drawWidth).toBeLessThanOrEqual(layout.pageWidth - 36 + 1e-6);
    expect(layout.drawY + layout.drawHeight).toBeLessThanOrEqual(layout.pageHeight - 36 + 1e-6);
    expect(layout.drawX * 2 + layout.drawWidth).toBeCloseTo(layout.pageWidth);
  });

  it('sizes the page to the image plus margins for "same as image"', () => {
    const layout = computePageLayout(400, 300, { pageSize: 'image', orientation: 'auto', margin: 'small' });
    expect(layout).toMatchObject({ pageWidth: 436, pageHeight: 336, drawX: 18, drawY: 18, drawWidth: 400, drawHeight: 300 });
  });
});

describe('detectImageKind', () => {
  const bytes = (...values: number[]) => new Uint8Array(values);
  const ascii = (text: string) => Array.from(text, (c) => c.charCodeAt(0));

  it('detects JPEG, PNG, WebP and HEIC signatures', () => {
    expect(detectImageKind(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('jpeg');
    expect(detectImageKind(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe('png');
    expect(detectImageKind(bytes(...ascii('RIFF'), 0, 0, 0, 0, ...ascii('WEBP')))).toBe('webp');
    expect(detectImageKind(bytes(0, 0, 0, 0x18, ...ascii('ftypheic')))).toBe('heic');
  });

  it('rejects non-image content regardless of file name', () => {
    expect(detectImageKind(bytes(...ascii('%PDF-1.7 hello')))).toBeNull();
    expect(detectImageKind(bytes(...ascii('just some text')))).toBeNull();
    expect(detectImageKind(bytes(0x47, 0x49, 0x46, 0x38))).toBeNull();
    expect(detectImageKind(bytes())).toBeNull();
  });
});

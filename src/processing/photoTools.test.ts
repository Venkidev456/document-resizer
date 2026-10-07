import { describe, expect, it } from 'vitest';
import {
  brightnessVerdict,
  computeSheetLayout,
  fromMm,
  getFaceGuides,
  isLowResolution,
  meanLuminance,
  mmToPx,
  SHEETS,
  toMm,
} from './passportPhoto';
import { computeJoinLayout, coverCrop, fitContain } from './photoSignatureJoin';

describe('passport photo maths', () => {
  it('converts millimetres to pixels at 300 DPI', () => {
    expect(mmToPx(35)).toBe(413);
    expect(mmToPx(45)).toBe(531);
    expect(mmToPx(50.8)).toBe(600);
  });

  it('fits 35×45 mm photos on an A4 sheet without overlap or overflow', () => {
    const w = mmToPx(35);
    const h = mmToPx(45);
    const layout = computeSheetLayout(SHEETS.a4.widthPx, SHEETS.a4.heightPx, w, h);
    expect(layout.cols).toBe(5);
    expect(layout.rows).toBe(6);
    expect(layout.positions).toHaveLength(30);
    for (const p of layout.positions) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.x + w).toBeLessThanOrEqual(SHEETS.a4.widthPx);
      expect(p.y + h).toBeLessThanOrEqual(SHEETS.a4.heightPx);
    }
    const [a, b] = layout.positions;
    expect(b.x - a.x).toBeGreaterThanOrEqual(w);
  });

  it('limits the number of copies and fits a 4×6 sheet', () => {
    const layout = computeSheetLayout(SHEETS['4x6'].widthPx, SHEETS['4x6'].heightPx, mmToPx(35), mmToPx(45), { maxCopies: 4 });
    expect(layout.cols * layout.rows).toBeGreaterThanOrEqual(4);
    expect(layout.positions).toHaveLength(4);
  });

  it('matches the copy counts published on the passport page', () => {
    const count = (sheet: keyof typeof SHEETS, w: number, h: number) =>
      computeSheetLayout(SHEETS[sheet].widthPx, SHEETS[sheet].heightPx, mmToPx(w), mmToPx(h)).positions.length;
    expect([count('a4', 35, 45), count('4x6', 35, 45)]).toEqual([30, 6]);
    expect([count('a4', 50.8, 50.8), count('4x6', 50.8, 50.8)]).toEqual([15, 2]);
    expect([count('a4', 25, 35), count('4x6', 25, 35)]).toEqual([49, 9]);
  });
});

describe('photo and signature join layout', () => {
  it('stacks the photo above the signature within the canvas', () => {
    const { photo, signature } = computeJoinLayout({ width: 350, height: 450, layout: 'stacked', photoShare: 0.75, gap: 10, border: false });
    expect(photo).toEqual({ x: 0, y: 0, width: 350, height: 330 });
    expect(signature).toEqual({ x: 0, y: 340, width: 350, height: 110 });
  });

  it('places regions side by side and leaves room for a border', () => {
    const { photo, signature } = computeJoinLayout({ width: 600, height: 300, layout: 'side-by-side', photoShare: 0.5, gap: 12, border: true });
    expect(photo.x).toBeGreaterThan(0);
    expect(signature.x).toBeGreaterThan(photo.x + photo.width);
    expect(signature.x + signature.width).toBeLessThanOrEqual(600 - photo.x);
  });

  it('fits a wide signature inside its area without distortion', () => {
    const fitted = fitContain(1000, 400, { x: 0, y: 340, width: 350, height: 110 });
    expect(fitted.width / fitted.height).toBeCloseTo(2.5, 1);
    expect(fitted.height).toBeLessThanOrEqual(110);
    expect(fitted.width).toBeLessThanOrEqual(350);
  });

  it('crops a landscape photo to the region aspect ratio', () => {
    const crop = coverCrop(4000, 3000, { x: 0, y: 0, width: 350, height: 330 });
    expect(crop.width / crop.height).toBeCloseTo(350 / 330, 2);
    expect(crop.x).toBeGreaterThan(0);
  });
});

describe('passport photo helpers', () => {
  it('converts custom sizes between mm, cm and inches', () => {
    expect(toMm(3.5, 'cm')).toBe(35);
    expect(toMm(2, 'in')).toBeCloseTo(50.8);
    expect(fromMm(50.8, 'in')).toBe(2);
    expect(fromMm(45, 'cm')).toBe(4.5);
    expect(fromMm(35, 'mm')).toBe(35);
  });

  it('places crown, eye and chin guides top to bottom inside the frame', () => {
    for (const [w, h] of [[413, 531], [600, 600]]) {
      const g = getFaceGuides(w, h);
      expect(g.crownY).toBeGreaterThan(0);
      expect(g.crownY).toBeLessThan(g.eyeY);
      expect(g.eyeY).toBeLessThan(g.chinY);
      expect(g.chinY).toBeLessThan(h);
      expect(g.oval.cx).toBe(w / 2);
      expect(g.oval.cx - g.oval.rx).toBeGreaterThan(0);
      expect(g.oval.cy - g.oval.ry).toBeCloseTo(g.crownY);
    }
  });

  it('measures brightness from RGBA pixels', () => {
    expect(meanLuminance([0, 0, 0, 255, 0, 0, 0, 255])).toBe(0);
    expect(meanLuminance([255, 255, 255, 255])).toBeCloseTo(255);
    expect(meanLuminance([])).toBe(0);
    expect(brightnessVerdict(40)).toBe('dark');
    expect(brightnessVerdict(160)).toBe('ok');
    expect(brightnessVerdict(250)).toBe('bright');
  });

  it('flags crops that must be enlarged a lot', () => {
    expect(isLowResolution(200, 413)).toBe(true);
    expect(isLowResolution(413, 413)).toBe(false);
    expect(isLowResolution(0, 413)).toBe(false);
  });
});

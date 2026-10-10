import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { DEFAULT_STYLE, cleanText, clampStyle, planPlacements, watermarkPdf } from './watermark';

// 1×1 transparent PNG.
const PNG = Uint8Array.from(
  Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')
);

describe('planPlacements', () => {
  it('centres a single watermark', () => {
    expect(planPlacements(600, 800, 300, 60, 'center', 30)).toEqual([{ cx: 300, cy: 400 }]);
  });

  it('keeps the corner mark inside the page', () => {
    const [place] = planPlacements(600, 800, 200, 50, 'bottom-right', 0);
    expect(place.cx + 100).toBeLessThanOrEqual(600);
    expect(place.cy + 25).toBeLessThanOrEqual(800);
    expect(place.cx).toBeGreaterThan(300);
  });

  it('repeats across the page and stays under the tile cap', () => {
    const places = planPlacements(600, 800, 150, 30, 'tile', 30);
    expect(places.length).toBeGreaterThan(4);
    expect(planPlacements(5000, 5000, 20, 5, 'tile', 30).length).toBeLessThanOrEqual(400);
    expect(places.some((p) => Math.abs(p.cx - 300) < 1 && Math.abs(p.cy - 400) < 1)).toBe(true);
  });
});

describe('style helpers', () => {
  it('limits text to three lines and 80 characters', () => {
    expect(cleanText('a\n\nb\nc\nd')).toBe('a\nb\nc');
    expect(cleanText('x'.repeat(200))).toHaveLength(80);
  });

  it('clamps opacity, angle and size', () => {
    expect(clampStyle({ ...DEFAULT_STYLE, opacity: 5, angle: 999, size: 0 })).toMatchObject({ opacity: 1, angle: 180, size: 0.05 });
  });
});

describe('watermarkPdf', () => {
  async function makePdf(rotation = 0) {
    const doc = await PDFDocument.create();
    const page = doc.addPage([400, 600]);
    page.setRotation({ type: 'degrees', angle: rotation } as never);
    doc.addPage([300, 300]);
    return new Uint8Array(await doc.save());
  }

  it('keeps every page and adds the image to each one', async () => {
    const out = await watermarkPdf(await makePdf(), 'test.pdf', PNG, 0.2, DEFAULT_STYLE);
    const result = await PDFDocument.load(out);
    expect(result.getPageCount()).toBe(2);
    const text = Buffer.from(out).toString('latin1');
    expect(text).toContain('/XObject');
  });

  it('handles rotated pages', async () => {
    const out = await watermarkPdf(await makePdf(90), 'test.pdf', PNG, 0.2, { ...DEFAULT_STYLE, layout: 'center' });
    expect((await PDFDocument.load(out)).getPageCount()).toBe(2);
  });

  it('reports progress per page', async () => {
    const steps: number[] = [];
    await watermarkPdf(await makePdf(), 'test.pdf', PNG, 0.2, DEFAULT_STYLE, (done) => steps.push(done));
    expect(steps).toEqual([1, 2]);
  });
});

describe('position and spacing', () => {
  it('places a single mark at each edge inside the page', () => {
    const [tl] = planPlacements(600, 800, 200, 50, 'position', 0, 'top-left');
    expect(tl.cx - 100).toBeGreaterThanOrEqual(0);
    expect(tl.cx).toBeLessThan(300);
    expect(tl.cy).toBeLessThan(400);
    expect(planPlacements(600, 800, 200, 50, 'position', 0, 'center')).toEqual([{ cx: 300, cy: 400 }]);
  });

  it('tight spacing gives more repeats than wide', () => {
    const tight = planPlacements(600, 800, 150, 30, 'tile', 30, 'center', 0.5).length;
    const wide = planPlacements(600, 800, 150, 30, 'tile', 30, 'center', 3).length;
    expect(tight).toBeGreaterThan(wide);
  });
});

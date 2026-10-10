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

  it('places edge and corner marks on the requested side', () => {
    const tl = planPlacements(600, 800, 200, 50, 'top-left', 0)[0];
    const bc = planPlacements(600, 800, 200, 50, 'bottom-center', 0)[0];
    expect(tl.cx).toBeLessThan(300);
    expect(tl.cy).toBeLessThan(400);
    expect(bc.cx).toBe(300);
    expect(bc.cy).toBeGreaterThan(400);
  });

  it('wider spacing gives fewer repeats', () => {
    const tight = planPlacements(600, 800, 150, 30, 'tile', 30, 0.5).length;
    const wide = planPlacements(600, 800, 150, 30, 'tile', 30, 3).length;
    expect(wide).toBeLessThan(tight);
  });

  it('puts a custom mark at the dragged spot and keeps it on the page', () => {
    expect(planPlacements(600, 800, 100, 20, 'custom', 0, 1, { x: 0.25, y: 0.75 })).toEqual([{ cx: 150, cy: 600 }]);
    const [edge] = planPlacements(600, 800, 100, 20, 'custom', 0, 1, { x: 0, y: 1 });
    expect(edge).toEqual({ cx: 50, cy: 790 });
  });

  it('never cuts a repeated mark at the page edge', () => {
    const w = 150;
    const h = 30;
    for (const angle of [0, 30, 90]) {
      const a = (angle * Math.PI) / 180;
      const bw = w * Math.abs(Math.cos(a)) + h * Math.abs(Math.sin(a));
      const bh = w * Math.abs(Math.sin(a)) + h * Math.abs(Math.cos(a));
      for (const p of planPlacements(600, 800, w, h, 'tile', angle)) {
        expect(p.cx - bw / 2).toBeGreaterThanOrEqual(-0.001);
        expect(p.cx + bw / 2).toBeLessThanOrEqual(600.001);
        expect(p.cy - bh / 2).toBeGreaterThanOrEqual(-0.001);
        expect(p.cy + bh / 2).toBeLessThanOrEqual(800.001);
      }
    }
    expect(planPlacements(600, 800, 900, 200, 'tile', 0)).toHaveLength(1);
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
  it('can stamp only the first page', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([400, 600]);
    doc.addPage([400, 600]);
    const steps: number[] = [];
    await watermarkPdf(new Uint8Array(await doc.save()), 't.pdf', PNG, 0.2, { ...DEFAULT_STYLE, pages: 'first' }, (d) => steps.push(d));
    expect(steps).toEqual([1]);
  });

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

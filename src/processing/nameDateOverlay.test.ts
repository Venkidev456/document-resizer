import { describe, expect, it } from 'vitest';
import {
  drawNameDateStrip,
  formatOverlayDate,
  getOverlayLines,
  getPhotoArea,
  type NameDateOverlay,
} from './nameDateOverlay';

function fakeContext(charWidth = 10) {
  const calls: { text: string; font: string; x: number; y: number }[] = [];
  const rects: number[][] = [];
  const context = {
    fillStyle: '',
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    fillRect: (...args: number[]) => rects.push(args),
    fillText(text: string, x: number, y: number) {
      calls.push({ text, font: this.font, x, y });
    },
    measureText(text: string) {
      const size = Number(/(\d+)px/.exec(this.font)?.[1] ?? 10);
      return { width: text.length * size * (charWidth / 10) } as TextMetrics;
    },
  };
  return { context: context as any, calls, rects };
}

const both: NameDateOverlay = { name: 'Asha Rao', date: '2026-09-24', placement: 'below' };

describe('name/date overlay', () => {
  it('formats date inputs as DD/MM/YYYY', () => {
    expect(formatOverlayDate('2026-09-24')).toBe('24/09/2026');
    expect(formatOverlayDate(' 24/09/2026 ')).toBe('24/09/2026');
  });

  it('builds uppercase name and DOP lines, skipping empty values', () => {
    expect(getOverlayLines(both)).toEqual(['ASHA RAO', 'DOP: 24/09/2026']);
    expect(getOverlayLines({ ...both, name: '  ' })).toEqual(['DOP: 24/09/2026']);
    expect(getOverlayLines({ ...both, name: '', date: '' })).toEqual([]);
    expect(getOverlayLines(null)).toEqual([]);
  });

  it('shrinks the photo area only for the "below" placement', () => {
    expect(getPhotoArea(200, 230, both)).toEqual({ x: 0, y: 0, width: 200, height: 184 });
    expect(getPhotoArea(200, 230, { ...both, placement: 'overlay' })).toEqual({ x: 0, y: 0, width: 200, height: 230 });
    expect(getPhotoArea(200, 230, { ...both, name: '', date: '' })).toEqual({ x: 0, y: 0, width: 200, height: 230 });
  });

  it('draws a white strip at the bottom with centred lines', () => {
    const { context, calls, rects } = fakeContext();
    drawNameDateStrip(context, 200, 230, both);
    expect(rects).toEqual([[0, 184, 200, 46]]);
    expect(calls.map((c) => c.text)).toEqual(['ASHA RAO', 'DOP: 24/09/2026']);
    expect(calls.every((c) => c.x === 100 && c.y > 184 && c.y < 230)).toBe(true);
  });

  it('reduces the font until long names fit the width', () => {
    const { context, calls } = fakeContext();
    drawNameDateStrip(context, 200, 400, { ...both, name: 'Venkata Subramanian' });
    const size = Number(/(\d+)px/.exec(calls[0].font)?.[1]);
    expect(size).toBeLessThan(28);
    expect(calls[0].text.length * size).toBeLessThanOrEqual(200 * 0.94);
  });

  it('draws nothing without text', () => {
    const { context, calls, rects } = fakeContext();
    drawNameDateStrip(context, 200, 230, { ...both, name: '', date: '' });
    expect(calls).toHaveLength(0);
    expect(rects).toHaveLength(0);
  });
});

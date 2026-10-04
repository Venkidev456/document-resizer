import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { planSplit, splitPartName, splitPdf } from './pdfSplit';

describe('planSplit', () => {
  it('builds page groups for each mode', () => {
    expect(planSplit({ kind: 'extract', selection: '2, 4-5' }, 6)).toEqual([[2, 4, 5]]);
    expect(planSplit({ kind: 'each' }, 3)).toEqual([[1], [2], [3]]);
    expect(planSplit({ kind: 'every', n: 2 }, 5)).toEqual([[1, 2], [3, 4], [5]]);
    expect(planSplit({ kind: 'ranges', ranges: '1-2, 3-5' }, 5)).toEqual([[1, 2], [3, 4, 5]]);
  });

  it('reports invalid input', () => {
    expect(planSplit({ kind: 'ranges', ranges: '1-9' }, 5)).toHaveProperty('error');
    expect(planSplit({ kind: 'every', n: 0 }, 5)).toHaveProperty('error');
    expect(planSplit({ kind: 'extract', selection: '' }, 5)).toHaveProperty('error');
  });
});

describe('splitPdf', () => {
  it('names parts by their pages', () => {
    expect(splitPartName('Report.pdf', [3])).toBe('Report-page-3.pdf');
    expect(splitPartName('Report.pdf', [1, 2, 3, 5])).toBe('Report-pages-1-3_5.pdf');
  });

  it('copies the chosen pages losslessly into new PDFs', async () => {
    const doc = await PDFDocument.create();
    [100, 200, 300, 400].forEach((w) => doc.addPage([w, 500]));
    const bytes = await doc.save();

    const parts = await splitPdf(bytes, 'in.pdf', [[1, 2], [4]]);
    expect(parts.map((part) => part.name)).toEqual(['in-pages-1-2.pdf', 'in-page-4.pdf']);
    const widths = await Promise.all(
      parts.map(async (part) => (await PDFDocument.load(part.bytes)).getPages().map((page) => page.getWidth()))
    );
    expect(widths).toEqual([[100, 200], [400]]);
  });

  it('reports progress after each part', async () => {
    const doc = await PDFDocument.create();
    [1, 2, 3].forEach(() => doc.addPage([100, 100]));
    const steps: [number, number][] = [];
    await splitPdf(await doc.save(), 'in.pdf', [[1], [2], [3]], (done, total) => steps.push([done, total]));
    expect(steps).toEqual([[1, 3], [2, 3], [3, 3]]);
  });
});

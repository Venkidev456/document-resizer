import { describe, expect, it } from 'vitest';
import { PDFDocument, degrees } from 'pdf-lib';
import {
  assembleOrganize,
  assemblePageNumbers,
  displayToPageSpace,
  formatPageNumber,
  PdfInputError,
} from './pdfAssemble';

async function makePdf(sizes: Array<[number, number]>, rotations: number[] = []): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  sizes.forEach((size, index) => {
    const page = doc.addPage(size);
    if (rotations[index]) page.setRotation(degrees(rotations[index]));
  });
  return doc.save();
}

describe('assembleOrganize', () => {
  it('keeps the chosen pages in the new order and adds rotation on top of the existing one', async () => {
    const bytes = await makePdf(
      [
        [100, 200],
        [300, 400],
        [500, 600],
      ],
      [0, 90, 0]
    );
    const out = await PDFDocument.load(
      await assembleOrganize(bytes, 'a.pdf', [
        { source: 3, rotate: 0 },
        { source: 2, rotate: 270 },
        { source: 1, rotate: 90 },
      ])
    );
    expect(out.getPages().map((page) => page.getWidth())).toEqual([500, 300, 100]);
    expect(out.getPages().map((page) => page.getRotation().angle)).toEqual([0, 0, 90]);
  });

  it('rejects an empty selection and pages that do not exist', async () => {
    const bytes = await makePdf([[100, 100]]);
    await expect(assembleOrganize(bytes, 'a.pdf', [])).rejects.toBeInstanceOf(PdfInputError);
    await expect(assembleOrganize(bytes, 'a.pdf', [{ source: 2, rotate: 0 }])).rejects.toThrow('Page 2 is not in a.pdf.');
  });
});

describe('page numbers', () => {
  it('formats each style', () => {
    expect(formatPageNumber('n', 3, 9)).toBe('3');
    expect(formatPageNumber('page-n', 3, 9)).toBe('Page 3');
    expect(formatPageNumber('n-of-total', 3, 9)).toBe('3 / 9');
    expect(formatPageNumber('page-n-of-total', 3, 9)).toBe('Page 3 of 9');
  });

  it('maps displayed corners to page space for every rotation', () => {
    const box = { x: 10, y: 20, width: 100, height: 200 };
    // Displayed bottom-left corner of the page for each /Rotate value.
    expect(displayToPageSpace(box, 0, 0, 0)).toEqual({ x: 10, y: 20, rotate: 0 });
    expect(displayToPageSpace(box, 90, 0, 0)).toEqual({ x: 110, y: 20, rotate: 90 });
    expect(displayToPageSpace(box, 180, 0, 0)).toEqual({ x: 110, y: 220, rotate: 180 });
    expect(displayToPageSpace(box, 270, 0, 0)).toEqual({ x: 10, y: 220, rotate: 270 });
    expect(displayToPageSpace(box, -90, 0, 0)).toEqual({ x: 10, y: 220, rotate: 270 });
  });

  it('stamps every page and keeps page count and sizes', async () => {
    const bytes = await makePdf([
      [595, 842],
      [842, 595],
      [595, 842],
    ]);
    const stamped = await assemblePageNumbers(bytes, 'a.pdf', {
      position: 'bottom-center',
      format: 'page-n-of-total',
      startAt: 1,
      skipFirst: true,
      fontSize: 12,
    });
    const out = await PDFDocument.load(stamped);
    expect(out.getPageCount()).toBe(3);
    expect(out.getPages().map((page) => page.getWidth())).toEqual([595, 842, 595]);
    expect(stamped.byteLength).toBeGreaterThan(bytes.byteLength);
  });
});

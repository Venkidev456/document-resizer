// In-memory PDF fixtures for e2e tests (matches existing convention of generating fixtures
// in-memory rather than committing binary files, e.g. fixtureSvg() in document-resizer.spec.js).
import { PDFDocument } from 'pdf-lib';
import { createPngBuffer } from './imageFixtures.js';

/** Builds a small valid multi-page PDF entirely in memory. */
export async function createValidPdfBuffer(pageCount = 1) {
  const pdfDoc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i += 1) {
    const page = pdfDoc.addPage([300, 400]);
    page.drawText(`Test page ${i + 1}`, { x: 20, y: 350, size: 18 });
  }
  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}

/**
 * A PDF whose pages are grainy photos (like phone scans): large, and slow enough to compress or
 * render that a test can act while the job runs.
 */
export async function createScanLikePdfBuffer(pageCount = 4, { width = 900, height = 1200 } = {}) {
  const pdfDoc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i += 1) {
    const png = await pdfDoc.embedPng(createPngBuffer(width, height, [40 + i * 10, 90, 160], { noise: 60 }));
    const page = pdfDoc.addPage([595, 842]);
    page.drawImage(png, { x: 0, y: 0, width: 595, height: 842 });
  }
  return Buffer.from(await pdfDoc.save());
}

/** Truncates a valid PDF's bytes so pdf.js fails to parse it. */
export async function createCorruptedPdfBuffer() {
  const valid = await createValidPdfBuffer(1);
  return valid.subarray(0, Math.floor(valid.length / 3));
}

/** Plain text content renamed with a .pdf extension — fails the magic-byte check. */
export function createWrongMagicBytesBuffer() {
  return Buffer.from('This is not a real PDF file, just text pretending to be one.');
}

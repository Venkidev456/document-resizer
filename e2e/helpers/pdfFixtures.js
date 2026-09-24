// In-memory PDF fixtures for e2e tests (matches existing convention of generating fixtures
// in-memory rather than committing binary files, e.g. fixtureSvg() in document-resizer.spec.js).
import { PDFDocument } from 'pdf-lib';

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

/** Truncates a valid PDF's bytes so pdf.js fails to parse it. */
export async function createCorruptedPdfBuffer() {
  const valid = await createValidPdfBuffer(1);
  return valid.subarray(0, Math.floor(valid.length / 3));
}

/** Plain text content renamed with a .pdf extension — fails the magic-byte check. */
export function createWrongMagicBytesBuffer() {
  return Buffer.from('This is not a real PDF file, just text pretending to be one.');
}

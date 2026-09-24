import { describe, expect, it, vi } from 'vitest';
import { validatePdfFile } from './pdfCompressor';

function makePdfFile(bytes: number[], name = 'sample.pdf'): File {
  return new File([new Uint8Array(bytes)], name, { type: 'application/pdf' });
}

const PDF_HEADER = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]; // "%PDF-1.4"

describe('validatePdfFile', () => {
  it('rejects a missing file', async () => {
    expect(await validatePdfFile(null)).toMatch(/choose a pdf/i);
  });

  it('rejects a non-.pdf extension', async () => {
    const file = makePdfFile(PDF_HEADER, 'sample.txt');
    expect(await validatePdfFile(file)).toMatch(/please choose a pdf file/i);
  });

  it('rejects an empty file', async () => {
    const file = makePdfFile([], 'empty.pdf');
    expect(await validatePdfFile(file)).toMatch(/empty/i);
  });

  it('rejects a file whose magic bytes are not %PDF', async () => {
    const file = makePdfFile([0xff, 0xd8, 0xff, 0xe0], 'fake.pdf');
    expect(await validatePdfFile(file)).toMatch(/does not look like a valid pdf/i);
  });

  it('accepts a file with a valid .pdf extension and %PDF signature', async () => {
    const file = makePdfFile(PDF_HEADER);
    expect(await validatePdfFile(file)).toBe('');
  });

  it('rejects a file larger than the size limit', async () => {
    const bigFile = makePdfFile(PDF_HEADER);
    Object.defineProperty(bigFile, 'size', { value: 51 * 1024 * 1024 });
    expect(await validatePdfFile(bigFile)).toMatch(/larger than 50 MB/i);
  });
});

describe('encrypted PDF handling', () => {
  it('surfaces a friendly message when pdf.js reports a password-protected PDF', async () => {
    vi.resetModules();
    class FakePasswordException extends Error {}
    vi.doMock('pdfjs-dist', () => ({
      GlobalWorkerOptions: { workerSrc: '' },
      PasswordException: FakePasswordException,
      getDocument: () => ({
        promise: Promise.reject(new FakePasswordException('needs password')),
      }),
    }));

    const { getPdfPageCount, PdfPasswordProtectedError } = await import('./pdfCompressor');
    const file = makePdfFile(PDF_HEADER, 'encrypted.pdf');

    await expect(getPdfPageCount(file)).rejects.toBeInstanceOf(PdfPasswordProtectedError);
    vi.doUnmock('pdfjs-dist');
  });
});

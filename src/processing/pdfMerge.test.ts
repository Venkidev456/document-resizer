import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { MergeInputError, mergeFiles, readMergeFile, validateMergeQueue, type MergeItem } from './pdfMerge';

async function makePdf(pageSizes: [number, number][], { encrypted = false } = {}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  pageSizes.forEach((size) => doc.addPage(size));
  const bytes = await doc.save({ useObjectStreams: false });
  if (!encrypted) return bytes;
  // pdf-lib treats any trailer /Encrypt entry as an encrypted document.
  const text = new TextDecoder('latin1').decode(bytes).replace('trailer\n<<', 'trailer\n<<\n/Encrypt 1 0 R');
  return Uint8Array.from(text, (c) => c.charCodeAt(0));
}

const asFile = (bytes: Uint8Array, name: string) => new File([bytes as BlobPart], name, { type: 'application/pdf' });

describe('pdfMerge', () => {
  it('reads page counts and merges PDFs in order without re-rendering', async () => {
    const a = await readMergeFile(asFile(await makePdf([[200, 300], [210, 310]]), 'a.pdf'));
    const b = await readMergeFile(asFile(await makePdf([[400, 500]]), 'b.pdf'));
    expect(a.pageCount).toBe(2);
    expect(b.pageCount).toBe(1);

    const result = await mergeFiles([b, a], null);
    expect(result.rasterized).toBe(false);
    expect(result.sizeValid).toBe(true);
    const merged = await PDFDocument.load(new Uint8Array(await result.blob.arrayBuffer()));
    expect(merged.getPages().map((page) => [page.getWidth(), page.getHeight()])).toEqual([
      [400, 500],
      [200, 300],
      [210, 310],
    ]);
  });

  it('keeps a lossless merge when it is already under the KB limit', async () => {
    const a = await readMergeFile(asFile(await makePdf([[200, 300]]), 'a.pdf'));
    const result = await mergeFiles([a], 200);
    expect(result).toMatchObject({ rasterized: false, sizeValid: true, pageCount: 1 });
  });

  it('rejects password-protected, fake and unsupported files', async () => {
    await expect(readMergeFile(asFile(await makePdf([[100, 100]], { encrypted: true }), 'locked.pdf'))).rejects.toThrow(
      /password protected/
    );
    await expect(readMergeFile(new File(['not a pdf'], 'fake.pdf'))).rejects.toThrow(/does not look like a valid PDF/);
    await expect(readMergeFile(new File(['hello'], 'notes.txt'))).rejects.toBeInstanceOf(MergeInputError);
  });

  it('limits total pages', () => {
    const big = { pageCount: 301, size: 1 } as MergeItem;
    expect(validateMergeQueue([big])).toMatch(/up to 300 pages/);
    expect(validateMergeQueue([{ pageCount: 3, size: 1 } as MergeItem])).toBe('');
  });
});

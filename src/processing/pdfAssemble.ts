// pdf-lib page assembly for Merge PDF and Split PDF. No DOM access, so it runs both in
// pdf-lib.worker.ts (off the main thread) and on the main thread as a fallback.

/** A problem with the user's file, with a message that can be shown as-is. */
export class PdfInputError extends Error {}

/** pdf-lib can't read encrypted PDFs, whether they need a password to open or only restrict editing. */
export class PdfEncryptedError extends PdfInputError {}

export type AssembleInput =
  | { kind: 'pdf'; name: string; bytes: Uint8Array }
  | {
      kind: 'jpeg';
      bytes: Uint8Array;
      pageWidth: number;
      pageHeight: number;
      draw: { x: number; y: number; width: number; height: number };
    };

export async function loadPdf(bytes: Uint8Array, name: string) {
  const { PDFDocument } = await import('pdf-lib');
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (error) {
    // pdf-lib's EncryptedPDFError fails `instanceof` (ES5 build), so match its message.
    if (error instanceof Error && /encrypted/i.test(error.message)) {
      throw new PdfEncryptedError(`${name} is password protected. Unlock it in your PDF viewer, then add it again.`);
    }
    throw new PdfInputError(`${name} could not be read. The PDF may be corrupted.`);
  }
}

/** Joins PDFs (copied page for page) and pre-encoded JPEG pages, in order. */
export async function assembleMerge(
  inputs: AssembleInput[],
  onStep?: (done: number, total: number) => void
): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  for (let i = 0; i < inputs.length; i += 1) {
    onStep?.(i + 1, inputs.length);
    const input = inputs[i];
    if (input.kind === 'pdf') {
      const source = await loadPdf(input.bytes, input.name);
      const pages = await out.copyPages(source, source.getPageIndices());
      pages.forEach((page) => out.addPage(page));
    } else {
      const embedded = await out.embedJpg(input.bytes);
      const page = out.addPage([input.pageWidth, input.pageHeight]);
      page.drawImage(embedded, input.draw);
    }
  }
  return out.save({ useObjectStreams: true });
}

/** One new PDF per group of 1-based page numbers. */
export async function assembleSplit(
  bytes: Uint8Array,
  name: string,
  groups: number[][],
  onStep?: (done: number, total: number) => void
): Promise<Uint8Array[]> {
  const { PDFDocument } = await import('pdf-lib');
  const source = await loadPdf(bytes, name);
  const parts: Uint8Array[] = [];
  for (const pages of groups) {
    const out = await PDFDocument.create();
    const copied = await out.copyPages(source, pages.map((page) => page - 1));
    copied.forEach((page) => out.addPage(page));
    parts.push(await out.save({ useObjectStreams: true }));
    onStep?.(parts.length, groups.length);
  }
  return parts;
}

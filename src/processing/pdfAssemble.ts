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

export type QuarterTurn = 0 | 90 | 180 | 270;

/** One output page: a 1-based source page plus extra clockwise rotation. */
export interface OrganizePage {
  source: number;
  rotate: QuarterTurn;
}

/** Builds a PDF from the chosen source pages in the given order, each turned by its own rotation. */
export async function assembleOrganize(
  bytes: Uint8Array,
  name: string,
  pages: OrganizePage[],
  onStep?: (done: number, total: number) => void
): Promise<Uint8Array> {
  const { PDFDocument, degrees } = await import('pdf-lib');
  if (pages.length === 0) throw new PdfInputError('Keep at least one page.');
  const source = await loadPdf(bytes, name);
  const pageCount = source.getPageCount();
  for (const page of pages) {
    if (!Number.isInteger(page.source) || page.source < 1 || page.source > pageCount) {
      throw new PdfInputError(`Page ${page.source} is not in ${name}.`);
    }
  }
  const out = await PDFDocument.create();
  const copied = await out.copyPages(source, pages.map((page) => page.source - 1));
  copied.forEach((page, index) => {
    const extra = pages[index].rotate;
    if (extra) page.setRotation(degrees((page.getRotation().angle + extra) % 360));
    out.addPage(page);
    onStep?.(index + 1, copied.length);
  });
  return out.save({ useObjectStreams: true });
}

export type PageNumberPosition = 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';
export type PageNumberFormat = 'n' | 'page-n' | 'n-of-total' | 'page-n-of-total';

export interface PageNumberOptions {
  position: PageNumberPosition;
  format: PageNumberFormat;
  /** Number printed on the first numbered page. */
  startAt: number;
  /** Leave the first page (e.g. a cover) unnumbered; numbering starts on page 2. */
  skipFirst: boolean;
  fontSize: number;
}

export function formatPageNumber(format: PageNumberFormat, n: number, total: number): string {
  switch (format) {
    case 'page-n':
      return `Page ${n}`;
    case 'n-of-total':
      return `${n} / ${total}`;
    case 'page-n-of-total':
      return `Page ${n} of ${total}`;
    default:
      return String(n);
  }
}

/**
 * Maps a point measured on the page as it is displayed (origin bottom-left, after /Rotate) to the
 * page's own coordinates, so numbers sit upright in the chosen corner even on rotated pages.
 */
export function displayToPageSpace(
  box: { x: number; y: number; width: number; height: number },
  rotation: number,
  vx: number,
  vy: number
): { x: number; y: number; rotate: QuarterTurn } {
  const r = (((Math.round(rotation / 90) * 90) % 360) + 360) % 360;
  const { x, y, width: w, height: h } = box;
  if (r === 90) return { x: x + w - vy, y: y + vx, rotate: 90 };
  if (r === 180) return { x: x + w - vx, y: y + h - vy, rotate: 180 };
  if (r === 270) return { x: x + vy, y: y + h - vx, rotate: 270 };
  return { x: x + vx, y: y + vy, rotate: 0 };
}

/** Stamps page numbers on every page (optionally skipping the first) without touching the content. */
export async function assemblePageNumbers(
  bytes: Uint8Array,
  name: string,
  options: PageNumberOptions,
  onStep?: (done: number, total: number) => void
): Promise<Uint8Array> {
  const { StandardFonts, rgb, degrees } = await import('pdf-lib');
  const doc = await loadPdf(bytes, name);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const numbered = options.skipFirst ? pages.length - 1 : pages.length;
  const total = options.startAt + numbered - 1;
  const size = Math.min(Math.max(options.fontSize, 6), 36);

  pages.forEach((page, index) => {
    onStep?.(index + 1, pages.length);
    if (options.skipFirst && index === 0) return;
    const n = options.startAt + index - (options.skipFirst ? 1 : 0);
    const text = formatPageNumber(options.format, n, total);
    const box = page.getCropBox();
    const rotation = page.getRotation().angle;
    const sideways = Math.abs(Math.round(rotation / 90)) % 2 === 1;
    const viewWidth = sideways ? box.height : box.width;
    const viewHeight = sideways ? box.width : box.height;
    const margin = Math.max(18, Math.min(viewWidth, viewHeight) * 0.04);
    const textWidth = font.widthOfTextAtSize(text, size);
    const [vertical, horizontal] = options.position.split('-');
    const vx =
      horizontal === 'left' ? margin : horizontal === 'right' ? viewWidth - margin - textWidth : (viewWidth - textWidth) / 2;
    const vy = vertical === 'top' ? viewHeight - margin - size : margin;
    const point = displayToPageSpace(box, rotation, vx, vy);
    page.drawText(text, { x: point.x, y: point.y, size, font, color: rgb(0, 0, 0), rotate: degrees(point.rotate) });
  });
  return doc.save({ useObjectStreams: true });
}

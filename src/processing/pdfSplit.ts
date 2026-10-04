'use client';

// Split PDF: copy page groups into new PDFs with pdf-lib (lossless, no re-rendering).
import { parsePageSelection } from '@/lib/pageSelection';

export type SplitMode =
  | { kind: 'extract'; selection: string }
  | { kind: 'each' }
  | { kind: 'ranges'; ranges: string }
  | { kind: 'every'; n: number };

export interface SplitPart {
  name: string;
  pages: number[];
  bytes: Uint8Array;
}

export const MAX_SPLIT_PARTS = 200;

/** Turns a split mode into page groups (1-based), or a user-facing error. */
export function planSplit(mode: SplitMode, pageCount: number): number[][] | { error: string } {
  const all = Array.from({ length: pageCount }, (_, i) => i + 1);
  let groups: number[][];

  if (mode.kind === 'extract') {
    const pages = parsePageSelection(mode.selection, pageCount);
    if (!Array.isArray(pages)) return pages;
    groups = [pages];
  } else if (mode.kind === 'each') {
    groups = all.map((page) => [page]);
  } else if (mode.kind === 'every') {
    if (!Number.isInteger(mode.n) || mode.n < 1) return { error: 'Enter how many pages each file should have.' };
    groups = [];
    for (let start = 0; start < pageCount; start += mode.n) groups.push(all.slice(start, start + mode.n));
  } else {
    const parts = mode.ranges.split(',').map((part) => part.trim()).filter(Boolean);
    if (parts.length === 0) return { error: 'Enter ranges such as 1-3, 4-6.' };
    groups = [];
    for (const part of parts) {
      const pages = parsePageSelection(part, pageCount);
      if (!Array.isArray(pages)) return pages;
      groups.push(pages);
    }
  }

  if (groups.length > MAX_SPLIT_PARTS) return { error: `That would create ${groups.length} files. Split into at most ${MAX_SPLIT_PARTS}.` };
  return groups;
}

function describePages(pages: number[]): string {
  const runs: string[] = [];
  let start = pages[0];
  let previous = pages[0];
  for (const page of [...pages.slice(1), Number.NaN]) {
    if (page === previous + 1) {
      previous = page;
      continue;
    }
    runs.push(start === previous ? `${start}` : `${start}-${previous}`);
    start = page;
    previous = page;
  }
  return runs.join('_');
}

export function splitPartName(pdfName: string, pages: number[]): string {
  const base = pdfName.replace(/^.*[\\/]/, '').replace(/\.pdf$/i, '').trim() || 'document';
  return `${base}-${pages.length === 1 ? 'page' : 'pages'}-${describePages(pages)}.pdf`;
}

export async function splitPdf(
  bytes: Uint8Array,
  pdfName: string,
  groups: number[][],
  onProgress?: (done: number, total: number) => void
): Promise<SplitPart[]> {
  const { PDFDocument } = await import('pdf-lib');
  const source = await PDFDocument.load(bytes, { updateMetadata: false });
  const parts: SplitPart[] = [];
  for (const pages of groups) {
    const out = await PDFDocument.create();
    const copied = await out.copyPages(source, pages.map((page) => page - 1));
    copied.forEach((page) => out.addPage(page));
    parts.push({ name: splitPartName(pdfName, pages), pages, bytes: await out.save({ useObjectStreams: true }) });
    onProgress?.(parts.length, groups.length);
  }
  return parts;
}

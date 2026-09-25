// Passport-size photo maths: physical sizes at 300 DPI and print-sheet layouts.

export const PRINT_DPI = 300;

export function mmToPx(mm: number, dpi = PRINT_DPI): number {
  return Math.round((mm / 25.4) * dpi);
}

export interface PhotoPreset {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
}

export const PHOTO_PRESETS: PhotoPreset[] = [
  { id: '35x45', label: '35×45 mm (passport size)', widthMm: 35, heightMm: 45 },
  { id: '51x51', label: '51×51 mm (2×2 inch)', widthMm: 50.8, heightMm: 50.8 },
  { id: '25x35', label: '25×35 mm (stamp size)', widthMm: 25, heightMm: 35 },
  { id: '30x40', label: '30×40 mm', widthMm: 30, heightMm: 40 },
];

export type SheetId = 'a4' | '4x6';

export interface SheetSpec {
  id: SheetId;
  label: string;
  widthPx: number;
  heightPx: number;
  widthPt: number;
  heightPt: number;
}

export const SHEETS: Record<SheetId, SheetSpec> = {
  a4: { id: 'a4', label: 'A4 (210×297 mm)', widthPx: 2480, heightPx: 3508, widthPt: 595.28, heightPt: 841.89 },
  '4x6': { id: '4x6', label: '4×6 inch photo paper', widthPx: 1200, heightPx: 1800, widthPt: 288, heightPt: 432 },
};

export interface SheetLayout {
  cols: number;
  rows: number;
  positions: { x: number; y: number }[];
}

/** Grid of photo positions centred on the sheet, with `gap` px between photos and `margin` px from the edge. */
export function computeSheetLayout(
  sheetWidth: number,
  sheetHeight: number,
  photoWidth: number,
  photoHeight: number,
  { gap = mmToPx(2), margin = mmToPx(5), maxCopies = Infinity }: { gap?: number; margin?: number; maxCopies?: number } = {}
): SheetLayout {
  const fit = (available: number, size: number) => Math.max(0, Math.floor((available + gap) / (size + gap)));
  const cols = fit(sheetWidth - margin * 2, photoWidth);
  const rows = fit(sheetHeight - margin * 2, photoHeight);
  const count = Math.min(cols * rows, Math.max(0, Math.floor(maxCopies)));
  const usedRows = cols > 0 ? Math.ceil(count / cols) : 0;
  const blockWidth = cols * photoWidth + (cols - 1) * gap;
  const blockHeight = usedRows * photoHeight + Math.max(0, usedRows - 1) * gap;
  const startX = Math.round((sheetWidth - blockWidth) / 2);
  const startY = Math.round(Math.min(margin, (sheetHeight - blockHeight) / 2));

  const positions: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    positions.push({ x: startX + col * (photoWidth + gap), y: startY + row * (photoHeight + gap) });
  }
  return { cols, rows, positions };
}

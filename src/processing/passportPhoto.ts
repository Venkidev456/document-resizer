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

export type LengthUnit = 'mm' | 'cm' | 'in';

const MM_PER_UNIT: Record<LengthUnit, number> = { mm: 1, cm: 10, in: 25.4 };

export function toMm(value: number, unit: LengthUnit): number {
  return value * MM_PER_UNIT[unit];
}

/** Millimetres shown in another unit, rounded to a sensible number of decimals for an input box. */
export function fromMm(mm: number, unit: LengthUnit): number {
  const decimals = unit === 'mm' ? 1 : unit === 'cm' ? 2 : 3;
  return Number((mm / MM_PER_UNIT[unit]).toFixed(decimals));
}

export interface FaceGuides {
  crownY: number;
  eyeY: number;
  chinY: number;
  oval: { cx: number; cy: number; rx: number; ry: number };
}

/**
 * Approximate head-position guides for a frame of `width`×`height`: where the top of the head (crown),
 * the eyes and the chin usually sit in a passport-style photo. They are a visual aid only — every form
 * has its own rules — so they're deliberately generic rather than tied to one document.
 */
export function getFaceGuides(width: number, height: number): FaceGuides {
  const square = Math.abs(width - height) / Math.max(width, height) < 0.05;
  const crownY = height * (square ? 0.14 : 0.1);
  const chinY = height * (square ? 0.78 : 0.8);
  const eyeY = height * 0.42;
  const headHeight = chinY - crownY;
  const rx = Math.min(width * 0.4, headHeight * 0.37);
  return { crownY, eyeY, chinY, oval: { cx: width / 2, cy: (crownY + chinY) / 2, rx, ry: headHeight / 2 } };
}

/** Average perceived brightness (0–255) of RGBA pixel data, sampling every `step`-th pixel. */
export function meanLuminance(data: ArrayLike<number>, step = 1): number {
  let total = 0;
  let count = 0;
  for (let i = 0; i + 2 < data.length; i += 4 * Math.max(1, Math.floor(step))) {
    total += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    count += 1;
  }
  return count ? total / count : 0;
}

export type BrightnessVerdict = 'dark' | 'ok' | 'bright';

export function brightnessVerdict(luminance: number): BrightnessVerdict {
  if (luminance < 80) return 'dark';
  if (luminance > 235) return 'bright';
  return 'ok';
}

/**
 * True when the cropped part of the source photo has fewer pixels than the output needs, so the
 * result is enlarged and may look soft. `cropWidth` is in source-image pixels.
 */
export function isLowResolution(cropWidth: number, targetWidth: number): boolean {
  return cropWidth > 0 && cropWidth < targetWidth * 0.8;
}

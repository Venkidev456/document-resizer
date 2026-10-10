// Text or logo watermarks for PDFs and photos. The page geometry is shared, so the preview matches the saved file.
import type { ImageItem } from './imagesToPdf';
import { canvasEncoder, outputFileName, resolveOutputMime, type OutputMime } from './imageCompress';
import { PdfInputError, displayToPageSpace, loadPdf } from './pdfAssemble';
import { capToCanvasLimit } from './recovery';

export type WatermarkLayout =
  | 'center'
  | 'tile'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'bottom-center'
  | 'custom';
export type WatermarkPages = 'all' | 'first';

export interface WatermarkStyle {
  text: string;
  color: string;
  bold: boolean;
  /** 0.05–1 */
  opacity: number;
  /** Degrees, counter-clockwise, as the page is displayed. */
  angle: number;
  layout: WatermarkLayout;
  /** Watermark width as a fraction of the page width. */
  size: number;
  /** Repeat layout only: gap multiplier between copies (0.5 tight – 3 wide). */
  spacing: number;
  /** PDF only: stamp every page or just the first one. */
  pages: WatermarkPages;
  /** 'custom' layout: centre of the mark as a fraction of the page (0–1), set by dragging the preview. */
  anchor: { x: number; y: number };
}

export const MAX_WATERMARK_TEXT = 80;
export const MAX_WATERMARK_LINES = 3;
const MAX_TILES = 300;
const FONT_STACK = 'system-ui, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", Arial, sans-serif';

export const DEFAULT_STYLE: WatermarkStyle = {
  text: 'For KYC purpose only',
  color: '#b91c1c',
  bold: true,
  opacity: 0.3,
  angle: 30,
  layout: 'custom',
  size: 0.4,
  spacing: 1,
  pages: 'all',
  anchor: { x: 0.5, y: 0.5 },
};

export interface StylePreset {
  id: string;
  label: string;
  hint: string;
  style: Partial<WatermarkStyle>;
}

/** One-tap looks: each sets text, colour, placement, size, opacity and angle together. */
export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'kyc',
    label: 'KYC copy',
    hint: 'Repeated diagonal red text for ID and address proofs',
    style: { text: 'For KYC purpose only', color: '#b91c1c', bold: true, layout: 'tile', size: 0.3, opacity: 0.3, angle: 30, spacing: 1 },
  },
  {
    id: 'confidential',
    label: 'Confidential',
    hint: 'Large grey centre stamp',
    style: { text: 'CONFIDENTIAL', color: '#6b7280', bold: true, layout: 'center', size: 0.7, opacity: 0.25, angle: 45, spacing: 1 },
  },
  {
    id: 'draft',
    label: 'Draft',
    hint: 'Blue centre stamp for work in progress',
    style: { text: 'DRAFT', color: '#1d4ed8', bold: true, layout: 'center', size: 0.6, opacity: 0.25, angle: 40, spacing: 1 },
  },
  {
    id: 'subtle',
    label: 'Subtle repeat',
    hint: 'Light, wide-spaced repeat that keeps text readable',
    style: { text: 'Copy for verification only', color: '#374151', bold: false, layout: 'tile', size: 0.25, opacity: 0.15, angle: 30, spacing: 1.6 },
  },
  {
    id: 'corner',
    label: 'Corner tag',
    hint: 'Small mark in the bottom-right corner',
    style: { text: 'SAMPLE', color: '#b91c1c', bold: true, layout: 'bottom-right', size: 0.25, opacity: 0.6, angle: 0, spacing: 1 },
  },
];

export const TEXT_PRESETS = ['For KYC purpose only', 'Copy for verification only', 'CONFIDENTIAL', 'DRAFT', 'SAMPLE'];

export interface Placement {
  /** Centre of the watermark, measured from the page's top-left corner. */
  cx: number;
  cy: number;
}

export function clampStyle(style: WatermarkStyle): WatermarkStyle {
  return {
    ...style,
    opacity: Math.min(1, Math.max(0.05, style.opacity)),
    angle: Math.min(180, Math.max(-180, style.angle)),
    size: Math.min(0.95, Math.max(0.05, style.size)),
    spacing: Math.min(3, Math.max(0.5, Number.isFinite(style.spacing) ? style.spacing : 1)),
    anchor: {
      x: Math.min(1, Math.max(0, style.anchor?.x ?? 0.5)),
      y: Math.min(1, Math.max(0, style.anchor?.y ?? 0.5)),
    },
    pages: style.pages === 'first' ? 'first' : 'all',
  };
}

export function cleanText(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_WATERMARK_LINES)
    .join('\n')
    .slice(0, MAX_WATERMARK_TEXT);
}

export function tileWidth(style: WatermarkStyle, pageWidth: number): number {
  return pageWidth * style.size;
}

/** Where to draw watermarks on a page of the given size. `angle` is counter-clockwise degrees. */
export function planPlacements(
  pageWidth: number,
  pageHeight: number,
  tileW: number,
  tileH: number,
  layout: WatermarkLayout,
  angle: number,
  spacing = 1,
  anchor = { x: 0.5, y: 0.5 }
): Placement[] {
  const a = (angle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(a));
  const sin = Math.abs(Math.sin(a));
  const boxW = tileW * cos + tileH * sin;
  const boxH = tileW * sin + tileH * cos;

  if (layout === 'center') return [{ cx: pageWidth / 2, cy: pageHeight / 2 }];
  if (layout === 'custom') {
    const halfW = Math.min(boxW / 2, pageWidth / 2);
    const halfH = Math.min(boxH / 2, pageHeight / 2);
    return [
      {
        cx: Math.min(pageWidth - halfW, Math.max(halfW, anchor.x * pageWidth)),
        cy: Math.min(pageHeight - halfH, Math.max(halfH, anchor.y * pageHeight)),
      },
    ];
  }
  if (layout !== 'tile') {
    const margin = Math.min(pageWidth, pageHeight) * 0.03;
    const left = margin + boxW / 2;
    const right = pageWidth - margin - boxW / 2;
    const top = margin + boxH / 2;
    const bottom = pageHeight - margin - boxH / 2;
    const cx = layout.endsWith('left') ? left : layout.endsWith('right') ? right : pageWidth / 2;
    const cy = layout.startsWith('top') ? top : bottom;
    return [{ cx, cy }];
  }

  const gap = Math.min(3, Math.max(0.5, spacing));
  let stepX = boxW * (1 + 0.3 * gap);
  let stepY = boxH * (1 + gap);
  const estimate = (Math.ceil(pageWidth / stepX) + 2) * (Math.ceil(pageHeight / stepY) + 2);
  if (estimate > MAX_TILES) {
    const factor = Math.sqrt(estimate / MAX_TILES);
    stepX *= factor;
    stepY *= factor;
  }
  const placements: Placement[] = [];
  const rows = Math.ceil(pageHeight / stepY / 2) + 1;
  const cols = Math.ceil(pageWidth / stepX / 2) + 1;
  for (let row = -rows; row <= rows; row += 1) {
    const cy = pageHeight / 2 + row * stepY;
    if (cy - boxH / 2 < 0 || cy + boxH / 2 > pageHeight) continue;
    const shift = Math.abs(row) % 2 === 1 ? stepX / 2 : 0;
    for (let col = -cols; col <= cols; col += 1) {
      const cx = pageWidth / 2 + col * stepX + shift;
      if (cx - boxW / 2 < 0 || cx + boxW / 2 > pageWidth) continue;
      placements.push({ cx, cy });
    }
  }
  // Copies that would be cut by the page edge are skipped; if none fit, show one whole mark in the middle.
  if (placements.length === 0) return [{ cx: pageWidth / 2, cy: pageHeight / 2 }];
  return placements;
}

export interface WatermarkTile {
  canvas: HTMLCanvasElement;
  /** height / width */
  aspect: number;
}

/** Draws the watermark itself (text or logo) once on a transparent canvas; opacity is applied when it is placed. */
export function renderWatermarkTile(style: WatermarkStyle, logo: ImageBitmap | null): WatermarkTile | null {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return null;

  if (logo) {
    const width = Math.min(logo.width, 1200);
    const height = Math.max(1, Math.round((logo.height / logo.width) * width));
    canvas.width = width;
    canvas.height = height;
    context.drawImage(logo, 0, 0, width, height);
    return { canvas, aspect: height / width };
  }

  const lines = cleanText(style.text).split('\n').filter(Boolean);
  if (lines.length === 0) return null;
  const weight = style.bold ? '700' : '400';
  context.font = `${weight} 100px ${FONT_STACK}`;
  const widest = Math.max(...lines.map((line) => context.measureText(line).width));
  const fontPx = Math.max(10, Math.min(100, (2000 / Math.max(1, widest)) * 100));
  const pad = fontPx * 0.15;
  const lineHeight = fontPx * 1.25;
  canvas.width = Math.ceil(widest * (fontPx / 100) + pad * 2);
  canvas.height = Math.ceil(lineHeight * lines.length + pad * 2);
  const draw = canvas.getContext('2d');
  if (!draw) return null;
  draw.font = `${weight} ${fontPx}px ${FONT_STACK}`;
  draw.fillStyle = style.color;
  draw.textAlign = 'center';
  draw.textBaseline = 'middle';
  lines.forEach((line, index) => draw.fillText(line, canvas.width / 2, pad + lineHeight * (index + 0.5)));
  return { canvas, aspect: canvas.height / canvas.width };
}

export function drawWatermark(
  context: CanvasRenderingContext2D,
  pageWidth: number,
  pageHeight: number,
  tile: WatermarkTile,
  style: WatermarkStyle
) {
  const tileW = tileWidth(style, pageWidth);
  const tileH = tileW * tile.aspect;
  context.save();
  context.globalAlpha = style.opacity;
  context.imageSmoothingQuality = 'high';
  for (const place of planPlacements(pageWidth, pageHeight, tileW, tileH, style.layout, style.angle, style.spacing, style.anchor)) {
    context.save();
    context.translate(place.cx, place.cy);
    context.rotate((-style.angle * Math.PI) / 180);
    context.drawImage(tile.canvas, -tileW / 2, -tileH / 2, tileW, tileH);
    context.restore();
  }
  context.restore();
}

export function tileToPng(tile: WatermarkTile): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    tile.canvas.toBlob(async (blob) => {
      if (!blob) return reject(new Error('The watermark could not be prepared.'));
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, 'image/png');
  });
}

export interface WatermarkedImage {
  blob: Blob;
  name: string;
  mime: OutputMime;
  width: number;
  height: number;
}

export async function watermarkImage(
  item: Pick<ImageItem, 'source' | 'kind' | 'name'>,
  tile: WatermarkTile,
  style: WatermarkStyle
): Promise<WatermarkedImage> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(item.source, { imageOrientation: 'from-image' });
  } catch {
    bitmap = await createImageBitmap(item.source);
  }
  try {
    const { width, height } = capToCanvasLimit(bitmap.width, bitmap.height);
    const mime = resolveOutputMime(item.kind, 'original');
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not create an image canvas.');
    if (mime === 'image/jpeg') {
      context.fillStyle = '#FFFFFF';
      context.fillRect(0, 0, width, height);
    }
    context.drawImage(bitmap, 0, 0, width, height);
    drawWatermark(context, width, height, tile, style);
    try {
      const blob = await canvasEncoder(canvas, mime)(mime === 'image/png' ? 1 : 0.92);
      return { blob, name: outputFileName(item.name, mime, '-watermarked'), mime, width, height };
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  } finally {
    bitmap.close();
  }
}

/** Stamps the watermark PNG on every page; the original page content is kept as it is. */
export async function watermarkPdf(
  bytes: Uint8Array,
  name: string,
  png: Uint8Array,
  aspect: number,
  style: WatermarkStyle,
  onStep?: (done: number, total: number) => void
): Promise<Uint8Array> {
  const { degrees } = await import('pdf-lib');
  const doc = await loadPdf(bytes, name);
  const image = await doc.embedPng(png);
  const pages = doc.getPages();
  if (pages.length === 0) throw new PdfInputError(`${name} has no pages.`);
  const a = (style.angle * Math.PI) / 180;

  const stamped = style.pages === 'first' ? pages.slice(0, 1) : pages;
  stamped.forEach((page, index) => {
    const box = page.getCropBox();
    const rotation = page.getRotation().angle;
    const sideways = Math.abs(Math.round(rotation / 90)) % 2 === 1;
    const viewW = sideways ? box.height : box.width;
    const viewH = sideways ? box.width : box.height;
    const tileW = tileWidth(style, viewW);
    const tileH = tileW * aspect;
    for (const place of planPlacements(viewW, viewH, tileW, tileH, style.layout, style.angle, style.spacing, style.anchor)) {
      const cx = place.cx;
      const cy = viewH - place.cy;
      // The image rotates about its bottom-left corner, so find where that corner lands.
      const ox = cx - (tileW / 2) * Math.cos(a) + (tileH / 2) * Math.sin(a);
      const oy = cy - (tileW / 2) * Math.sin(a) - (tileH / 2) * Math.cos(a);
      const point = displayToPageSpace(box, rotation, ox, oy);
      page.drawImage(image, {
        x: point.x,
        y: point.y,
        width: tileW,
        height: tileH,
        rotate: degrees(style.angle + point.rotate),
        opacity: style.opacity,
      });
    }
    onStep?.(index + 1, stamped.length);
  });
  return doc.save({ useObjectStreams: true });
}

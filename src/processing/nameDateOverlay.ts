// Name / date-of-photo strip printed on exam photos (e.g. "ASHA RAO" / "DOP: 24/09/2026").

export type OverlayPlacement = 'below' | 'overlay';

export interface NameDateOverlay {
  name: string;
  date: string;
  placement: OverlayPlacement;
}

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Converts an <input type="date"> value (YYYY-MM-DD) to DD/MM/YYYY; other strings pass through trimmed. */
export function formatOverlayDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value.trim();
}

export function getOverlayLines(overlay?: NameDateOverlay | null): string[] {
  if (!overlay) return [];
  const lines: string[] = [];
  const name = overlay.name.trim();
  const date = formatOverlayDate(overlay.date);
  if (name) lines.push(name.toUpperCase());
  if (date) lines.push(`DOP: ${date}`);
  return lines;
}

export function getOverlayStripHeight(height: number, lineCount: number): number {
  if (lineCount === 0) return 0;
  const ratio = lineCount === 1 ? 0.12 : 0.2;
  return Math.max(14 * lineCount, Math.round(height * ratio));
}

/** Where the photo itself is drawn: shrunk above the strip for "below", full canvas otherwise. */
export function getPhotoArea(width: number, height: number, overlay?: NameDateOverlay | null): Area {
  const lines = getOverlayLines(overlay);
  if (!overlay || overlay.placement !== 'below' || lines.length === 0) return { x: 0, y: 0, width, height };
  const strip = Math.min(getOverlayStripHeight(height, lines.length), Math.floor(height / 2));
  return { x: 0, y: 0, width, height: height - strip };
}

type TextContext = Pick<
  CanvasRenderingContext2D,
  'fillStyle' | 'font' | 'textAlign' | 'textBaseline' | 'fillRect' | 'fillText' | 'measureText'
>;

export function drawNameDateStrip(
  context: TextContext,
  width: number,
  height: number,
  overlay?: NameDateOverlay | null
): void {
  const lines = getOverlayLines(overlay);
  if (lines.length === 0) return;

  const strip = Math.min(getOverlayStripHeight(height, lines.length), Math.floor(height / 2));
  const top = height - strip;
  const lineHeight = strip / lines.length;
  const maxTextWidth = width * 0.94;

  context.fillStyle = '#FFFFFF';
  context.fillRect(0, top, width, strip);
  context.fillStyle = '#000000';
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  lines.forEach((line, index) => {
    let fontSize = Math.max(6, Math.floor(lineHeight * 0.72));
    context.font = `bold ${fontSize}px Arial, sans-serif`;
    while (fontSize > 6 && context.measureText(line).width > maxTextWidth) {
      fontSize -= 1;
      context.font = `bold ${fontSize}px Arial, sans-serif`;
    }
    context.fillText(line, width / 2, top + lineHeight * (index + 0.5));
  });
}

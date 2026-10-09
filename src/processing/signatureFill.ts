export interface InkFill {
  /** Share of the image width spanned by ink, 0–1. */
  width: number;
  /** Share of the image height spanned by ink, 0–1. */
  height: number;
}

/**
 * Measures how much of the image the signature's ink spans. A row or column counts as inked only when
 * enough dark pixels sit in it, so paper grain and stray specks don't stretch the box.
 * Returns null when no ink is found.
 */
export function measureInkFill(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  inkThreshold = 150
): InkFill | null {
  if (width <= 0 || height <= 0) return null;
  const columnInk = new Uint32Array(width);
  const rowInk = new Uint32Array(height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const luminance = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (luminance < inkThreshold) {
        columnInk[x]++;
        rowInk[y]++;
      }
    }
  }

  const minPerColumn = Math.max(2, Math.round(height * 0.01));
  const minPerRow = Math.max(2, Math.round(width * 0.01));
  const span = (counts: Uint32Array, min: number) => {
    let first = -1;
    let last = -1;
    counts.forEach((count, index) => {
      if (count >= min) {
        if (first === -1) first = index;
        last = index;
      }
    });
    return first === -1 ? 0 : last - first + 1;
  };

  const inkWidth = span(columnInk, minPerColumn);
  const inkHeight = span(rowInk, minPerRow);
  if (inkWidth === 0 || inkHeight === 0) return null;
  return { width: inkWidth / width, height: inkHeight / height };
}

// Below these shares the signature sits small in a large white box and is hard to read at upload size.
export const MIN_INK_WIDTH = 0.5;
export const MIN_INK_HEIGHT = 0.3;

export function isSignatureTooSmall(fill: InkFill): boolean {
  return fill.width < MIN_INK_WIDTH || fill.height < MIN_INK_HEIGHT;
}

/** Decodes an image and measures its ink fill, scaled down so large photos stay fast. Browser only. */
export async function measureInkFillFromBlob(blob: Blob, maxSide = 800): Promise<InkFill | null> {
  const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);
    const fill = measureInkFill(ctx.getImageData(0, 0, w, h).data, w, h);
    canvas.width = 0;
    return fill;
  } finally {
    bitmap.close();
  }
}

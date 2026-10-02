'use client';

// JPG/PNG/WebP/HEIC → multi-page PDF: validation, page layout, and image loading. PDF assembly
// itself is shared with the PDF compressor via pdfBuildRunner.
import { readImageKind, type ImageKind } from '@/lib/fileValidation';
import type { BuildTarget, PageLayout, PdfPageInput } from './pdfBuild';
import { buildPdf, type BuiltPdf } from './pdfBuildRunner';

export const MAX_IMAGE_SIZE_MB = 20;
export const MAX_IMAGE_COUNT = 30;
// Longest side after downscaling — ~170 dpi on A4, keeps memory in check on low-end phones.
export const MAX_IMAGE_SIDE = 2000;

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'];

export type PageSize = 'image' | 'a4' | 'letter';
export type Orientation = 'auto' | 'portrait' | 'landscape';
export type Margin = 'none' | 'small' | 'large';

export interface LayoutOptions {
  pageSize: PageSize;
  orientation: Orientation;
  margin: Margin;
}

const PAGE_SIZES_PT: Record<Exclude<PageSize, 'image'>, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

const MARGIN_PT: Record<Margin, number> = { none: 0, small: 18, large: 36 };

/** Fits the image inside the page (minus margins) without distortion, centred. */
export function computePageLayout(imageWidth: number, imageHeight: number, options: LayoutOptions): PageLayout {
  const margin = MARGIN_PT[options.margin];
  let pageWidth: number;
  let pageHeight: number;

  if (options.pageSize === 'image') {
    pageWidth = imageWidth + margin * 2;
    pageHeight = imageHeight + margin * 2;
  } else {
    const [short, long] = PAGE_SIZES_PT[options.pageSize];
    const landscape = options.orientation === 'landscape' || (options.orientation === 'auto' && imageWidth > imageHeight);
    pageWidth = landscape ? long : short;
    pageHeight = landscape ? short : long;
  }

  const availableWidth = Math.max(1, pageWidth - margin * 2);
  const availableHeight = Math.max(1, pageHeight - margin * 2);
  const scale = Math.min(availableWidth / imageWidth, availableHeight / imageHeight);
  const drawWidth = imageWidth * scale;
  const drawHeight = imageHeight * scale;

  return {
    pageWidth,
    pageHeight,
    drawX: (pageWidth - drawWidth) / 2,
    drawY: (pageHeight - drawHeight) / 2,
    drawWidth,
    drawHeight,
  };
}

export interface ImageItem {
  id: string;
  name: string;
  size: number;
  kind: ImageKind;
  // Browser-decodable image (HEIC is converted to JPEG once, at add time).
  source: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

export async function validateImageForPdf(file: File): Promise<{ kind: ImageKind } | { error: string }> {
  const lowerName = file.name.toLowerCase();
  if (!ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
    return { error: `${file.name}: please choose a JPG, PNG, WebP, or HEIC image.` };
  }
  if (file.size === 0) return { error: `${file.name}: this file is empty.` };
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
    return { error: `${file.name} is larger than ${MAX_IMAGE_SIZE_MB} MB. Choose a smaller image.` };
  }
  const kind = await readImageKind(file);
  if (!kind) return { error: `${file.name} does not look like a valid image. It may be renamed or corrupted.` };
  return { kind };
}

async function toBitmap(source: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(source, { imageOrientation: 'from-image' });
  } catch {
    return createImageBitmap(source);
  }
}

/** Decodes an accepted file into a displayable item (HEIC converted once here). */
export async function createImageItem(file: File, kind: ImageKind): Promise<ImageItem> {
  let source: Blob = file;
  if (kind === 'heic') {
    const { decodeHeic } = await import('./processingEngine');
    source = await decodeHeic(file);
  }
  const bitmap = await toBitmap(source);
  const item: ImageItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: file.name,
    size: file.size,
    kind,
    source,
    previewUrl: URL.createObjectURL(source),
    width: bitmap.width,
    height: bitmap.height,
  };
  bitmap.close();
  return item;
}

function capDimensions(width: number, height: number, maxSide: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return { width, height };
  const scale = maxSide / longest;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

async function loadPage(item: ImageItem, maxSide: number): Promise<{ bitmap: ImageBitmap; width: number; height: number }> {
  const bitmap = await toBitmap(item.source);
  const longest = Math.max(bitmap.width, bitmap.height);
  if (longest <= maxSide) return { bitmap, width: bitmap.width, height: bitmap.height };

  const scale = maxSide / longest;
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not create an image canvas.');
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const scaled = await createImageBitmap(canvas);
  canvas.width = 0;
  canvas.height = 0;
  return { bitmap: scaled, width, height };
}

export type ImagesToPdfProgress =
  | { stage: 'preparing'; current: number; total: number }
  | { stage: 'building'; pass: number }
  | { stage: 'downscaling'; maxSide: number };

// Lower-quality JPEG alone often can't reach small limits (e.g. 50KB), so retry at lower resolutions.
const SIZE_LIMIT_SIDES = [MAX_IMAGE_SIDE, 1400, 1000, 700];

async function loadPages(items: ImageItem[], layout: LayoutOptions, maxSide: number, onProgress?: (progress: ImagesToPdfProgress) => void): Promise<PdfPageInput[]> {
  const pages: PdfPageInput[] = [];
  try {
    for (let i = 0; i < items.length; i += 1) {
      onProgress?.({ stage: 'preparing', current: i + 1, total: items.length });
      const page = await loadPage(items[i], maxSide);
      // Page geometry stays fixed across resolution retries; only the embedded pixels shrink.
      const geometry = capDimensions(items[i].width, items[i].height, MAX_IMAGE_SIDE);
      pages.push({ ...page, layout: computePageLayout(geometry.width, geometry.height, layout) });
    }
  } catch (error) {
    for (const page of pages) page.bitmap.close();
    throw error;
  }
  return pages;
}

export async function createPdfFromImages(
  items: ImageItem[],
  layout: LayoutOptions,
  maxKB: number | null,
  onProgress?: (progress: ImagesToPdfProgress) => void
): Promise<BuiltPdf> {
  const onPass = (pass: number) => onProgress?.({ stage: 'building', pass });
  const build = async (maxSide: number, target: BuildTarget) => {
    const pages = await loadPages(items, layout, maxSide, onProgress);
    return buildPdf(pages, target, onPass, () => loadPages(items, layout, maxSide));
  };

  // Without a KB limit the first side is used; smaller sides are only tried when the device runs
  // out of memory. With a limit they are also used to reach the size.
  const target: BuildTarget = maxKB === null
    ? { minKB: 0, maxKB: Number.MAX_SAFE_INTEGER, fixedQuality: 0.9 }
    : { minKB: 0, maxKB };

  let result: BuiltPdf | null = null;
  let lastError: unknown;
  for (const maxSide of SIZE_LIMIT_SIDES) {
    if (result || lastError) onProgress?.({ stage: 'downscaling', maxSide });
    try {
      result = await build(maxSide, target);
      if (result.sizeValid) break;
    } catch (error) {
      lastError = error;
      console.warn(`PDF creation failed at ${maxSide}px, retrying smaller:`, error);
    }
  }
  if (!result) throw lastError;
  return result;
}

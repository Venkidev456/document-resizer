'use client';

// Text-preserving PDF compression: re-encode only the embedded JPEG (DCTDecode) images and keep
// everything else — text, vectors, links — untouched. Used before falling back to rasterizing.
import type { PDFContext, PDFDict, PDFDocument, PDFRef } from 'pdf-lib';
import { encodeWithCanvas } from './jpegEncoder';

export interface KeepTextResult {
  bytes: Uint8Array;
  sizeValid: boolean;
  imageCount: number;
}

export interface RecompressibleImage {
  ref: PDFRef;
  dict: PDFDict;
  contents: Uint8Array;
  width: number;
  height: number;
}

// Quality/scale steps tried in order until the PDF fits.
const LADDER: [scale: number, quality: number][] = [
  [1, 0.75],
  [1, 0.6],
  [0.85, 0.5],
  [0.7, 0.45],
  [0.55, 0.4],
  [0.45, 0.35],
  [0.35, 0.3],
];
const MIN_IMAGE_BYTES = 8 * 1024;
const MAX_IMAGES = 150;

/** Finds JPEG images that can be safely decoded by the browser and re-encoded as RGB JPEG. */
export async function findRecompressibleImages(doc: PDFDocument): Promise<RecompressibleImage[]> {
  const { PDFName, PDFRawStream, PDFArray, PDFNumber, PDFBool } = await import('pdf-lib');
  const context = doc.context;
  const images: RecompressibleImage[] = [];

  const colorComponents = (value: unknown): number | null => {
    const resolved = value instanceof PDFName ? value : context.lookup(value as PDFRef);
    if (resolved instanceof PDFName) {
      const name = resolved.asString();
      return name === '/DeviceRGB' ? 3 : name === '/DeviceGray' ? 1 : null;
    }
    if (resolved instanceof PDFArray && resolved.size() === 2) {
      const family = resolved.get(0);
      const profile = context.lookup(resolved.get(1));
      if (family instanceof PDFName && family.asString() === '/ICCBased' && profile && 'dict' in profile) {
        const n = (profile as { dict: PDFDict }).dict.get(PDFName.of('N'));
        return n instanceof PDFNumber && (n.asNumber() === 3 || n.asNumber() === 1) ? n.asNumber() : null;
      }
    }
    return null;
  };

  for (const [ref, object] of context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    const dict = object.dict;
    if (dict.get(PDFName.of('Subtype')) !== PDFName.of('Image')) continue;

    const filter = dict.get(PDFName.of('Filter'));
    const isDct =
      filter === PDFName.of('DCTDecode') ||
      (filter instanceof PDFArray && filter.size() === 1 && filter.get(0) === PDFName.of('DCTDecode'));
    if (!isDct) continue;
    if (dict.get(PDFName.of('Decode')) || dict.get(PDFName.of('ImageMask')) instanceof PDFBool) continue;
    if (colorComponents(dict.get(PDFName.of('ColorSpace'))) === null) continue;

    const width = dict.get(PDFName.of('Width'));
    const height = dict.get(PDFName.of('Height'));
    if (!(width instanceof PDFNumber) || !(height instanceof PDFNumber)) continue;
    if (object.contents.byteLength < MIN_IMAGE_BYTES) continue;

    images.push({ ref, dict, contents: object.contents, width: width.asNumber(), height: height.asNumber() });
    if (images.length >= MAX_IMAGES) break;
  }
  return images;
}

async function reencode(bitmap: ImageBitmap, scale: number, quality: number) {
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not create an image canvas.');
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  try {
    const blob = await encodeWithCanvas(canvas, quality);
    return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

async function applyStep(
  context: PDFContext,
  images: RecompressibleImage[],
  bitmaps: (ImageBitmap | null)[],
  scale: number,
  quality: number
) {
  const { PDFName, PDFNumber, PDFRawStream } = await import('pdf-lib');
  for (let i = 0; i < images.length; i += 1) {
    const image = images[i];
    const bitmap = bitmaps[i];
    if (!bitmap) continue;
    const encoded = await reencode(bitmap, scale, quality);
    if (encoded.bytes.byteLength >= image.contents.byteLength) {
      context.assign(image.ref, PDFRawStream.of(image.dict, image.contents));
      continue;
    }
    const dict = image.dict.clone(context);
    dict.set(PDFName.of('Width'), PDFNumber.of(encoded.width));
    dict.set(PDFName.of('Height'), PDFNumber.of(encoded.height));
    dict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
    dict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
    dict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
    dict.delete(PDFName.of('DecodeParms'));
    dict.delete(PDFName.of('Length'));
    context.assign(image.ref, PDFRawStream.of(dict, encoded.bytes));
  }
}

/**
 * Tries to reach maxKB without touching text. Returns null when the PDF has no re-encodable
 * images and a lossless re-save doesn't fit (the caller should rasterize instead).
 */
export async function compressPdfKeepingText(
  file: File,
  maxKB: number,
  onStep?: (step: number, total: number) => void
): Promise<KeepTextResult | null> {
  const { PDFDocument } = await import('pdf-lib');
  const maxBytes = maxKB * 1024;
  const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()), { updateMetadata: false });

  const resaved = await doc.save({ useObjectStreams: true });
  if (resaved.byteLength <= maxBytes) return { bytes: resaved, sizeValid: true, imageCount: 0 };

  const images = await findRecompressibleImages(doc);
  if (images.length === 0) return null;

  // PDF viewers ignore EXIF orientation inside image streams, so decode without applying it.
  const decode = async (contents: Uint8Array) => {
    const blob = new Blob([contents as BlobPart], { type: 'image/jpeg' });
    try {
      return await createImageBitmap(blob, { imageOrientation: 'none' });
    } catch {
      return createImageBitmap(blob).catch(() => null);
    }
  };
  const bitmaps = await Promise.all(images.map((image) => decode(image.contents)));
  if (bitmaps.every((bitmap) => bitmap === null)) return null;

  let best: Uint8Array = resaved;
  try {
    for (let step = 0; step < LADDER.length; step += 1) {
      onStep?.(step + 1, LADDER.length);
      const [scale, quality] = LADDER[step];
      await applyStep(doc.context, images, bitmaps, scale, quality);
      const bytes = await doc.save({ useObjectStreams: true });
      if (bytes.byteLength < best.byteLength) best = bytes;
      if (bytes.byteLength <= maxBytes) return { bytes, sizeValid: true, imageCount: images.length };
    }
  } finally {
    bitmaps.forEach((bitmap) => bitmap?.close());
  }
  return { bytes: best, sizeValid: false, imageCount: images.length };
}

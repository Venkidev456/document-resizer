// Shared PDF assembly used by both the Web Worker and the main-thread fallback: JPEG-encode each
// page, place it on a PDF page, binary-search quality toward a KB target, and self-validate output.

export interface PageLayout {
  pageWidth: number;
  pageHeight: number;
  drawX: number;
  drawY: number;
  drawWidth: number;
  drawHeight: number;
}

export interface PdfPageInput {
  bitmap: ImageBitmap;
  width: number;
  height: number;
  // Omitted = page is sized to the image (1px = 1pt), as the PDF compressor needs.
  layout?: PageLayout;
}

export type JpegEncoder = (page: PdfPageInput, quality: number) => Promise<Uint8Array>;

export interface BuildTarget {
  minKB: number;
  maxKB: number;
  // Skips the binary search and encodes once, for "no size limit" output.
  fixedQuality?: number;
}

export interface BuildResult {
  bytes: Uint8Array;
  sizeKB: number;
  sizeValid: boolean;
  pageCount: number;
}

async function buildPdf(pages: PdfPageInput[], quality: number, encode: JpegEncoder): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.create();
  for (const page of pages) {
    const jpgImage = await pdfDoc.embedJpg(await encode(page, quality));
    const layout = page.layout ?? {
      pageWidth: page.width,
      pageHeight: page.height,
      drawX: 0,
      drawY: 0,
      drawWidth: page.width,
      drawHeight: page.height,
    };
    const pdfPage = pdfDoc.addPage([layout.pageWidth, layout.pageHeight]);
    pdfPage.drawImage(jpgImage, {
      x: layout.drawX,
      y: layout.drawY,
      width: layout.drawWidth,
      height: layout.drawHeight,
    });
  }
  return pdfDoc.save();
}

export async function buildPdfToTarget(
  pages: PdfPageInput[],
  target: BuildTarget,
  encode: JpegEncoder,
  onPass?: (pass: number) => void
): Promise<BuildResult> {
  const minBytes = target.minKB * 1024;
  const maxBytes = target.maxKB * 1024;
  let best: Uint8Array | null = null;

  if (target.fixedQuality !== undefined) {
    best = await buildPdf(pages, target.fixedQuality, encode);
    onPass?.(1);
  } else {
    const maxIterations = 8;
    const tolerance = 0.03;
    let qualityLow = 0.05;
    let qualityHigh = 1;
    let iterations = 0;
    let bestDistance = Number.POSITIVE_INFINITY;

    while (iterations < maxIterations && qualityHigh - qualityLow > tolerance) {
      iterations += 1;
      const quality = (qualityLow + qualityHigh) / 2;
      const pdfBytes = await buildPdf(pages, quality, encode);
      onPass?.(iterations);

      const size = pdfBytes.byteLength;
      const distance = size < minBytes ? minBytes - size : size > maxBytes ? size - maxBytes : 0;
      if (distance < bestDistance) {
        best = pdfBytes;
        bestDistance = distance;
      }

      if (size > maxBytes) qualityHigh = quality;
      else qualityLow = quality;
    }

    if (!best) best = await buildPdf(pages, qualityLow, encode);
  }

  // Output validation: re-parse our own result before ever reporting success.
  const { PDFDocument } = await import('pdf-lib');
  const reparsed = await PDFDocument.load(best);
  if (reparsed.getPageCount() !== pages.length) {
    throw new Error('Generated PDF page count does not match the source.');
  }

  return {
    bytes: best,
    sizeKB: best.byteLength / 1024,
    sizeValid: target.fixedQuality !== undefined || (best.byteLength >= minBytes && best.byteLength <= maxBytes),
    pageCount: reparsed.getPageCount(),
  };
}

function drawOpaque(context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, page: PdfPageInput) {
  // JPEG has no alpha — paint white first so transparent PNG areas don't turn black.
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, page.width, page.height);
  context.drawImage(page.bitmap, 0, 0, page.width, page.height);
}

export const encodeWithOffscreenCanvas: JpegEncoder = async (page, quality) => {
  const canvas = new OffscreenCanvas(page.width, page.height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not obtain an OffscreenCanvas context.');
  drawOpaque(context, page);
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality });
  return new Uint8Array(await blob.arrayBuffer());
};

export const encodeWithDomCanvas: JpegEncoder = async (page, quality) => {
  const canvas = document.createElement('canvas');
  canvas.width = page.width;
  canvas.height = page.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not create an image canvas.');
  drawOpaque(context, page);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode JPEG.'))), 'image/jpeg', quality)
  );
  canvas.width = 0;
  canvas.height = 0;
  return new Uint8Array(await blob.arrayBuffer());
};

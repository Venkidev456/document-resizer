// Dedicated worker: off-thread JPEG-quality binary search + PDF rebuild (no PDF parsing here,
// pages arrive already rasterized from the main thread — avoids nesting pdf.js's own worker).

// Project's tsconfig lib is DOM-only (no "webworker"), so the ambient `self` types as Window —
// alias it to `any` for this file, which only ever runs in a DedicatedWorkerGlobalScope.
const workerSelf: any = self;

interface IncomingPage {
  bitmap: ImageBitmap;
  width: number;
  height: number;
}

interface IncomingMessage {
  pages: IncomingPage[];
  minKB: number;
  maxKB: number;
}

async function encodePageToJpeg(page: IncomingPage, quality: number): Promise<Uint8Array> {
  const canvas = new OffscreenCanvas(page.width, page.height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not obtain an OffscreenCanvas context.');
  context.drawImage(page.bitmap, 0, 0, page.width, page.height);
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality });
  return new Uint8Array(await blob.arrayBuffer());
}

async function buildPdf(pages: IncomingPage[], quality: number): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.create();
  for (const page of pages) {
    const jpegBytes = await encodePageToJpeg(page, quality);
    const jpgImage = await pdfDoc.embedJpg(jpegBytes);
    const pdfPage = pdfDoc.addPage([page.width, page.height]);
    pdfPage.drawImage(jpgImage, { x: 0, y: 0, width: page.width, height: page.height });
  }
  return pdfDoc.save();
}

workerSelf.onmessage = async (event: MessageEvent<IncomingMessage>) => {
  const { pages, minKB, maxKB } = event.data;
  const minBytes = minKB * 1024;
  const maxBytes = maxKB * 1024;
  const maxIterations = 8;
  const tolerance = 0.03;

  try {
    let qualityLow = 0.05;
    let qualityHigh = 1;
    let iterations = 0;
    let best: Uint8Array | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    while (iterations < maxIterations && qualityHigh - qualityLow > tolerance) {
      iterations += 1;
      const quality = (qualityLow + qualityHigh) / 2;
      const pdfBytes = await buildPdf(pages, quality);
      workerSelf.postMessage({ type: 'progress', pass: iterations });

      const distance =
        pdfBytes.byteLength < minBytes
          ? minBytes - pdfBytes.byteLength
          : pdfBytes.byteLength > maxBytes
            ? pdfBytes.byteLength - maxBytes
            : 0;

      if (distance < bestDistance) {
        best = pdfBytes;
        bestDistance = distance;
      }

      if (pdfBytes.byteLength > maxBytes) qualityHigh = quality;
      else qualityLow = quality;
    }

    if (!best) best = await buildPdf(pages, qualityLow);

    // Output validation: re-parse our own result before ever reporting success.
    const { PDFDocument } = await import('pdf-lib');
    const reparsed = await PDFDocument.load(best);
    if (reparsed.getPageCount() !== pages.length) {
      throw new Error('Generated PDF page count does not match the source file.');
    }

    const buffer = best.buffer.slice(best.byteOffset, best.byteOffset + best.byteLength) as ArrayBuffer;
    const sizeKB = best.byteLength / 1024;
    workerSelf.postMessage(
      {
        type: 'result',
        buffer,
        sizeKB,
        sizeValid: best.byteLength >= minBytes && best.byteLength <= maxBytes,
        pageCount: reparsed.getPageCount(),
      },
      [buffer]
    );
  } catch (error) {
    workerSelf.postMessage({
      type: 'error',
      message: error instanceof Error ? error.message : 'PDF compression failed.',
    });
  }
};

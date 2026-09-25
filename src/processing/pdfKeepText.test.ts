import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { findRecompressibleImages } from './pdfKeepText';

/** Header-only JPEG (SOF0 200×100 RGB) padded past the minimum size — enough for pdf-lib to embed. */
function fakeJpeg(components = 3): Uint8Array {
  const sof = [0xff, 0xc0, 0x00, 8 + components * 3, 0x08, 0x00, 0x64, 0x00, 0xc8, components];
  for (let i = 0; i < components; i += 1) sof.push(i + 1, 0x11, 0x00);
  return Uint8Array.from([0xff, 0xd8, ...sof, ...new Array(10_000).fill(0), 0xff, 0xd9]);
}

describe('findRecompressibleImages', () => {
  it('finds RGB and gray JPEG images but skips CMYK', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([300, 300]);
    for (const components of [3, 1, 4]) {
      const image = await doc.embedJpg(fakeJpeg(components));
      page.drawImage(image, { x: 0, y: 0, width: 100, height: 50 });
    }
    const reloaded = await PDFDocument.load(await doc.save());

    const images = await findRecompressibleImages(reloaded);
    expect(images).toHaveLength(2);
    expect(images.map((image) => [image.width, image.height])).toEqual([
      [200, 100],
      [200, 100],
    ]);
  });

  it('ignores PDFs without JPEG images', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([300, 300]).drawText('only text');
    expect(await findRecompressibleImages(await PDFDocument.load(await doc.save()))).toEqual([]);
  });
});

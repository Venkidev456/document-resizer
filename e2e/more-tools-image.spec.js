import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { PDFDict, PDFDocument, PDFName } from 'pdf-lib';
import { unzipSync } from 'fflate';
import { createPngBuffer } from './helpers/imageFixtures.js';
import { createValidPdfBuffer } from './helpers/pdfFixtures.js';

async function download(page, trigger) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  return { bytes: await fs.readFile(await file.path()), name: file.suggestedFilename() };
}

const pngSize = (bytes) => ({ width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test.describe('Resize Image', () => {
  test('resizes by pixels and keeps proportions', async ({ page }) => {
    await page.goto('/tools/resize-image');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'wide.png', mimeType: 'image/png', buffer: createPngBuffer(800, 600) });
    await expect(page.getByTestId('resize-width')).toHaveValue('800');

    await page.getByTestId('resize-width').fill('400');
    await expect(page.getByTestId('resize-height')).toHaveValue('300');
    await expect(page.getByTestId('resize-preview')).toContainText('400 × 300 px');

    await page.getByRole('button', { name: 'Resize image' }).first().click();
    await expect(page.getByTestId('item-result')).toContainText('400×300px', { timeout: 30_000 });
    const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download resized image' }).click());
    expect(name).toMatch(/^wide-400x300-\d+kb\.png$/);
    expect(pngSize(bytes)).toEqual({ width: 400, height: 300 });
  });

  test('converts a passport size in cm to pixels and stamps the DPI', async ({ page }) => {
    await page.goto('/tools/resize-image');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: createPngBuffer(800, 600) });
    await page.getByText('Common sizes').click();
    await page.getByRole('button', { name: 'Passport photo 3.5 × 4.5 cm' }).click();
    await expect(page.getByTestId('resize-preview')).toContainText('413 × 531 px at 300 DPI');

    await page.getByRole('button', { name: 'Resize image' }).first().click();
    await expect(page.getByTestId('item-result')).toBeVisible({ timeout: 30_000 });
    const { bytes } = await download(page, () => page.getByRole('button', { name: 'Download resized image' }).click());
    expect(pngSize(bytes)).toEqual({ width: 413, height: 531 });
    const phys = bytes.indexOf(Buffer.from('pHYs'));
    expect(phys).toBeGreaterThan(0);
    expect(bytes.readUInt32BE(phys + 4)).toBe(11811);
  });

  test('batch results download as a ZIP', async ({ page }) => {
    await page.goto('/tools/resize-image');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles([
      { name: 'a.png', mimeType: 'image/png', buffer: createPngBuffer(600, 400) },
      { name: 'b.png', mimeType: 'image/png', buffer: createPngBuffer(300, 500) },
    ]);
    await page.getByTestId('resize-width').fill('200');
    await page.getByRole('button', { name: 'Resize 2 images' }).first().click();
    await expect(page.getByTestId('item-result')).toHaveCount(2, { timeout: 30_000 });
    const { bytes } = await download(page, () => page.getByRole('button', { name: /Download all \(2\) as ZIP/ }).click());
    const files = unzipSync(new Uint8Array(bytes));
    expect(Object.keys(files)).toHaveLength(2);
  });

  test('rejects a file that is not an image', async ({ page }) => {
    await page.goto('/tools/resize-image');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
    await expect(page.getByTestId('tool-error')).toContainText('please choose a JPG, PNG, WebP, or HEIC image');
  });
});

test.describe('WebP converters', () => {
  test('WebP to PNG outputs a PNG', async ({ page }) => {
    await page.goto('/tools/webp-to-png');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await expect(page.getByTestId('output-format')).toContainText('PNG');
    const base64 = await page.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 200;
      canvas.height = 120;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#2255aa';
      ctx.fillRect(0, 0, 200, 120);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9));
      return btoa(String.fromCharCode(...new Uint8Array(await blob.arrayBuffer())));
    });
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'pic.webp', mimeType: 'image/webp', buffer: Buffer.from(base64, 'base64') });
    await page.getByRole('button', { name: 'Convert image to PNG' }).first().click();
    await expect(page.getByTestId('item-result')).toBeVisible({ timeout: 30_000 });
    const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download image' }).click());
    expect(name).toMatch(/^pic-\d+kb\.png$/);
    expect(Array.from(bytes.subarray(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  test('JPG to WebP writes a real WebP file', async ({ page }) => {
    await page.goto('/tools/jpg-to-webp');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await expect(page.getByTestId('output-format')).toContainText('WebP');
    await page.getByTestId('tool-file-input').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: createPngBuffer(640, 480, [90, 140, 60], { noise: 30 }),
    });
    await page.getByRole('button', { name: 'Convert image to WebP' }).first().click();
    await expect(page.getByTestId('item-result')).toBeVisible({ timeout: 60_000 });
    const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download image' }).click());
    expect(name).toMatch(/^photo-\d+kb\.webp$/);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(bytes.subarray(8, 12).toString('ascii')).toBe('WEBP');
  });
});

test.describe('Add Watermark', () => {
  test('stamps every page of a PDF and keeps the page count', async ({ page }) => {
    const posted = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.postDataBuffer()?.includes(Buffer.from('%PDF'))) posted.push(request.url());
    });
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'form.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(2) });
    await expect(page.getByTestId('file-list')).toContainText('2 pages');
    await expect(page.getByTestId('watermark-preview').locator('canvas').first()).toBeVisible();
    await expect(page.getByTestId('watermark-canvas')).toHaveCount(1);

    await page.getByTestId('watermark-text').fill('Copy for ABC Bank KYC');
    await page.getByRole('button', { name: 'Add watermark' }).first().click();
    await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 60_000 });
    const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download watermarked file' }).click());
    expect(name).toMatch(/^form-watermarked-\d+kb\.pdf$/);
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(2);
    for (const pdfPage of doc.getPages()) {
      const xobjects = pdfPage.node.Resources().lookup(PDFName.of('XObject'), PDFDict);
      expect(xobjects.keys().length).toBeGreaterThan(0);
    }
    expect(posted).toEqual([]);
  });

  test('stamps a photo and returns a changed PNG', async ({ page }) => {
    const source = createPngBuffer(500, 400, [220, 220, 220]);
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'id.png', mimeType: 'image/png', buffer: source });
    await page.getByRole('button', { name: 'Add watermark' }).first().click();
    await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });
    const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download watermarked file' }).click());
    expect(name).toMatch(/^id-watermarked-\d+kb\.png$/);
    expect(Array.from(bytes.subarray(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect(pngSize(bytes)).toEqual({ width: 500, height: 400 });
    expect(bytes.equals(source)).toBe(false);
  });

  test('keeps the dragged position when opacity changes and works by touch-sized taps', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'id.png', mimeType: 'image/png', buffer: createPngBuffer(400, 400, [250, 250, 250]) });
    const canvas = page.getByTestId('watermark-canvas').first();
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    await page.getByLabel('Tilt the watermark').uncheck();
    await canvas.scrollIntoViewIfNeeded();
    const target = await canvas.boundingBox();
    await page.mouse.click(target.x + target.width * 0.2, target.y + target.height * 0.2);
    const snapshot = () => canvas.evaluate((el) => el.toDataURL());
    const before = await snapshot();
    await page.getByTestId('watermark-opacity').fill('80');
    // Opacity changed the pixels but the mark stays in the top-left quadrant.
    expect(await snapshot()).not.toBe(before);
    const dark = await canvas.evaluate((el) => {
      const ctx = el.getContext('2d');
      const w = el.width;
      const h = el.height;
      const count = (x, y, cw, ch) => {
        const data = ctx.getImageData(x, y, cw, ch).data;
        let n = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i] > data[i + 1] + 30) n += 1;
        return n;
      };
      return { topLeft: count(0, 0, w / 2, h / 2), bottomRight: count(w / 2, h / 2, w / 2, h / 2) };
    });
    expect(dark.topLeft).toBeGreaterThan(0);
    expect(dark.bottomRight).toBe(0);
  });

  test('defaults to single placement and keeps Repeat available', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'id.png', mimeType: 'image/png', buffer: createPngBuffer(400, 400) });
    await expect(page.getByRole('button', { name: 'Single (drag)' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Repeat' }).click();
    await expect(page.getByRole('button', { name: 'Repeat' })).toHaveAttribute('aria-pressed', 'true');
    const canvas = page.getByTestId('watermark-canvas').first();
    const box = await canvas.boundingBox();
    await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.2);
    await expect(page.getByRole('button', { name: 'Repeat' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('asks for feedback after downloading', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'id.png', mimeType: 'image/png', buffer: createPngBuffer(300, 300) });
    await page.getByRole('button', { name: 'Add watermark' }).first().click();
    await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });
    await download(page, () => page.getByRole('button', { name: 'Download watermarked file' }).click());
    await expect(page.getByTestId('download-feedback')).toBeVisible();
    await expect(page.getByTestId('tool-result')).toBeVisible();
  });

  test('previews only the first page of a PDF', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'multi.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(3) });
    await expect(page.getByTestId('watermark-canvas')).toHaveCount(1);
    await expect(page.getByText('added to all 3 pages')).toBeVisible();
  });

  test('fits a phone screen without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'id.png', mimeType: 'image/png', buffer: createPngBuffer(600, 800) });
    await expect(page.getByTestId('watermark-canvas')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('needs some watermark text', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'id.png', mimeType: 'image/png', buffer: createPngBuffer(200, 200) });
    await page.getByTestId('watermark-text').fill('   ');
    await expect(page.getByRole('button', { name: 'Add watermark' }).first()).toBeDisabled();
    await expect(page.getByText('Type some text for the watermark.')).toBeVisible();
  });

  test('rejects a renamed non-PDF', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'fake.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a pdf at all') });
    await expect(page.getByTestId('tool-error')).toContainText('does not look like a valid PDF');
  });
});

import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { createPngBuffer } from './helpers/imageFixtures.js';

const photoPng = { name: 'photo.png', mimeType: 'image/png', buffer: createPngBuffer(900, 1200, [200, 40, 40], { noise: 40 }) };
const signaturePng = { name: 'signature.png', mimeType: 'image/png', buffer: createPngBuffer(800, 300, [20, 20, 20]) };

/** Reads width/height from a JPEG's SOF marker. */
function jpegSize(bytes) {
  let offset = 2;
  while (offset < bytes.length) {
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  throw new Error('No SOF marker found');
}

async function download(page, trigger) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  return fs.readFile(await file.path());
}

function trackUploads(page) {
  const bodies = [];
  page.on('request', (request) => {
    const body = request.postDataBuffer();
    if (body) bodies.push(body);
  });
  const needles = [photoPng.buffer.subarray(0, 64), signaturePng.buffer.subarray(0, 64), Buffer.from([0xff, 0xd8, 0xff])];
  return () => bodies.filter((body) => needles.some((needle) => body.includes(needle)));
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('name & date page crops to the exact size and prints name and date on the photo', async ({ page }) => {
  await page.goto('/tools/add-name-date-on-photo');
  const step = page.locator('main');
  await expect(step.locator('[data-tool-hydrated="true"]')).toBeVisible();

  await step.getByTestId('tool-file-input').setInputFiles(photoPng);
  await expect(step.getByTestId('crop-canvas')).toBeVisible();
  await step.getByLabel('Width (px)').fill('275');
  await step.getByLabel('Height (px)').fill('354');
  await step.getByLabel('Print name & date on photo').check();
  await step.getByLabel('Name', { exact: true }).fill('Asha Rao');
  await step.getByRole('button', { name: /Resize to \d+KB max/ }).click();

  const result = step.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });
  await expect(result).toContainText('275 × 354px');
  const bytes = await download(page, () => result.getByRole('button', { name: 'Download JPG' }).click());
  expect(jpegSize(bytes)).toEqual({ width: 275, height: 354 });

  // Bottom strip should be white with dark text, unlike the red photo above it.
  const pixels = await page.evaluate(async (base64) => {
    const blob = await (await fetch(`data:image/jpeg;base64,${base64}`)).blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const at = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data.slice(0, 3));
    const strip = ctx.getImageData(0, bitmap.height - 60, bitmap.width, 60).data;
    let dark = 0;
    for (let i = 0; i < strip.length; i += 4) if (strip[i] < 80 && strip[i + 1] < 80 && strip[i + 2] < 80) dark += 1;
    return { corner: at(3, bitmap.height - 3), top: at(137, 50), dark };
  }, bytes.toString('base64'));
  expect(Math.min(...pixels.corner)).toBeGreaterThan(220);
  expect(Math.min(...pixels.top)).toBeLessThan(200);
  expect(pixels.dark).toBeGreaterThan(20);
});

test('parent tools open with the ?size= preset selected', async ({ page }) => {
  for (const [path, label] of [
    ['/tools/resize-image-to-kb?size=10', '10KB'],
    ['/tools/resize-image-to-kb?size=30', '30KB'],
    ['/tools/resize-image-to-kb?size=200', '200KB'],
    ['/tools/compress-pdf?size=50', '50KB'],
    ['/tools/compress-pdf?size=100', '100KB'],
    ['/tools/compress-pdf?size=200', '200KB'],
    ['/tools/compress-pdf?size=300', '300KB'],
    ['/tools/compress-pdf?size=500', '500KB'],
  ]) {
    await page.goto(path);
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await expect(page.getByRole('button', { name: label, exact: true }).first()).toHaveAttribute('aria-pressed', 'true');
  }
});

test('add name & date page has the overlay switched on with generic presets', async ({ page }) => {
  await page.goto('/tools/add-name-date-on-photo');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByLabel('Print name & date on photo')).toBeChecked();
  await expect(page.getByRole('button', { name: /Small form photo/ })).toBeVisible();
  await expect(page.locator('a[href^="/resize/"]')).toHaveCount(0);
});

test('photo and signature joiner creates one JPG at the chosen size and KB', async ({ page }) => {
  const uploads = trackUploads(page);
  await page.goto('/tools/photo-signature-joiner');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('photo-input').setInputFiles(photoPng);
  await page.getByTestId('signature-input').setInputFiles(signaturePng);
  await page.getByRole('button', { name: /Photo above signature/ }).click();
  await page.getByRole('button', { name: 'Join photo & signature' }).click();

  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });
  const bytes = await download(page, () => result.getByRole('button', { name: 'Download JPG' }).click());
  expect(jpegSize(bytes)).toEqual({ width: 350, height: 450 });
  expect(bytes.length).toBeLessThanOrEqual(50 * 1024);
  expect(uploads()).toEqual([]);
});

test('passport photo maker exports a 35×45 mm photo and a 4×6 print sheet', async ({ page }) => {
  const uploads = trackUploads(page);
  await page.goto('/tools/passport-size-photo-maker');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByTestId('photo-pixels')).toContainText('413×531px');
  await page.getByTestId('tool-file-input').setInputFiles(photoPng);
  await expect(page.getByTestId('crop-canvas')).toBeVisible();
  await expect(page.getByTestId('sheet-summary')).toContainText('6 photos');

  await page.getByRole('button', { name: /Create photo/ }).click();
  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });
  const photo = await download(page, () => result.getByRole('button', { name: 'Download JPG' }).click());
  expect(jpegSize(photo)).toEqual({ width: 413, height: 531 });
  expect(photo.length).toBeLessThanOrEqual(100 * 1024);

  const sheetJpg = await download(page, () => page.getByRole('button', { name: 'Sheet JPG' }).click());
  expect(jpegSize(sheetJpg)).toEqual({ width: 1200, height: 1800 });

  const sheetPdf = await download(page, () => page.getByRole('button', { name: 'Sheet PDF' }).click());
  const doc = await PDFDocument.load(sheetPdf);
  expect(doc.getPageCount()).toBe(1);
  const { width, height } = doc.getPage(0).getSize();
  expect(Math.round(width)).toBe(288);
  expect(Math.round(height)).toBe(432);
  expect(uploads()).toEqual([]);
});

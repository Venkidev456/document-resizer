import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { unzipSync } from 'fflate';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { createPngBuffer } from './helpers/imageFixtures.js';

/** A4 pages with text plus a grainy photo, so JPEGs are realistically large. */
async function samplePdf(pageCount) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const photo = await doc.embedPng(createPngBuffer(800, 600, [40, 120, 200], { noise: 40 }));
  for (let i = 0; i < pageCount; i += 1) {
    const page = doc.addPage([595.28, 841.89]);
    page.drawText(`Certificate page ${i + 1}`, { x: 60, y: 780, size: 24, font, color: rgb(0, 0, 0) });
    page.drawImage(photo, { x: 60, y: 300, width: 475, height: 356 });
  }
  return Buffer.from(await doc.save());
}

function jpegSize(bytes) {
  let offset = 2;
  while (offset < bytes.length) {
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    offset += 2 + length;
  }
  throw new Error('No SOF marker found');
}

async function download(page, trigger) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  return { bytes: await fs.readFile(await file.path()), name: file.suggestedFilename() };
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('converts selected pages to JPG at 150 DPI and zips them, without uploading', async ({ page }) => {
  test.setTimeout(90_000);
  const pdf = await samplePdf(3);
  const uploads = [];
  page.on('request', (request) => {
    const body = request.postDataBuffer();
    if (body?.includes(Buffer.from('%PDF-'))) uploads.push(request.url());
  });

  await page.goto('/tools/pdf-to-jpg');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'marks.pdf', mimeType: 'application/pdf', buffer: pdf });
  await expect(page.getByTestId('pdf-info')).toContainText('3 pages');

  await page.getByRole('button', { name: 'Choose pages' }).click();
  await page.getByLabel('Page numbers').fill('1, 3');
  await page.getByRole('button', { name: 'Convert 2 pages to JPG' }).click();
  await expect(page.getByTestId('page-image')).toHaveCount(2, { timeout: 60_000 });

  const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download all (2) as ZIP' }).click());
  expect(name).toMatch(/^marks-images-\d+kb\.zip$/);
  const files = unzipSync(new Uint8Array(bytes));
  const entries = Object.keys(files).sort();
  expect(entries.map((file) => file.replace(/-\d+kb/, ''))).toEqual(['marks-page-1.jpg', 'marks-page-3.jpg']);
  expect(jpegSize(Buffer.from(files[entries[0]]))).toEqual({ width: 1240, height: 1754 });
  expect(uploads).toEqual([]);
});

test('?size=100 keeps every JPG under the limit', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/tools/pdf-to-jpg?size=100');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByRole('button', { name: '100KB', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('combobox', { name: 'Resolution' }).selectOption('300');
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'id.pdf', mimeType: 'application/pdf', buffer: await samplePdf(1) });
  await page.getByRole('button', { name: 'Convert 1 page to JPG' }).click();
  await expect(page.getByTestId('page-image')).toHaveCount(1, { timeout: 60_000 });

  const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download JPG' }).click());
  expect(name).toMatch(/^id-page-1-\d+kb\.jpg$/);
  expect(bytes.byteLength).toBeLessThanOrEqual(100 * 1024);
  expect(Array.from(bytes.subarray(0, 3))).toEqual([0xff, 0xd8, 0xff]);
});

test('encodes pages in the image worker, and on the main thread where workers cannot draw', async ({ page }) => {
  test.setTimeout(90_000);
  // pdf.js always runs its own parser worker; any other worker is the image encoder (Turbopack
  // loads it through a generic turbopack-worker script, so it can't be matched by name).
  const workers = [];
  page.on('worker', (worker) => {
    if (!/pdf\.worker/.test(worker.url())) workers.push(worker.url());
  });
  const convertOnePage = async () => {
    await page.goto('/tools/pdf-to-jpg?size=100');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await expect(page.getByRole('button', { name: '100KB', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'id.pdf', mimeType: 'application/pdf', buffer: await samplePdf(1) });
    await page.getByRole('button', { name: 'Convert 1 page to JPG' }).click();
    await expect(page.getByTestId('page-image')).toHaveCount(1, { timeout: 60_000 });
    const { bytes } = await download(page, () => page.getByRole('button', { name: 'Download JPG' }).click());
    expect(bytes.byteLength).toBeLessThanOrEqual(100 * 1024);
    expect(Array.from(bytes.subarray(0, 3))).toEqual([0xff, 0xd8, 0xff]);
  };

  await convertOnePage();
  expect(workers).toHaveLength(1);

  // Without OffscreenCanvas the worker is never started and the page is encoded on the main thread.
  await page.addInitScript(() => {
    delete window.OffscreenCanvas;
  });
  workers.length = 0;
  await convertOnePage();
  expect(workers).toEqual([]);
});

test('validates page ranges and rejects fake PDFs', async ({ page }) => {
  await page.goto('/tools/pdf-to-jpg');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'fake.pdf', mimeType: 'application/pdf', buffer: Buffer.from('nope') });
  await expect(page.getByTestId('tool-error')).toContainText('does not look like a valid PDF');

  await page.getByTestId('tool-file-input').setInputFiles({ name: 'two.pdf', mimeType: 'application/pdf', buffer: await samplePdf(2) });
  await expect(page.getByTestId('pdf-info')).toContainText('2 pages');
  await page.getByRole('button', { name: 'Choose pages' }).click();
  await page.getByLabel('Page numbers').fill('5');
  await expect(page.getByTestId('tool-error')).toContainText('This PDF has 2 pages');
  await expect(page.getByRole('button', { name: /Convert/ })).toBeDisabled();
});

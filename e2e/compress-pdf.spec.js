import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  createCorruptedPdfBuffer,
  createValidPdfBuffer,
  createWrongMagicBytesBuffer,
} from './helpers/pdfFixtures.js';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('compress-pdf page loads with SEO metadata and schema', async ({ page }) => {
  await page.goto('/tools/compress-pdf');

  await expect(page.locator('h1')).toContainText('Compress PDF Online Free');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://www.kbsnap.in/tools/compress-pdf'
  );

  const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent || '{}')['@type'])
  );
  expect(schemaTypes).toEqual(expect.arrayContaining(['SoftwareApplication', 'BreadcrumbList', 'FAQPage']));
});

test('compresses a valid multi-page PDF and downloads a valid result', async ({ page }) => {
  await page.goto('/tools/compress-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();

  const buffer = await createValidPdfBuffer(3);
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'sample.pdf',
    mimeType: 'application/pdf',
    buffer,
  });

  await expect(page.getByText('sample.pdf')).toBeVisible();
  await expect(page.getByText('3 pages')).toBeVisible();

  const targetButton = page.getByRole('button', { name: '100KB', exact: true });
  await targetButton.click();
  await expect(targetButton).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: /Compress to \d+KB/ }).click();

  const result = page.getByTestId('tool-result');
  await expect(result).toBeVisible({ timeout: 30_000 });

  const preview = result.getByTestId('pdf-page-preview');
  await expect(preview.locator('img')).toBeVisible({ timeout: 20_000 });
  await preview.getByRole('button', { name: 'Zoom' }).click();
  await expect(preview.getByRole('button', { name: 'Fit' })).toHaveAttribute('aria-pressed', 'true');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    result.getByRole('button', { name: 'Download PDF' }).click(),
  ]);

  const downloadPath = await download.path();
  expect(downloadPath).toBeTruthy();
  const downloadedBytes = await fs.readFile(downloadPath);
  expect(downloadedBytes.subarray(0, 4).toString()).toBe('%PDF');

  const reparsed = await PDFDocument.load(downloadedBytes);
  expect(reparsed.getPageCount()).toBe(3);
});

test('rejects a file with the wrong extension', async ({ page }) => {
  await page.goto('/tools/compress-pdf');
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('just some notes'),
  });

  await expect(page.getByTestId('tool-error')).toContainText(/please choose a pdf file/i);
});

test('rejects a .pdf-named file whose bytes are not a real PDF', async ({ page }) => {
  await page.goto('/tools/compress-pdf');
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'fake.pdf',
    mimeType: 'application/pdf',
    buffer: createWrongMagicBytesBuffer(),
  });

  await expect(page.getByTestId('tool-error')).toContainText(/does not look like a valid pdf/i);
});

test('rejects a corrupted PDF with an actionable message', async ({ page }) => {
  await page.goto('/tools/compress-pdf');
  const buffer = await createCorruptedPdfBuffer();
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'corrupted.pdf',
    mimeType: 'application/pdf',
    buffer,
  });

  await expect(page.getByTestId('tool-error')).toContainText(/unable to read this pdf/i);
});

test('rejects an oversized PDF before reading its contents', async ({ page }) => {
  await page.goto('/tools/compress-pdf');
  const oversizedPath = path.join(os.tmpdir(), `kbsnap-e2e-huge-${Date.now()}.pdf`);
  await fs.writeFile(oversizedPath, Buffer.alloc(51 * 1024 * 1024, 0));
  try {
    await page.getByTestId('tool-file-input').setInputFiles(oversizedPath);
    await expect(page.getByTestId('tool-error')).toContainText(/larger than 50 ?mb/i);
  } finally {
    await fs.unlink(oversizedPath).catch(() => {});
  }
});

test('never uploads the PDF bytes to any network request', async ({ page }) => {
  const buffer = await createValidPdfBuffer(1);
  const requestBodies = [];
  page.on('request', (request) => {
    const postData = request.postDataBuffer();
    if (postData) requestBodies.push(postData);
  });

  await page.goto('/tools/compress-pdf');
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'private.pdf',
    mimeType: 'application/pdf',
    buffer,
  });
  await page.getByRole('button', { name: '100KB', exact: true }).click();
  await page.getByRole('button', { name: /Compress to \d+KB/ }).click();
  await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });

  const leaked = requestBodies.some((body) => body.includes(buffer));
  expect(leaked).toBe(false);
});

test('keeps text selectable by compressing only embedded photos', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/tools/compress-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();

  // Grainy 1600×1200 JPEG made in the browser, embedded next to real text.
  const jpegBase64 = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(1600, 1200);
    let seed = 7;
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const v = 80 + (seed % 120);
      image.data.set([v, (v * 3) % 256, 255 - v, 255], i);
    }
    ctx.putImageData(image, 0, 0);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.95));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(binary);
  });
  const { StandardFonts } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const photo = await doc.embedJpg(Buffer.from(jpegBase64, 'base64'));
  const pdfPage = doc.addPage([595, 842]);
  pdfPage.drawText('Marksheet 2024 — Roll No 12345', { x: 40, y: 800, size: 16, font });
  pdfPage.drawImage(photo, { x: 40, y: 300, width: 515, height: 386 });
  const buffer = Buffer.from(await doc.save());
  expect(buffer.byteLength).toBeGreaterThan(400 * 1024);

  await page.getByTestId('tool-file-input').setInputFiles({ name: 'marksheet.pdf', mimeType: 'application/pdf', buffer });
  await page.getByRole('button', { name: '300KB', exact: true }).click();
  await page.getByRole('button', { name: /Compress to \d+KB/ }).click();

  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 60_000 });
  await expect(page.getByTestId('compression-mode')).toContainText('Text stays sharp and selectable');
  const [download] = await Promise.all([page.waitForEvent('download'), result.getByRole('button', { name: 'Download PDF' }).click()]);
  const bytes = await fs.readFile(await download.path());
  expect(bytes.byteLength).toBeLessThanOrEqual(300 * 1024);

  const compressed = await PDFDocument.load(bytes);
  const fonts = compressed.context
    .enumerateIndirectObjects()
    .filter(([, object]) => String(object).includes('/BaseFont /Helvetica'));
  expect(fonts.length).toBeGreaterThan(0);
  expect(compressed.getPage(0).getWidth()).toBe(595);
});

test('resets to a clean state after a successful compression', async ({ page }) => {
  await page.goto('/tools/compress-pdf');
  const buffer = await createValidPdfBuffer(1);
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'sample.pdf',
    mimeType: 'application/pdf',
    buffer,
  });
  await page.getByRole('button', { name: '100KB', exact: true }).click();
  await page.getByRole('button', { name: /Compress to \d+KB/ }).click();
  await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });

  await page.getByRole('button', { name: 'Compress another PDF' }).click();
  await expect(page.getByTestId('tool-result')).toHaveCount(0);
  await expect(page.getByTestId('tool-file-input')).toBeVisible();
});

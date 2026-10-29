import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { createPngBuffer } from './helpers/imageFixtures.js';

async function textPdf(sizes, label) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  sizes.forEach((size, i) => doc.addPage(size).drawText(`${label} page ${i + 1}`, { x: 20, y: 40, size: 14, font }));
  return Buffer.from(await doc.save());
}

async function photoPdf(seedColour) {
  const doc = await PDFDocument.create();
  const png = await doc.embedPng(createPngBuffer(1000, 1400, seedColour, { noise: 45 }));
  doc.addPage([595, 842]).drawImage(png, { x: 0, y: 0, width: 595, height: 842 });
  return Buffer.from(await doc.save());
}

async function lockedPdf() {
  const doc = await PDFDocument.create();
  doc.addPage([100, 100]);
  const text = Buffer.from(await doc.save({ useObjectStreams: false })).toString('latin1');
  return Buffer.from(text.replace('trailer\n<<', 'trailer\n<<\n/Encrypt 1 0 R'), 'latin1');
}

async function download(page, trigger) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  return fs.readFile(await file.path());
}

function trackUploads(page) {
  const bodies = [];
  page.on('request', (request) => {
    const body = request.postDataBuffer();
    if (body && (body.includes(Buffer.from('%PDF-')) || body.includes(Buffer.from([0x89, 0x50, 0x4e, 0x47])))) {
      bodies.push(request.url());
    }
  });
  return () => bodies;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('merge PDF page has SEO essentials', async ({ page }) => {
  await page.goto('/tools/merge-pdf');
  await expect(page.locator('h1')).toContainText('Merge PDF');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.kbsnap.in/tools/merge-pdf');
  const types = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent || '{}')['@type'])
  );
  expect(types).toEqual(expect.arrayContaining(['SoftwareApplication', 'BreadcrumbList', 'FAQPage']));
});

test('merges PDFs and an image losslessly in the chosen order', async ({ page }) => {
  const uploads = trackUploads(page);
  await page.goto('/tools/merge-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();

  await page.getByTestId('tool-file-input').setInputFiles([
    { name: 'a.pdf', mimeType: 'application/pdf', buffer: await textPdf([[200, 300], [210, 310]], 'A') },
    { name: 'b.pdf', mimeType: 'application/pdf', buffer: await textPdf([[400, 500]], 'B') },
    { name: 'photo.png', mimeType: 'image/png', buffer: createPngBuffer(600, 400, [30, 90, 200]) },
  ]);
  await expect(page.getByTestId('merge-item')).toHaveCount(3);
  await expect(page.getByTestId('merge-summary')).toContainText('3 files · 4 pages');

  // Put the photo first.
  await page.getByRole('button', { name: 'Move file 3 up' }).click();
  await page.getByRole('button', { name: 'Move file 2 up' }).click();
  await page.getByRole('button', { name: 'Merge 3 files' }).click();

  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });
  await expect(result).toContainText('selectable');
  // Pages were copied unchanged, so there's nothing new to preview.
  await expect(result.getByTestId('pdf-page-preview')).toHaveCount(0);
  const bytes = await download(page, () => result.getByRole('button', { name: 'Download merged PDF' }).click());

  const merged = await PDFDocument.load(bytes);
  const sizes = merged.getPages().map((p) => [Math.round(p.getWidth()), Math.round(p.getHeight())]);
  expect(sizes).toEqual([
    [842, 595], // landscape photo on an A4 page
    [200, 300],
    [210, 310],
    [400, 500],
  ]);
  // Text PDFs keep their font (i.e. pages were copied, not rasterized).
  const fonts = merged.context
    .enumerateIndirectObjects()
    .filter(([, object]) => String(object).includes('/BaseFont /Helvetica'));
  expect(fonts.length).toBeGreaterThan(0);
  expect(uploads()).toEqual([]);
});

test('merge with ?size=200 compresses image-heavy PDFs to fit', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/tools/merge-pdf?size=200');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByRole('button', { name: '200KB', exact: true })).toHaveAttribute('aria-pressed', 'true');

  await page.getByTestId('tool-file-input').setInputFiles([
    { name: 'scan-1.pdf', mimeType: 'application/pdf', buffer: await photoPdf([200, 40, 40]) },
    { name: 'scan-2.pdf', mimeType: 'application/pdf', buffer: await photoPdf([40, 160, 60]) },
  ]);
  await page.getByRole('button', { name: 'Merge 2 files' }).click();

  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 90_000 });
  await expect(result).toContainText('text is no longer selectable');
  await expect(result.getByTestId('pdf-page-preview').locator('img')).toBeVisible({ timeout: 20_000 });
  const bytes = await download(page, () => result.getByRole('button', { name: 'Download merged PDF' }).click());
  expect(bytes.byteLength).toBeLessThanOrEqual(200 * 1024);
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
});

test('rejects password-protected and fake PDFs', async ({ page }) => {
  await page.goto('/tools/merge-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles([
    { name: 'locked.pdf', mimeType: 'application/pdf', buffer: await lockedPdf() },
    { name: 'fake.pdf', mimeType: 'application/pdf', buffer: Buffer.from('definitely not a pdf') },
  ]);
  const error = page.getByTestId('tool-error');
  await expect(error).toContainText('locked.pdf is password protected');
  await expect(error).toContainText('fake.pdf does not look like a valid PDF');
  await expect(page.getByTestId('merge-item')).toHaveCount(0);
});

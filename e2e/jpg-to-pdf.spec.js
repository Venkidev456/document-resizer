import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import fs from 'node:fs/promises';
import { createPngBuffer } from './helpers/imageFixtures.js';

const portrait = { name: 'portrait.png', mimeType: 'image/png', buffer: createPngBuffer(400, 600, [200, 40, 40]) };
const landscape = { name: 'landscape.png', mimeType: 'image/png', buffer: createPngBuffer(600, 400, [40, 160, 60]) };
const square = { name: 'square.png', mimeType: 'image/png', buffer: createPngBuffer(500, 500, [30, 60, 200]) };

async function readDownloadedPdf(page, trigger) {
  const [download] = await Promise.all([page.waitForEvent('download'), trigger()]);
  const bytes = await fs.readFile(await download.path());
  expect(bytes.subarray(0, 4).toString()).toBe('%PDF');
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  return { bytes, doc: await PDFDocument.load(bytes) };
}

function itemNames(page) {
  return page.getByTestId('image-item').locator('p.truncate').allTextContents();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
  await page.goto('/tools/jpg-to-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
});

test('page keeps its canonical URL, single H1, and schema', async ({ page }) => {
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.kbsnap.in/tools/jpg-to-pdf');
  const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent || '{}')['@type'])
  );
  expect(schemaTypes).toEqual(expect.arrayContaining(['SoftwareApplication', 'BreadcrumbList', 'FAQPage']));
});

test('adds multiple images with dimensions, reorders, and removes', async ({ page }) => {
  await page.getByTestId('tool-file-input').setInputFiles([portrait, landscape, square]);
  await expect(page.getByTestId('image-item')).toHaveCount(3);
  await expect(page.getByTestId('image-list')).toContainText('400×600px');
  expect(await itemNames(page)).toEqual(['portrait.png', 'landscape.png', 'square.png']);

  await page.getByRole('button', { name: 'Move page 3 up' }).click();
  expect(await itemNames(page)).toEqual(['portrait.png', 'square.png', 'landscape.png']);

  await page.getByRole('button', { name: 'Move page 1 down' }).click();
  expect(await itemNames(page)).toEqual(['square.png', 'portrait.png', 'landscape.png']);

  await page.getByRole('button', { name: 'Remove page 1' }).click();
  expect(await itemNames(page)).toEqual(['portrait.png', 'landscape.png']);
  await expect(page.getByRole('button', { name: /Create PDF \(2 pages\)/ })).toBeVisible();
});

test('creates an A4 PDF with one page per image in the chosen order and orientation', async ({ page }) => {
  await page.getByTestId('tool-file-input').setInputFiles([portrait, landscape]);
  await expect(page.getByTestId('image-item')).toHaveCount(2);
  await page.getByRole('button', { name: 'Move page 2 up' }).click();
  await page.getByRole('button', { name: 'No limit' }).click();
  await page.getByRole('button', { name: /Create PDF/ }).click();

  const result = page.getByTestId('tool-result');
  await expect(result).toBeVisible({ timeout: 30_000 });
  await expect(result).toContainText('2 pages');

  const { doc } = await readDownloadedPdf(page, () => result.getByRole('button', { name: 'Download PDF' }).click());
  expect(doc.getPageCount()).toBe(2);
  const [first, second] = doc.getPages().map((p) => p.getSize());
  // Landscape image was moved first, so page 1 is landscape A4 and page 2 is portrait A4.
  expect(first.width).toBeCloseTo(841.89, 0);
  expect(first.height).toBeCloseTo(595.28, 0);
  expect(second.width).toBeCloseTo(595.28, 0);
  expect(second.height).toBeCloseTo(841.89, 0);
});

test('"Same as image" pages match image dimensions and aspect ratio', async ({ page }) => {
  await page.getByTestId('tool-file-input').setInputFiles([landscape]);
  await page.getByLabel('Page size').selectOption('image');
  await page.getByLabel('Margin').selectOption('none');
  await page.getByRole('button', { name: /Create PDF/ }).click();
  const result = page.getByTestId('tool-result');
  await expect(result).toBeVisible({ timeout: 30_000 });

  const { doc } = await readDownloadedPdf(page, () => result.getByRole('button', { name: 'Download PDF' }).click());
  const size = doc.getPage(0).getSize();
  expect(size.width).toBeCloseTo(600, 0);
  expect(size.height).toBeCloseTo(400, 0);
});

test('keeps the PDF under a 200KB limit', async ({ page }) => {
  const big = { name: 'big.png', mimeType: 'image/png', buffer: createPngBuffer(1600, 1200) };
  await page.getByTestId('tool-file-input').setInputFiles([big, portrait, landscape]);
  await page.getByRole('button', { name: '200KB' }).click();
  await page.getByRole('button', { name: /Create PDF/ }).click();
  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });

  const { bytes, doc } = await readDownloadedPdf(page, () => result.getByRole('button', { name: 'Download PDF' }).click());
  expect(doc.getPageCount()).toBe(3);
  expect(bytes.length).toBeLessThanOrEqual(200 * 1024);
});

test('?size=50 starts at 50KB and fits a grainy photo by lowering resolution', async ({ page }) => {
  // The 5MB photo keeps WebKit busy; without smooth scrolling the tap can't land mid-scroll.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/tools/jpg-to-pdf?size=50');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByRole('button', { name: '50KB', exact: true })).toHaveAttribute('aria-pressed', 'true');

  const grainy = { name: 'grainy.png', mimeType: 'image/png', buffer: createPngBuffer(1800, 1400, [120, 110, 90], { noise: 60 }) };
  await page.getByTestId('tool-file-input').setInputFiles([grainy]);
  await page.getByRole('button', { name: /Create PDF/ }).click();
  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 60_000 });

  const { bytes, doc } = await readDownloadedPdf(page, () => result.getByRole('button', { name: 'Download PDF' }).click());
  expect(doc.getPageCount()).toBe(1);
  expect(bytes.length).toBeLessThanOrEqual(50 * 1024);
});

test('main page links each size limit to a ?size= preset, not to separate pages', async ({ page }) => {
  for (const kb of [50, 100, 200, 300]) {
    await expect(page.locator(`main a[href="/tools/jpg-to-pdf?size=${kb}#tool"]`).first()).toBeVisible();
  }
  await expect(page.locator('main a[href*="jpg-to-pdf-under-"]')).toHaveCount(0);
});

test('ignores a size that is not on the list and keeps the default', async ({ page }) => {
  await page.goto('/tools/jpg-to-pdf?size=123');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByRole('button', { name: '200KB', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('rejects unsupported and fake image files with clear messages', async ({ page }) => {
  await page.getByTestId('tool-file-input').setInputFiles([
    { name: 'animation.gif', mimeType: 'image/gif', buffer: Buffer.from('GIF89a....') },
    { name: 'fake.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('this is not really a jpeg') },
    portrait,
  ]);
  const error = page.getByTestId('tool-error');
  await expect(error).toContainText('animation.gif: please choose a JPG, PNG, WebP, or HEIC image.');
  await expect(error).toContainText('fake.jpg does not look like a valid image');
  await expect(page.getByTestId('image-item')).toHaveCount(1);
});

test('never uploads image bytes over the network', async ({ page }) => {
  const bodies = [];
  page.on('request', (request) => {
    const body = request.postDataBuffer();
    if (body) bodies.push(body);
  });
  await page.getByTestId('tool-file-input').setInputFiles([portrait]);
  await page.getByRole('button', { name: /Create PDF/ }).click();
  await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });
  const needle = portrait.buffer.subarray(0, 64);
  expect(bodies.some((body) => body.includes(needle))).toBe(false);
});

test('start over clears images and results', async ({ page }) => {
  await page.getByTestId('tool-file-input').setInputFiles([portrait, square]);
  await page.getByRole('button', { name: /Create PDF/ }).click();
  await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByTestId('image-item')).toHaveCount(0);
  await expect(page.getByTestId('tool-result')).toHaveCount(0);
  await expect(page.getByText('Choose images')).toBeVisible();
});

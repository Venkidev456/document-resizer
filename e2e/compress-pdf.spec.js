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
  expect(schemaTypes).toEqual(expect.arrayContaining(['WebApplication', 'BreadcrumbList', 'FAQPage']));
});

test('compresses a valid multi-page PDF and downloads a valid result', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'This Playwright WebKit build lacks OffscreenCanvas; covered by the graceful-degradation test instead.');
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

test('never uploads the PDF bytes to any network request', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'This Playwright WebKit build lacks OffscreenCanvas; covered by the graceful-degradation test instead.');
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

test('resets to a clean state after a successful compression', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'This Playwright WebKit build lacks OffscreenCanvas; covered by the graceful-degradation test instead.');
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

test('shows a graceful message on browsers without OffscreenCanvas support', async ({ page, browserName }) => {
  test.skip(browserName !== 'webkit', 'Only this Playwright WebKit build lacks OffscreenCanvas.');
  await page.goto('/tools/compress-pdf');
  const buffer = await createValidPdfBuffer(1);
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'sample.pdf',
    mimeType: 'application/pdf',
    buffer,
  });
  // Upload/validation work regardless of OffscreenCanvas support — only actual processing needs it.
  await expect(page.getByText('sample.pdf')).toBeVisible();
  await page.getByRole('button', { name: '100KB', exact: true }).click();
  await page.getByRole('button', { name: /Compress to \d+KB/ }).click();
  await expect(page.getByTestId('tool-error')).toContainText(/doesn.t support/i);
});

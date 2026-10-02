import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { unzipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';

async function widthsPdf(widths) {
  const doc = await PDFDocument.create();
  widths.forEach((w) => doc.addPage([w, 500]));
  return Buffer.from(await doc.save());
}

const widthsOf = async (bytes) => (await PDFDocument.load(bytes)).getPages().map((page) => page.getWidth());

async function download(page, trigger) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  return { bytes: await fs.readFile(await file.path()), name: file.suggestedFilename() };
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('extracts chosen pages into one PDF', async ({ page }) => {
  await page.goto('/tools/split-pdf');
  await expect(page.locator('h1')).toContainText('Split PDF');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'docs.pdf',
    mimeType: 'application/pdf',
    buffer: await widthsPdf([100, 200, 300, 400, 500]),
  });
  await expect(page.getByTestId('pdf-info')).toContainText('5 pages');

  await page.getByLabel('Pages to keep').fill('2, 4-5');
  await expect(page.getByTestId('split-plan')).toContainText('Creates 1 PDF');
  await page.getByRole('button', { name: 'Split PDF' }).click();
  const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download PDF' }).click());
  expect(name).toMatch(/^docs-pages-2-4-5-\d+kb\.pdf$/);
  expect(await widthsOf(bytes)).toEqual([200, 400, 500]);
});

test('splits every 2 pages and downloads a ZIP', async ({ page }) => {
  await page.goto('/tools/split-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'docs.pdf',
    mimeType: 'application/pdf',
    buffer: await widthsPdf([100, 200, 300, 400, 500]),
  });
  await page.getByRole('button', { name: 'Every N pages' }).click();
  await page.getByLabel('Pages per file').fill('2');
  await page.getByRole('button', { name: 'Split PDF' }).click();
  await expect(page.getByTestId('split-part')).toHaveCount(3);

  const { bytes } = await download(page, () => page.getByRole('button', { name: 'Download all (3) as ZIP' }).click());
  const files = unzipSync(new Uint8Array(bytes));
  const entries = Object.keys(files);
  expect(entries.map((file) => file.replace(/-\d+kb/, '')).sort()).toEqual(['docs-page-5.pdf', 'docs-pages-1-2.pdf', 'docs-pages-3-4.pdf']);
  expect(await widthsOf(files[entries.find((file) => file.startsWith('docs-pages-3-4-'))])).toEqual([300, 400]);
});

test('shows range errors and rejects non-PDF files', async ({ page }) => {
  await page.goto('/tools/split-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from([0xff, 0xd8, 0xff, 0]) });
  await expect(page.getByTestId('tool-error')).toContainText('is not a PDF');

  await page.getByTestId('tool-file-input').setInputFiles({ name: 'two.pdf', mimeType: 'application/pdf', buffer: await widthsPdf([100, 200]) });
  await page.getByRole('button', { name: 'Custom ranges' }).click();
  await page.getByLabel('Ranges (one file each)').fill('1, 3');
  await expect(page.getByTestId('tool-error')).toContainText('This PDF has 2 pages');
  await expect(page.getByRole('button', { name: 'Split PDF' })).toBeDisabled();
});

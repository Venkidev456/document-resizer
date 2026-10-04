import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { PDFDocument, PDFRawStream, decodePDFRawStream } from 'pdf-lib';

// Organize PDF, Rotate PDF and Add Page Numbers: the saved PDF has the pages, order, rotation and
// numbers the user chose.

async function widthsPdf(widths) {
  const doc = await PDFDocument.create();
  widths.forEach((w) => doc.addPage([w, 500]));
  return { name: 'docs.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) };
}

async function download(page, name) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name, exact: true }).click()]);
  return { doc: await PDFDocument.load(await fs.readFile(await file.path())), fileName: file.suggestedFilename() };
}

/** Every decoded content stream in the PDF, for finding drawn text. */
function contentText(doc) {
  const chunks = [];
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    if (object instanceof PDFRawStream) {
      try {
        chunks.push(Buffer.from(decodePDFRawStream(object).decode()).toString('latin1'));
      } catch {
        // Not a decodable stream (e.g. an image filter pdf-lib doesn't handle).
      }
    }
  }
  return chunks.join('\n').toUpperCase();
}
const hex = (text) => Buffer.from(text, 'latin1').toString('hex').toUpperCase();

async function open(page, path, files) {
  await page.goto(path);
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles(files);
  await expect(page.getByTestId('pdf-info')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('Organize PDF reorders, removes and rotates pages', async ({ page }) => {
  await open(page, '/tools/organize-pdf', await widthsPdf([100, 200, 300, 400]));
  await expect(page.getByTestId('page-card')).toHaveCount(4);
  await expect(page.getByTestId('page-card').locator('img')).toHaveCount(4);

  await page.getByRole('button', { name: 'Move page 3 earlier' }).click();
  await page.getByRole('button', { name: 'Remove page 2' }).click();
  await page.getByRole('button', { name: 'Rotate page 4 right' }).click();
  await expect(page.getByTestId('organize-status')).toContainText('3 of 4 pages');

  await page.getByRole('button', { name: 'Save PDF', exact: true }).click();
  const { doc, fileName } = await download(page, 'Download PDF');
  expect(fileName).toMatch(/^docs-organized-\d+kb\.pdf$/);
  expect(doc.getPages().map((p) => p.getWidth())).toEqual([100, 300, 400]);
  expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([0, 0, 90]);
});

test('Organize PDF needs at least one page and can restore a removed one', async ({ page }) => {
  await open(page, '/tools/organize-pdf', await widthsPdf([100]));
  await page.getByRole('button', { name: 'Remove page 1' }).click();
  await expect(page.getByText('Keep at least one page.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save PDF', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Restore page 1' }).click();
  await expect(page.getByRole('button', { name: 'Save PDF', exact: true })).toBeEnabled();
});

test('Rotate PDF turns all pages and single pages', async ({ page }) => {
  await open(page, '/tools/rotate-pdf', await widthsPdf([100, 200, 300]));
  await expect(page.getByRole('button', { name: /^Move page/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'All right' }).click();
  await page.getByRole('button', { name: 'Rotate page 1 right' }).click();
  await page.getByRole('button', { name: 'Rotate page 3 left' }).click();

  await page.getByRole('button', { name: 'Save rotated PDF', exact: true }).click();
  const { doc, fileName } = await download(page, 'Download PDF');
  expect(fileName).toMatch(/^docs-rotated-\d+kb\.pdf$/);
  expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([180, 90, 0]);
});

test('Add Page Numbers stamps the chosen style and skips the cover', async ({ page }) => {
  await open(page, '/tools/add-page-numbers', await widthsPdf([300, 300, 300]));
  await page.getByLabel('Style').selectOption({ label: 'Page 1 of 10' });
  await page.getByLabel("Don't number the first page (cover)").check();
  await expect(page.getByTestId('page-number-example')).toContainText('Page 1 of 2');

  await page.getByRole('button', { name: 'Add page numbers', exact: true }).click();
  const preview = page.getByTestId('pdf-page-preview');
  await expect(preview).toContainText('Page 2 preview');
  await expect(preview.locator('img')).toBeVisible();
  const { doc, fileName } = await download(page, 'Download numbered PDF');
  expect(fileName).toMatch(/^docs-numbered-\d+kb\.pdf$/);
  expect(doc.getPageCount()).toBe(3);
  const text = contentText(doc);
  expect(text).toContain(hex('Page 1 of 2'));
  expect(text).toContain(hex('Page 2 of 2'));
  expect(text).not.toContain(hex('Page 3'));
});

test('Add Page Numbers rejects an invalid start number', async ({ page }) => {
  await open(page, '/tools/add-page-numbers', await widthsPdf([300, 300]));
  await page.getByLabel('Start at').fill('-3');
  await expect(page.getByTestId('tool-error')).toContainText('Start at a whole number');
  await expect(page.getByRole('button', { name: 'Add page numbers', exact: true })).toBeDisabled();
});

test('PDF to PNG opens with PNG selected and saves PNG pages', async ({ page }) => {
  await page.goto('/tools/pdf-to-png');
  await expect(page.locator('h1')).toContainText('PDF to PNG');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByLabel('Format')).toHaveValue('png');
  await page.getByTestId('tool-file-input').setInputFiles(await widthsPdf([300]));
  await page.getByRole('button', { name: 'Convert 1 page to PNG', exact: true }).click();
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG', exact: true }).click()]);
  expect(file.suggestedFilename()).toMatch(/\.png$/);
});

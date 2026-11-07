import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { unzipSync } from 'fflate';
import { makeTiff } from './helpers/tiffFixtures.js';

const TIFF_MAGIC = Buffer.from([0x49, 0x49, 0x2a, 0x00]);

function gradient(x, y) {
  return [(x * 3) % 256, (y * 5) % 256, 120, 255];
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

test('converts a multi-page TIFF to JPGs and zips them, without uploading', async ({ page }) => {
  test.setTimeout(90_000);
  const tiff = Buffer.from(
    makeTiff({
      pages: [
        { width: 320, height: 200, pixel: gradient },
        { width: 200, height: 300, pixel: gradient },
      ],
    }),
  );
  const uploads = [];
  page.on('request', (request) => {
    const body = request.postDataBuffer();
    if (body?.includes(TIFF_MAGIC)) uploads.push(request.url());
  });

  await page.goto('/tools/tiff-to-jpg');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'scan.tif', mimeType: 'image/tiff', buffer: tiff });
  await expect(page.getByTestId('tiff-info')).toContainText('2 pages');

  await page.getByRole('button', { name: 'Convert 2 pages to JPG' }).click();
  await expect(page.getByTestId('page-image')).toHaveCount(2, { timeout: 60_000 });
  await expect(page.getByTestId('result-summary')).toBeVisible();

  const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download all (2) as ZIP' }).click());
  expect(name).toMatch(/^scan-jpg.*\.zip$/);
  const files = unzipSync(new Uint8Array(bytes));
  const entries = Object.keys(files).sort();
  expect(entries).toHaveLength(2);
  expect(entries[0]).toMatch(/^scan-page-1.*\.jpg$/);
  expect(entries[1]).toMatch(/^scan-page-2.*\.jpg$/);
  expect(jpegSize(Buffer.from(files[entries[0]]))).toEqual({ width: 320, height: 200 });
  expect(jpegSize(Buffer.from(files[entries[1]]))).toEqual({ width: 200, height: 300 });
  expect(uploads).toEqual([]);
});

test('converts a single-page TIFF to PNG', async ({ page }) => {
  test.setTimeout(60_000);
  const tiff = Buffer.from(makeTiff({ pages: [{ width: 64, height: 48, channels: 4, pixel: () => [10, 200, 30, 128] }] }));
  await page.goto('/tools/tiff-to-jpg');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'logo.tiff', mimeType: 'image/tiff', buffer: tiff });
  await expect(page.getByTestId('tiff-info')).toContainText('1 page');
  await page.getByRole('button', { name: 'PNG', exact: true }).click();
  await page.getByRole('button', { name: 'Convert 1 page to PNG' }).click();
  await expect(page.getByTestId('page-image')).toHaveCount(1, { timeout: 30_000 });

  const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download PNG', exact: true }).click());
  expect(name).toMatch(/^logo.*\.png$/);
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG');
  expect(bytes.readUInt32BE(16)).toBe(64);
  expect(bytes.readUInt32BE(20)).toBe(48);
});

test('explains when the file is not a TIFF', async ({ page }) => {
  await page.goto('/tools/tiff-to-jpg');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'photo.tif', mimeType: 'image/tiff', buffer: png });
  await expect(page.getByTestId('tool-error')).toContainText('not a TIFF image');
  await expect(page.getByTestId('page-image')).toHaveCount(0);
});

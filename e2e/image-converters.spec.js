import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { unzipSync } from 'fflate';
import { createPngBuffer } from './helpers/imageFixtures.js';

async function download(page, trigger) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  return { bytes: await fs.readFile(await file.path()), name: file.suggestedFilename() };
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('PNG to JPG converts a batch and keeps file names', async ({ page }) => {
  await page.goto('/tools/png-to-jpg');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByTestId('output-format')).toContainText('JPG');
  await page.getByTestId('tool-file-input').setInputFiles([
    { name: 'scan.png', mimeType: 'image/png', buffer: createPngBuffer(900, 700, [30, 90, 200], { noise: 30 }) },
    { name: 'shot.png', mimeType: 'image/png', buffer: createPngBuffer(600, 400, [200, 200, 200]) },
  ]);
  await page.getByRole('button', { name: 'Convert 2 images to JPG' }).click();
  await expect(page.getByTestId('item-result')).toHaveCount(2, { timeout: 30_000 });

  const { bytes, name } = await download(page, () => page.getByRole('button', { name: /Download all \(2\) as ZIP/ }).click());
  expect(name).toMatch(/^converted-images-\d+kb\.zip$/);
  const files = unzipSync(new Uint8Array(bytes));
  expect(Object.keys(files).sort().map((file) => file.replace(/-\d+kb/, ''))).toEqual(['scan.jpg', 'shot.jpg']);
  for (const data of Object.values(files)) expect(Array.from(data.subarray(0, 3))).toEqual([0xff, 0xd8, 0xff]);
});

test('JPG to PNG outputs a PNG', async ({ page }) => {
  await page.goto('/tools/jpg-to-png');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  const jpegBase64 = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#3366cc';
    ctx.fillRect(0, 0, 320, 240);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
    const buffer = new Uint8Array(await blob.arrayBuffer());
    return btoa(String.fromCharCode(...buffer));
  });
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(jpegBase64, 'base64') });
  await page.getByRole('button', { name: 'Convert image to PNG' }).click();
  await expect(page.getByTestId('item-result')).toBeVisible({ timeout: 30_000 });

  const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download image' }).click());
  expect(name).toMatch(/^photo-\d+kb\.png$/);
  expect(Array.from(bytes.subarray(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
});

test('HEIC to JPG with ?size=50 starts in max-size mode at 50KB', async ({ page }) => {
  await page.goto('/tools/heic-to-jpg?size=50');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Max file size' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '50KB', exact: true })).toHaveAttribute('aria-pressed', 'true');

  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'phone.png',
    mimeType: 'image/png',
    buffer: createPngBuffer(1200, 1600, [180, 120, 90], { noise: 40 }),
  });
  await page.getByRole('button', { name: 'Convert image to JPG' }).click();
  await expect(page.getByTestId('item-result')).toBeVisible({ timeout: 30_000 });
  const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download image' }).click());
  expect(name).toMatch(/^phone-\d+kb\.jpg$/);
  expect(bytes.byteLength).toBeLessThanOrEqual(50 * 1024);
});

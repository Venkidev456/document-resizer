import { expect, test } from '@playwright/test';
import { createPngBuffer } from './helpers/imageFixtures.js';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

async function decodeDownload(page, download) {
  const bytes = [...(await (await download.createReadStream()).toArray()).reduce((all, chunk) => Buffer.concat([all, chunk]), Buffer.alloc(0))];
  return page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)], { type: 'image/jpeg' }));
    return { width: bitmap.width, height: bitmap.height, size: data.length };
  }, bytes);
}

test('small signature still meets a 10KB minimum without changing its pixel size', async ({ page }) => {
  await page.goto('/tools/signature-resize?min=10&max=20');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByTestId('min-kb-note')).toContainText('10KB');
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'signature.png',
    mimeType: 'image/png',
    buffer: createPngBuffer(600, 260, [250, 250, 250]),
  });
  await expect(page.getByTestId('crop-canvas')).toBeVisible();
  await page.getByRole('button', { name: /^Resize to/ }).click();

  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download');
  await expect(result).toContainText('140 × 60px');

  const [download] = await Promise.all([page.waitForEvent('download'), result.getByRole('button', { name: 'Download JPG' }).click()]);
  const decoded = await decodeDownload(page, download);
  expect(decoded).toMatchObject({ width: 140, height: 60 });
  expect(decoded.size).toBeGreaterThanOrEqual(10 * 1024);
  expect(decoded.size).toBeLessThanOrEqual(20 * 1024);
});

test('KB page shrinks a large photo to fit 20KB instead of failing', async ({ page }) => {
  await page.goto('/tools/resize-image-to-kb?size=20');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByRole('button', { name: '20KB', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'photo.png',
    mimeType: 'image/png',
    buffer: createPngBuffer(2400, 1800, [120, 90, 60], { noise: 40 }),
  });
  await expect(page.getByTestId('crop-canvas')).toBeVisible();
  await expect(page.getByLabel('Width (px)')).toHaveValue('2400');
  await page.getByRole('button', { name: /^Resize to/ }).click();

  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });
  await expect(result).toContainText(/Reduced to \d+×\d+px so it fits 20KB/);

  const [download] = await Promise.all([page.waitForEvent('download'), result.getByRole('button', { name: 'Download JPG' }).click()]);
  const decoded = await decodeDownload(page, download);
  expect(decoded.size).toBeLessThanOrEqual(20 * 1024);
  expect(decoded.width / decoded.height).toBeCloseTo(2400 / 1800, 1);
});

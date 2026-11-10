import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { makeGif } from './helpers/gifFixtures.js';

const SIZE = 160;
const palette = Array.from({ length: 256 }, (_, i) => [i, (i * 7) % 256, 255 - i]);

/** A busy 256-colour animation, so there is something for the compressor to remove. */
function sampleGif(frameCount = 6) {
  const frames = Array.from({ length: frameCount }, (_, f) => {
    const pixels = new Uint8Array(SIZE * SIZE);
    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) pixels[y * SIZE + x] = (x + y * 3 + f * 11 + ((x * y) % 7)) % 256;
    }
    return { width: SIZE, height: SIZE, pixels, delay: 80 };
  });
  return Buffer.from(makeGif({ width: SIZE, height: SIZE, palette, frames, loop: 0 }));
}

async function download(page, trigger) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  return { bytes: await fs.readFile(await file.path()), name: file.suggestedFilename() };
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('compresses an animated GIF at half size, without uploading', async ({ page }) => {
  test.setTimeout(90_000);
  const gif = sampleGif();
  const uploads = [];
  page.on('request', (request) => {
    const body = request.postDataBuffer();
    if (body?.includes(Buffer.from('GIF89a'))) uploads.push(request.url());
  });

  await page.goto('/tools/gif-compressor');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'loop.gif', mimeType: 'image/gif', buffer: gif });
  await expect(page.getByTestId('gif-info')).toContainText(`${SIZE}×${SIZE}px · 6 frames`);

  await page.getByRole('combobox', { name: 'Size' }).selectOption('0.5');
  await expect(page.getByTestId('gif-plan')).toContainText(`${SIZE / 2}×${SIZE / 2}px`);
  await page.getByRole('button', { name: 'Compress GIF' }).first().click();
  await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('result-summary')).toBeVisible();

  const { bytes, name } = await download(page, () => page.getByRole('button', { name: /^Download GIF/ }).click());
  expect(name).toMatch(/^loop-compressed.*\.gif$/);
  expect(bytes.subarray(0, 6).toString('latin1')).toBe('GIF89a');
  expect(bytes.readUInt16LE(6)).toBe(SIZE / 2);
  expect(bytes.readUInt16LE(8)).toBe(SIZE / 2);
  expect(bytes.includes(Buffer.from('NETSCAPE2.0'))).toBe(true);
  expect(bytes.byteLength).toBeLessThan(gif.byteLength);
  expect(uploads).toEqual([]);
});

test('explains when a renamed file is not really a GIF', async ({ page }) => {
  await page.goto('/tools/gif-compressor');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBPVP8 '), Buffer.alloc(8)]);
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'funny.gif', mimeType: 'image/gif', buffer: webp });
  await expect(page.getByTestId('tool-error')).toContainText(/WebP/i);
  await expect(page.getByTestId('tool-result')).toHaveCount(0);
});

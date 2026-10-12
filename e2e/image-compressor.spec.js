import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { unzipSync } from 'fflate';
import { createPngBuffer } from './helpers/imageFixtures.js';

const photos = [
  { name: 'beach.png', mimeType: 'image/png', buffer: createPngBuffer(1200, 900, [40, 120, 200], { noise: 40 }) },
  { name: 'forest.png', mimeType: 'image/png', buffer: createPngBuffer(900, 1200, [30, 160, 60], { noise: 40 }) },
  { name: 'beach.png', mimeType: 'image/png', buffer: createPngBuffer(1000, 1000, [200, 60, 60], { noise: 40 }) },
];

async function download(page, trigger) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  return { bytes: await fs.readFile(await file.path()), name: file.suggestedFilename() };
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('image compressor page has SEO essentials and the trust block', async ({ page }) => {
  await page.goto('/tools/image-compressor');
  await expect(page.locator('h1')).toContainText('Compress Images Online');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.kbsnap.in/tools/image-compressor');
  const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent || '{}')['@type'])
  );
  expect(schemaTypes).toEqual(expect.arrayContaining(['SoftwareApplication', 'BreadcrumbList', 'FAQPage']));
  await expect(page.getByTestId('trust-block')).toContainText('not affiliated');
});

test('compresses a batch under the KB limit, locally, and downloads a ZIP', async ({ page, browserName }) => {
  test.setTimeout(90_000);
  const uploads = [];
  const wasm = [];
  const workers = [];
  page.on('worker', (worker) => workers.push(worker.url()));
  page.on('request', (request) => {
    if (request.url().includes('mozjpeg_enc') && request.url().endsWith('.wasm')) wasm.push(request.url());
    const body = request.postDataBuffer();
    if (body && photos.some((p) => body.includes(p.buffer.subarray(0, 64)))) uploads.push(request.url());
  });

  await page.goto('/tools/image-compressor');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByRole('button', { name: '50KB', exact: true }).click();
  await page.getByLabel('Output format').selectOption('jpeg');
  await page.getByTestId('tool-file-input').setInputFiles(photos);
  await expect(page.getByTestId('image-item')).toHaveCount(3);

  await page.getByRole('button', { name: 'Compress 3 images' }).click();
  await expect(page.getByTestId('item-result')).toHaveCount(3, { timeout: 60_000 });
  await expect(page.getByTestId('result-summary')).toContainText('3 images');
  await expect(page.getByTestId('before-after')).toBeVisible();

  const { bytes, name } = await download(page, () =>
    page.getByRole('button', { name: /Download all \(3\) as ZIP/ }).click()
  );
  expect(name).toMatch(/^compressed-images-\d+kb\.zip$/);
  const files = unzipSync(new Uint8Array(bytes));
  expect(Object.keys(files).every((file) => /-\d+kb(?: \(\d+\))?\.jpg$/.test(file))).toBe(true);
  expect(Object.keys(files).map((file) => file.replace(/-\d+kb(?: \(\d+\))?/, '')).sort()).toEqual([
    'beach-compressed.jpg',
    'beach-compressed.jpg',
    'forest-compressed.jpg',
  ]);
  for (const data of Object.values(files)) {
    expect(Array.from(data.subarray(0, 3))).toEqual([0xff, 0xd8, 0xff]);
    expect(data.byteLength).toBeLessThanOrEqual(50 * 1024);
    expect(data.byteLength).toBeGreaterThan(20 * 1024);
  }

  expect(uploads).toEqual([]);
  // Playwright's WebKit has no OffscreenCanvas, so it uses the main-thread fallback.
  if (browserName === 'chromium') {
    expect(workers.length).toBeGreaterThan(0);
  } else {
    expect(wasm.length).toBeGreaterThan(0);
  }
});

test('quality mode keeps PNG as PNG and never returns a bigger file', async ({ page }) => {
  // A flat-colour PNG is already tiny; re-encoding can only grow it.
  const flat = { name: 'flat.png', mimeType: 'image/png', buffer: createPngBuffer(400, 300, [10, 10, 10]) };
  await page.goto('/tools/image-compressor');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByRole('button', { name: 'Quality', exact: true }).click();
  await page.getByTestId('tool-file-input').setInputFiles(flat);
  await page.getByRole('button', { name: 'Compress image' }).click();

  const result = page.getByTestId('item-result');
  await expect(result).toBeVisible({ timeout: 30_000 });
  const { bytes, name } = await download(page, () => page.getByRole('button', { name: 'Download image' }).click());
  expect(name).toMatch(/^flat-compressed-\d+kb\.png$/);
  expect(bytes.byteLength).toBeLessThanOrEqual(flat.buffer.byteLength);
});

test('rejects non-image files with a clear message', async ({ page }) => {
  await page.goto('/tools/image-compressor');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'notes.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from('this is not really an image'),
  });
  await expect(page.getByTestId('tool-error')).toContainText('does not look like a valid image');
});

import { expect, test } from '@playwright/test';
import { createPngBuffer } from './helpers/imageFixtures.js';

/** Draws a JPEG in the browser: white background with a dark box at the given position. */
async function makeJpeg(page, { width, height, box }) {
  const base64 = await page.evaluate(async ({ width, height, box }) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#111111';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }, { width, height, box });
  return Buffer.from(base64, 'base64');
}

async function openChecker(page) {
  await page.goto('/tools/photo-size-checker');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
}

test('flags a PNG renamed to .jpg and links the converter', async ({ page }) => {
  await openChecker(page);
  await page.getByTestId('checker-file-input').setInputFiles({
    name: 'photo.jpg',
    mimeType: 'image/jpeg',
    buffer: createPngBuffer(200, 230),
  });

  const result = page.getByTestId('checker-result');
  await expect(result).toHaveAttribute('data-level', 'fail');
  await expect(page.getByTestId('upload-check-format')).toHaveAttribute('data-level', 'fail');
  await expect(page.getByTestId('upload-check-format').getByRole('link')).toHaveAttribute('href', '/tools/png-to-jpg');
});

test('passes a JPG with the size and pixels typed from the form, without uploading it', async ({ page }) => {
  const sent = [];
  page.on('request', (request) => {
    const body = request.postDataBuffer();
    if (body?.includes(Buffer.from([0xff, 0xd8, 0xff]))) sent.push(request.url());
  });

  await openChecker(page);
  const jpeg = await makeJpeg(page, { width: 200, height: 230, box: { x: 50, y: 50, w: 100, h: 130 } });
  await page.getByTestId('checker-min-kb').fill('');
  await page.getByTestId('checker-max-kb').fill('50');
  await page.getByTestId('checker-width').fill('200');
  await page.getByTestId('checker-height').fill('230');
  await page.getByTestId('checker-file-input').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: jpeg });

  await expect(page.getByTestId('checker-result')).toHaveAttribute('data-level', 'pass');
  await expect(page.getByTestId('upload-check-format')).toHaveAttribute('data-level', 'pass');
  await expect(page.getByTestId('upload-check-size')).toHaveAttribute('data-level', 'pass');
  await expect(page.getByTestId('upload-check-dimensions')).toHaveAttribute('data-level', 'pass');

  await page.getByTestId('checker-width').fill('300');
  await expect(page.getByTestId('upload-check-dimensions')).toHaveAttribute('data-level', 'fail');
  expect(sent).toEqual([]);
});

test('warns when a signature sits small in a wide white box', async ({ page }) => {
  await openChecker(page);
  const jpeg = await makeJpeg(page, { width: 600, height: 200, box: { x: 270, y: 90, w: 60, h: 20 } });
  await page.getByRole('radio', { name: 'Signature' }).check();
  await page.getByTestId('checker-file-input').setInputFiles({ name: 'sign.jpg', mimeType: 'image/jpeg', buffer: jpeg });

  await expect(page.getByTestId('upload-check-signature-fill')).toHaveAttribute('data-level', 'warn');
});

test('verified exam presets show the official rule and its source', async ({ page }) => {
  await openChecker(page);
  await page.getByTestId('checker-preset').selectOption('ibps-photo');
  const rule = page.getByTestId('checker-official-rule');
  await expect(rule).toContainText('200×230');
  await expect(rule.getByRole('link', { name: 'the official notice' })).toHaveAttribute('href', /^https:\/\/www\.ibps\.in\//);
  await expect(page.locator('option[value="ssc-cgl-photo"]')).toHaveCount(0);
});

test('checker page is indexable and listed in the sitemap', async ({ page, request }) => {
  await page.goto('/tools/photo-size-checker');
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.kbsnap.in/tools/photo-size-checker');
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).toContain('https://www.kbsnap.in/tools/photo-size-checker</loc>');
});

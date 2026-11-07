import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { createPngBuffer, createSplitPngBuffer } from './helpers/imageFixtures.js';
import { createValidPdfBuffer } from './helpers/pdfFixtures.js';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

// Left half red, right half blue: a horizontal flip swaps the two sides.
const splitPhoto = { name: 'selfie.png', mimeType: 'image/png', buffer: createSplitPngBuffer(400, 400) };

async function downloadBytes(page, trigger) {
  const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
  return [...(await fs.readFile(await file.path()))];
}

/** Which colour (red or blue) dominates the left and right edges of a downloaded JPG. */
function sides(page, bytes) {
  return page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)], { type: 'image/jpeg' }));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const colourAt = (fx) => {
      const [r, , b] = ctx.getImageData(Math.round(bitmap.width * fx), Math.round(bitmap.height / 2), 1, 1).data;
      return r > b ? 'red' : 'blue';
    };
    return { left: colourAt(0.1), right: colourAt(0.9) };
  }, bytes);
}

test.describe('Mirror a flipped photo', () => {
  test('resize to KB flips the output and Reset turns Mirror off', async ({ page }) => {
    await page.goto('/tools/resize-image-to-kb');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles(splitPhoto);
    await expect(page.getByTestId('crop-canvas')).toBeVisible();
    const mirror = page.getByTestId('mirror-button');
    await expect(mirror).toHaveAttribute('aria-pressed', 'false');

    const result = page.getByTestId('tool-result');
    await page.getByRole('button', { name: /^Resize to \d+KB max$/ }).click();
    await expect(result).toContainText('Ready to download', { timeout: 30_000 });
    const plain = await downloadBytes(page, () => result.getByRole('button', { name: 'Download JPG' }).click());
    expect(await sides(page, plain)).toEqual({ left: 'red', right: 'blue' });

    await mirror.click();
    await expect(mirror).toHaveAttribute('aria-pressed', 'true');
    // Changing the edit clears the old result so a stale file can't be downloaded.
    await expect(result).toHaveCount(0);
    await page.getByRole('button', { name: /^Resize to \d+KB max$/ }).click();
    await expect(result).toContainText('Ready to download', { timeout: 30_000 });
    const flipped = await downloadBytes(page, () => result.getByRole('button', { name: 'Download JPG' }).click());
    expect(await sides(page, flipped)).toEqual({ left: 'blue', right: 'red' });

    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await expect(mirror).toHaveAttribute('aria-pressed', 'false');
  });

  test('passport photo maker mirrors the photo and offers the tip', async ({ page }) => {
    await page.goto('/tools/passport-size-photo-maker');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles(splitPhoto);
    await expect(page.getByTestId('crop-canvas')).toBeVisible();
    await expect(page.getByText('Use Mirror if the photo looks flipped')).toBeVisible();
    await page.getByTestId('mirror-button').click();
    await expect(page.getByTestId('mirror-button')).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: /Create photo/ }).click();
    const result = page.getByTestId('tool-result');
    await expect(result).toContainText('Ready to download', { timeout: 30_000 });
    const photo = await downloadBytes(page, () => result.getByRole('button', { name: 'Download JPG' }).click());
    expect(await sides(page, photo)).toEqual({ left: 'blue', right: 'red' });
  });

  test('passport page answers the flipped selfie question in its FAQ schema', async ({ page }) => {
    await page.goto('/tools/passport-size-photo-maker');
    const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
    const faq = schemas.map((text) => JSON.parse(text)).find((data) => data['@type'] === 'FAQPage');
    expect(faq.mainEntity.map((entry) => entry.name)).toContain('My selfie looks flipped. Can I fix it?');
  });

  test('signature resize has no Mirror button', async ({ page }) => {
    await page.goto('/tools/signature-resize');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'sign.png', mimeType: 'image/png', buffer: createPngBuffer(600, 260, [250, 250, 250]) });
    await expect(page.getByTestId('crop-canvas')).toBeVisible();
    await expect(page.getByRole('button', { name: /Rotate/ })).toBeVisible();
    await expect(page.getByTestId('mirror-button')).toHaveCount(0);
  });
});

test.describe('Watermark preview navigation', () => {
  const canvasSnapshot = (page) => page.getByTestId('watermark-canvas').evaluate((el) => el.toDataURL());

  test('steps through every page of a PDF with one preview canvas', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'multi.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(3) });
    const label = page.getByTestId('watermark-preview-page');
    const previous = page.getByRole('button', { name: 'Previous page' });
    const next = page.getByRole('button', { name: 'Next page' });
    await expect(label).toHaveText('Page 1 of 3');
    await expect(previous).toBeDisabled();
    await expect(page.getByTestId('watermark-canvas')).toBeVisible();
    await expect(page.getByText('added to all 3 pages')).toBeVisible();
    // A file list with one file needs no file picker.
    await expect(page.getByTestId('watermark-preview-file')).toHaveCount(0);

    const first = await canvasSnapshot(page);
    await next.click();
    await expect(label).toHaveText('Page 2 of 3');
    await expect.poll(() => canvasSnapshot(page), { timeout: 15_000 }).not.toBe(first);
    await next.click();
    await expect(label).toHaveText('Page 3 of 3');
    await expect(next).toBeDisabled();
    await expect(page.getByTestId('watermark-canvas')).toHaveCount(1);

    await previous.click();
    await previous.click();
    await expect(label).toHaveText('Page 1 of 3');
    await expect(previous).toBeDisabled();
    await expect.poll(() => canvasSnapshot(page), { timeout: 15_000 }).toBe(first);
  });

  test('previews any added file and falls back when it is removed', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles([
      { name: 'form.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(2) },
      { name: 'wide.png', mimeType: 'image/png', buffer: createPngBuffer(600, 300, [240, 240, 240]) },
    ]);
    await expect(page.getByTestId('file-list')).toContainText('wide.png');
    const picker = page.getByTestId('watermark-preview-file');
    const caption = page.getByTestId('watermark-preview').locator('figcaption');
    await expect(picker).toBeVisible();
    await expect(caption).toContainText('File 1 of 2 · form.pdf');
    await expect(page.getByTestId('watermark-preview-page')).toHaveText('Page 1 of 2');

    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByTestId('watermark-preview-page')).toHaveText('Page 2 of 2');

    await picker.selectOption({ label: 'File 2: wide.png' });
    await expect(caption).toContainText('File 2 of 2 · wide.png');
    await expect(page.getByTestId('watermark-preview-page')).toHaveCount(0);
    const canvas = page.getByTestId('watermark-canvas');
    await expect
      .poll(() => canvas.evaluate((el) => Math.round((el.width / el.height) * 10) / 10), { timeout: 15_000 })
      .toBe(2);

    await page.getByRole('button', { name: 'Remove wide.png' }).click();
    await expect(picker).toHaveCount(0);
    await expect(caption).toContainText('form.pdf');
    // Returning to the PDF starts again at page 1.
    await expect(page.getByTestId('watermark-preview-page')).toHaveText('Page 1 of 2');
    await expect(page.getByTestId('watermark-canvas')).toHaveCount(1);
  });

  test('watermarks every file after browsing the preview', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'multi.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(3) });
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByTestId('watermark-preview-page')).toHaveText('Page 2 of 3');
    await page.getByRole('button', { name: 'Add watermark' }).first().click();
    await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 60_000 });
    const result = page.getByTestId('tool-result');
    await expect(result).toContainText('1 file ready');
    const bytes = await downloadBytes(page, () => result.getByRole('button', { name: 'Download watermarked file' }).click());
    expect((await PDFDocument.load(new Uint8Array(bytes))).getPageCount()).toBe(3);
  });
});

test.describe('Keyboard access to uploads', () => {
  const tools = [
    { path: '/tools/resize-image-to-kb', input: 'tool-file-input' },
    { path: '/tools/passport-size-photo-maker', input: 'tool-file-input' },
    { path: '/tools/signature-resize', input: 'tool-file-input' },
    { path: '/tools/image-compressor', input: 'tool-file-input' },
    { path: '/tools/resize-image', input: 'tool-file-input' },
    { path: '/tools/compress-pdf', input: 'tool-file-input' },
    { path: '/tools/merge-pdf', input: 'tool-file-input' },
    { path: '/tools/split-pdf', input: 'tool-file-input' },
    { path: '/tools/organize-pdf', input: 'tool-file-input' },
    { path: '/tools/rotate-pdf', input: 'tool-file-input' },
    { path: '/tools/add-page-numbers', input: 'tool-file-input' },
    { path: '/tools/pdf-to-jpg', input: 'tool-file-input' },
    { path: '/tools/jpg-to-pdf', input: 'tool-file-input' },
    { path: '/tools/add-watermark', input: 'tool-file-input' },
    { path: '/tools/photo-size-checker', input: 'checker-file-input' },
    { path: '/tools/photo-signature-joiner', input: 'photo-input' },
  ];

  async function tabTo(page, locator) {
    for (let i = 0; i < 120; i += 1) {
      await page.keyboard.press('Tab');
      if (await locator.evaluate((el) => el === document.activeElement)) return true;
    }
    return false;
  }

  /** Outline of the visible upload target: the wrapping label, or the drop zone labelled for the input. */
  const zoneOutline = (input) =>
    input.evaluate((el) => {
      const zone = el.closest('label') ?? [...document.querySelectorAll(`label[for="${el.id}"]`)].find((label) => label.offsetParent !== null);
      const style = getComputedStyle(zone);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });

  for (const tool of tools) {
    test(`${tool.path} shows focus on the upload area and opens the picker from the keyboard`, async ({ page }) => {
      await page.goto(tool.path);
      await expect(page.locator('[data-tool-hydrated="true"]').first()).toBeVisible();
      const input = page.getByTestId(tool.input).first();
      expect(await zoneOutline(input)).toMatchObject({ style: 'none' });
      expect(await tabTo(page, input)).toBe(true);
      expect(await zoneOutline(input)).toEqual({ style: 'solid', width: '3px' });
      const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 5_000 }), page.keyboard.press('Space')]);
      expect(chooser).toBeTruthy();
    });
  }

  test('a photo chosen with the keyboard opens in the editor', async ({ page }) => {
    await page.goto('/tools/resize-image-to-kb');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    expect(await tabTo(page, page.getByTestId('tool-file-input'))).toBe(true);
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.keyboard.press('Space')]);
    await chooser.setFiles(splitPhoto);
    await expect(page.getByTestId('crop-canvas')).toBeVisible();
    await expect(page.getByTestId('mirror-button')).toBeVisible();
  });

  test('the hidden watermark logo picker is reached through its button, not a blind tab stop', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await expect(page.getByTestId('logo-file-input')).toHaveAttribute('tabindex', '-1');
  });
});

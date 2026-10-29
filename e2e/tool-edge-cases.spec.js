import { expect, test } from '@playwright/test';
import path from 'node:path';
import { createPngBuffer } from './helpers/imageFixtures.js';
import { createValidPdfBuffer } from './helpers/pdfFixtures.js';

// Failure and recovery paths for every tool: empty, fake and wrong-type files, choosing the same
// file again after Start over, and settings that can't be processed. Every case must end with a
// clear message (never a stuck screen or an uncaught error) and the tool must still work afterwards.

const fixture = (name) => path.join('e2e', 'fixtures', name);
const png = (name = 'photo.png', width = 400, height = 500) => ({ name, mimeType: 'image/png', buffer: createPngBuffer(width, height) });
const empty = (name, mimeType) => ({ name, mimeType, buffer: Buffer.alloc(0) });
const fake = (name, mimeType) => ({ name, mimeType, buffer: Buffer.from('this is plain text, not a real file') });
const text = { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') };

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chrome' && testInfo.project.name !== 'Mobile Chrome', 'Chromium covers the file-handling paths.');
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

async function open(page, url) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  await expect(page.locator('[data-tool-hydrated="true"]').first()).toBeVisible();
  return errors;
}

// Exam pages hold a photo and a signature tool; scope to the first one.
const tool = (page) => page.locator('[data-tool-hydrated="true"]').first();
const alertText = (page) => tool(page).locator('[role="alert"]').filter({ hasText: /\S/ }).first();
const input = (page) => tool(page).getByTestId('tool-file-input');

// --- Single image tools (KB resizer, signature, PAN card, name & date, passport photo) ---

const SINGLE_IMAGE_TOOLS = [
  { url: '/tools/resize-image-to-kb', action: /^Resize to/ },
  { url: '/tools/signature-resize', action: /^Resize to/ },
  { url: '/tools/pan-card-photo-resize', action: /^Resize to/ },
  { url: '/tools/add-name-date-on-photo', action: /^Resize to/ },
  { url: '/tools/passport-size-photo-maker', action: /^Create photo/ },
];

for (const entry of SINGLE_IMAGE_TOOLS) {
  test.describe(entry.url, () => {
    test('rejects empty, non-image and fake image files, then accepts a real one', async ({ page }) => {
      const errors = await open(page, entry.url);

      await input(page).setInputFiles(empty('photo.jpg', 'image/jpeg'));
      await expect(alertText(page)).toContainText(/empty/i);

      await input(page).setInputFiles(text);
      await expect(alertText(page)).toContainText(/JPG, PNG/);

      await input(page).setInputFiles(fake('photo.jpg', 'image/jpeg'));
      await expect(alertText(page)).toContainText(/could not be (previewed|opened)/i);
      // The upload area comes back so another file can be chosen without hunting for Start over.
      await expect(page.getByText('Preparing preview...')).toHaveCount(0);

      await input(page).setInputFiles(png());
      await expect(tool(page).getByTestId('crop-canvas')).toBeVisible();
      await expect(alertText(page)).toHaveCount(0);
      await expect(tool(page).getByRole('button', { name: entry.action }).first()).toBeEnabled();
      expect(errors).toEqual([]);
    });

    test('Start over lets the same file be chosen again', async ({ page }) => {
      const errors = await open(page, entry.url);
      const file = png();
      await input(page).setInputFiles(file);
      await expect(tool(page).getByTestId('crop-canvas')).toBeVisible();
      await tool(page).getByRole('button', { name: 'Start over' }).click();
      await expect(tool(page).getByTestId('crop-canvas')).toHaveCount(0);
      await input(page).setInputFiles(file);
      await expect(tool(page).getByTestId('crop-canvas')).toBeVisible();
      expect(errors).toEqual([]);
    });
  });
}

test('KB resizer disables the action for impossible sizes and recovers when they are fixed', async ({ page }) => {
  const errors = await open(page, '/tools/resize-image-to-kb');
  await input(page).setInputFiles(png());
  await expect(page.getByTestId('crop-canvas')).toBeVisible();
  const action = page.getByRole('button', { name: /^Resize to/ }).first();

  await page.getByLabel('Width (px)').fill('0');
  await expect(action).toBeDisabled();
  await page.getByLabel('Width (px)').fill('300');
  await expect(action).toBeEnabled();

  await page.getByLabel('Height (px)').fill('');
  await expect(action).toBeDisabled();
  await page.getByLabel('Height (px)').fill('400');
  await expect(action).toBeEnabled();

  await action.click();
  await expect(page.getByTestId('tool-result')).toContainText(/Ready to download|Target not reached/, { timeout: 30_000 });
  expect(errors).toEqual([]);
});

// --- Photo + signature joiner ---

test('photo-signature joiner rejects bad files per slot and still joins good ones', async ({ page }) => {
  const errors = await open(page, '/tools/photo-signature-joiner');
  const join = page.getByRole('button', { name: 'Join photo & signature' });
  await expect(join).toBeDisabled();

  await page.getByTestId('photo-input').setInputFiles(empty('photo.jpg', 'image/jpeg'));
  await expect(alertText(page)).toContainText(/empty/i);
  await page.getByTestId('signature-input').setInputFiles(fake('sign.png', 'image/png'));
  await expect(alertText(page)).toContainText(/could not be (previewed|opened)/i);
  await page.getByTestId('signature-input').setInputFiles(text);
  await expect(alertText(page)).toContainText(/JPG, PNG/);
  await expect(join).toBeDisabled();

  await page.getByTestId('photo-input').setInputFiles(png('photo.png', 400, 500));
  await page.getByTestId('signature-input').setInputFiles(png('sign.png', 600, 200));
  await expect(alertText(page)).toHaveCount(0);
  await join.click();
  await expect(page.getByTestId('tool-result')).toContainText('Ready to download', { timeout: 30_000 });

  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(join).toBeDisabled();
  await page.getByTestId('photo-input').setInputFiles(png('photo.png', 400, 500));
  await page.getByTestId('signature-input').setInputFiles(png('sign.png', 600, 200));
  await expect(join).toBeEnabled();
  expect(errors).toEqual([]);
});

// --- Batch image tools ---

const BATCH_IMAGE_TOOLS = [
  { url: '/tools/image-compressor' },
  { url: '/tools/png-to-jpg' },
  { url: '/tools/jpg-to-pdf' },
];

for (const entry of BATCH_IMAGE_TOOLS) {
  test(`${entry.url} keeps good images from a mixed batch and explains the bad ones`, async ({ page }) => {
    const errors = await open(page, entry.url);
    await input(page).setInputFiles([png('good.png'), empty('empty.jpg', 'image/jpeg'), fake('fake.jpg', 'image/jpeg'), text]);
    await expect(page.getByText('good.png').first()).toBeVisible();
    await expect(page.getByText('empty.jpg').first()).toBeVisible();
    await expect(page.getByText('fake.jpg').first()).toBeVisible();
    await expect(page.getByText('notes.txt').first()).toBeVisible();

    await page.getByRole('button', { name: 'Clear all' }).click();
    await expect(page.getByText('good.png')).toHaveCount(0);
    // The same file can be chosen again after clearing.
    await input(page).setInputFiles(png('good.png'));
    await expect(page.getByText('good.png').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

// --- PDF tools ---

const PDF_TOOLS = [
  { url: '/tools/compress-pdf', reset: 'Remove' },
  { url: '/tools/merge-pdf', reset: 'Clear all' },
  { url: '/tools/split-pdf', reset: 'Start over' },
  { url: '/tools/pdf-to-jpg', reset: 'Start over' },
  { url: '/tools/organize-pdf', reset: 'Start over' },
  { url: '/tools/rotate-pdf', reset: 'Start over' },
  { url: '/tools/add-page-numbers', reset: 'Start over' },
];

for (const entry of PDF_TOOLS) {
  test.describe(entry.url, () => {
    test('rejects empty, non-PDF and fake PDF files with a message', async ({ page }) => {
      const errors = await open(page, entry.url);
      await input(page).setInputFiles(empty('empty.pdf', 'application/pdf'));
      await expect(alertText(page)).toContainText(/empty|not a valid PDF|could not be read|corrupted/i);
      await input(page).setInputFiles(text);
      await expect(alertText(page)).toContainText(/PDF/);
      await input(page).setInputFiles(fake('fake.pdf', 'application/pdf'));
      await expect(alertText(page)).toContainText(/PDF/);
      expect(errors).toEqual([]);
    });

    test('the same PDF can be chosen again after resetting', async ({ page }) => {
      const errors = await open(page, entry.url);
      await input(page).setInputFiles(fixture('valid-3-pages.pdf'));
      await expect(page.getByText('valid-3-pages.pdf').first()).toBeVisible();
      await page.getByRole('button', { name: entry.reset, exact: true }).first().click();
      await expect(page.getByText('valid-3-pages.pdf')).toHaveCount(0);
      await input(page).setInputFiles(fixture('valid-3-pages.pdf'));
      await expect(page.getByText('valid-3-pages.pdf').first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  });
}

test('merge PDF needs at least two files', async ({ page }) => {
  const errors = await open(page, '/tools/merge-pdf');
  await input(page).setInputFiles(fixture('valid-3-pages.pdf'));
  await expect(page.getByText('valid-3-pages.pdf').first()).toBeVisible();
  const merge = page.locator('[data-tool-hydrated="true"] button:not([aria-hidden])').filter({ hasText: /^Merge/ }).first();
  await expect(merge).toBeDisabled();
  expect(errors).toEqual([]);
});

test('split PDF explains every kind of bad range and blocks the split', async ({ page }) => {
  const errors = await open(page, '/tools/split-pdf');
  await input(page).setInputFiles({ name: 'three.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(3) });
  await expect(page.getByTestId('pdf-info')).toBeVisible();
  const split = page.getByRole('button', { name: 'Split PDF', exact: true }).first();
  const keep = page.getByLabel('Pages to keep');

  const cases = [
    ['0', 'Page numbers start at 1'],
    ['4', 'This PDF has 3 pages'],
    ['3-1', 'goes backwards'],
    ['abc', 'is not a page or range'],
    ['1 3', 'is not a page or range'],
    ['', 'Enter the pages you want'],
  ];
  for (const [value, message] of cases) {
    await keep.fill(value);
    await expect(page.getByTestId('tool-error')).toContainText(message);
    await expect(split).toBeDisabled();
  }
  await keep.fill('1–2');
  await expect(page.getByTestId('tool-error')).toHaveCount(0);
  await expect(split).toBeEnabled();

  await page.getByRole('button', { name: 'Every N pages' }).click();
  for (const value of ['0', '']) {
    await page.getByLabel('Pages per file').fill(value);
    await expect(page.getByTestId('tool-error')).toContainText('Enter how many pages');
    await expect(split).toBeDisabled();
  }
  await page.getByLabel('Pages per file').fill('2');
  await expect(page.getByTestId('split-plan')).toContainText('Creates 2 PDFs');

  await page.getByRole('button', { name: 'Custom ranges' }).click();
  await page.getByLabel('Ranges (one file each)').fill(' , ');
  await expect(page.getByTestId('tool-error')).toContainText('Enter ranges');
  await expect(split).toBeDisabled();
  expect(errors).toEqual([]);
});

test('PDF to JPG explains bad page numbers and recovers', async ({ page }) => {
  const errors = await open(page, '/tools/pdf-to-jpg');
  await input(page).setInputFiles({ name: 'three.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(3) });
  await expect(page.getByTestId('pdf-info')).toBeVisible();
  const convert = page.locator('[data-tool-hydrated="true"] button:not([aria-hidden])').filter({ hasText: /^Convert/ }).first();
  await expect(convert).toBeEnabled();
  await page.getByRole('button', { name: 'Choose pages' }).click();
  const pages = page.getByLabel('Page numbers');
  for (const [value, message] of [['5', 'This PDF has 3 pages'], ['x', 'is not a page or range'], ['', 'Enter the pages you want']]) {
    await pages.fill(value);
    await expect(alertText(page)).toContainText(message);
    await expect(convert).toBeDisabled();
  }
  await pages.fill('2–3');
  await expect(alertText(page)).toHaveCount(0);
  await expect(convert).toHaveText('Convert 2 pages to JPG');
  await convert.click();
  await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });
  expect(errors).toEqual([]);
});

test('Add page numbers blocks a single-page PDF with the cover skipped', async ({ page }) => {
  const errors = await open(page, '/tools/add-page-numbers');
  await input(page).setInputFiles({ name: 'one.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(1) });
  await expect(page.getByTestId('pdf-info')).toBeVisible();
  const run = page.getByRole('button', { name: 'Add page numbers', exact: true }).first();
  await expect(run).toBeEnabled();
  await page.getByLabel(/Don.t number the first page/).check();
  await expect(run).toBeDisabled();
  for (const value of ['-1', '1.5', '10000', '']) {
    await page.getByLabel(/Don.t number the first page/).uncheck();
    await page.getByLabel('Start at').fill(value);
    await expect(alertText(page)).toContainText('Start at a whole number');
    await expect(run).toBeDisabled();
  }
  expect(errors).toEqual([]);
});

test('Organize PDF keeps at least one page', async ({ page }) => {
  const errors = await open(page, '/tools/organize-pdf');
  await input(page).setInputFiles({ name: 'two.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(2) });
  await expect(page.getByTestId('pdf-info')).toBeVisible();
  await page.getByRole('button', { name: 'Remove page 1' }).click();
  await page.getByRole('button', { name: 'Remove page 2' }).click();
  await expect(page.getByRole('button', { name: 'Save PDF', exact: true }).first()).toBeDisabled();
  expect(errors).toEqual([]);
});

// --- Limits and extreme inputs ---

test('image compressor caps a batch at 20 images and explains the extras', async ({ page }) => {
  const errors = await open(page, '/tools/image-compressor');
  const files = Array.from({ length: 22 }, (_, i) => png(`img-${i + 1}.png`, 40, 40));
  await input(page).setInputFiles(files);
  await expect(page.getByText('img-20.png').first()).toBeVisible();
  await expect(page.getByText('img-21.png')).toHaveCount(0);
  await expect(page.getByTestId('tool-error')).toContainText('20');
  expect(errors).toEqual([]);
});

test('JPG to PDF caps a batch at 30 images and explains the extras', async ({ page }) => {
  const errors = await open(page, '/tools/jpg-to-pdf');
  const files = Array.from({ length: 31 }, (_, i) => png(`img-${i + 1}.png`, 40, 40));
  await input(page).setInputFiles(files);
  await expect(alertText(page)).toContainText('30');
  expect(errors).toEqual([]);
});

test('merge PDF caps the queue at 20 files and explains the extras', async ({ page }) => {
  const errors = await open(page, '/tools/merge-pdf');
  const one = await createValidPdfBuffer(1);
  await input(page).setInputFiles(Array.from({ length: 21 }, (_, i) => ({ name: `doc-${i + 1}.pdf`, mimeType: 'application/pdf', buffer: one })));
  await expect(alertText(page)).toContainText('20');
  expect(errors).toEqual([]);
});

for (const [label, width, height] of [['a 1×1 pixel', 1, 1], ['a very wide', 3000, 20], ['a very tall', 20, 3000]]) {
  test(`KB resizer handles ${label} image`, async ({ page }) => {
    const errors = await open(page, '/tools/resize-image-to-kb');
    await input(page).setInputFiles(png('odd.png', width, height));
    await expect(tool(page).getByTestId('crop-canvas')).toBeVisible();
    await tool(page).getByRole('button', { name: /^Resize to/ }).first().click();
    await expect(page.getByTestId('tool-result')).toContainText(/Ready to download|Target not reached/, { timeout: 30_000 });
    expect(errors).toEqual([]);
  });

  test(`JPG to PDF handles ${label} image`, async ({ page }) => {
    const errors = await open(page, '/tools/jpg-to-pdf');
    await input(page).setInputFiles(png('odd.png', width, height));
    await expect(page.getByText('odd.png').first()).toBeVisible();
    await page.locator('[data-tool-hydrated="true"] button:not([aria-hidden])').filter({ hasText: /^(Create|Convert)/ }).first().click();
    await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });
    expect(errors).toEqual([]);
  });

  test(`image compressor handles ${label} image`, async ({ page }) => {
    const errors = await open(page, '/tools/image-compressor');
    await input(page).setInputFiles(png('odd.png', width, height));
    await expect(page.getByText('odd.png').first()).toBeVisible();
    await page.locator('[data-tool-hydrated="true"] button:not([aria-hidden])').filter({ hasText: /^Compress/ }).first().click();
    await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });
    expect(errors).toEqual([]);
  });
}

test('passport photo maker handles a 1×1 pixel image', async ({ page }) => {
  const errors = await open(page, '/tools/passport-size-photo-maker');
  await input(page).setInputFiles(png('tiny.png', 1, 1));
  await expect(page.getByTestId('crop-canvas')).toBeVisible();
  await page.getByRole('button', { name: /Create photo/ }).click();
  await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });
  expect(errors).toEqual([]);
});

// --- Drag and drop: every upload area takes a dropped file instead of letting the browser open it ---

async function dropFile(page, target, { name, mimeType, buffer }) {
  const dataTransfer = await page.evaluateHandle(({ name, mimeType, bytes }) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(bytes)], name, { type: mimeType }));
    return transfer;
  }, { name, mimeType, bytes: [...buffer] });
  const dragOverPrevented = await target.evaluate((element, transfer) => {
    const event = new DragEvent('dragover', { dataTransfer: transfer, bubbles: true, cancelable: true });
    element.dispatchEvent(event);
    return event.defaultPrevented;
  }, dataTransfer);
  expect(dragOverPrevented).toBe(true);
  await target.dispatchEvent('drop', { dataTransfer });
}

const DROP_TARGETS = [
  { url: '/tools/resize-image-to-kb', file: () => png(), ready: (page) => tool(page).getByTestId('crop-canvas') },
  { url: '/tools/signature-resize', file: () => png(), ready: (page) => tool(page).getByTestId('crop-canvas') },
  { url: '/tools/passport-size-photo-maker', file: () => png(), ready: (page) => page.getByTestId('crop-canvas') },
  { url: '/tools/compress-pdf', file: async () => ({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(2) }), ready: (page) => page.getByText('doc.pdf').first() },
];

for (const entry of DROP_TARGETS) {
  test(`${entry.url} accepts a dropped file`, async ({ page }) => {
    const errors = await open(page, entry.url);
    await dropFile(page, input(page).locator('xpath=ancestor::label[1]'), await entry.file());
    await expect(entry.ready(page)).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('photo-signature joiner accepts dropped photo and signature', async ({ page }) => {
  const errors = await open(page, '/tools/photo-signature-joiner');
  await dropFile(page, page.getByTestId('photo-input').locator('xpath=ancestor::label[1]'), png('photo.png', 400, 500));
  await dropFile(page, page.getByTestId('signature-input').locator('xpath=ancestor::label[1]'), png('sign.png', 600, 200));
  await expect(page.getByRole('img', { name: 'Photo preview' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Signature preview' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Join photo & signature' })).toBeEnabled();
  expect(errors).toEqual([]);
});

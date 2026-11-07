import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { createPngBuffer } from './helpers/imageFixtures.js';
import { createScanLikePdfBuffer, createValidPdfBuffer } from './helpers/pdfFixtures.js';

// Safeguards that tell people about a lossy outcome before it happens (transparency → JPG, tiny PDF
// targets), let them stop long jobs, reorder pages by dragging, and report a consistent analytics funnel.

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('document-resizer-consent', 'rejected');
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  });
});

function events(page, name) {
  return page.evaluate(
    (eventName) =>
      (window.dataLayer || [])
        .map((entry) => Array.from(entry))
        .filter((entry) => entry[0] === 'event' && entry[1] === eventName)
        .map((entry) => entry[2]),
    name
  );
}

async function openTool(page, path) {
  await page.goto(path);
  await expect(page.locator('[data-tool-hydrated="true"]').first()).toBeVisible();
}

const png = (name, options) => ({ name, mimeType: 'image/png', buffer: createPngBuffer(120, 90, [40, 120, 200], options) });

test.describe('transparency warning before JPG output', () => {
  test('PNG to JPG warns only for PNGs with transparent areas', async ({ page }) => {
    await openTool(page, '/tools/png-to-jpg');
    const warning = page.getByTestId('transparency-warning');

    await page.getByTestId('tool-file-input').setInputFiles([png('solid.png'), png('opaque-rgba.png', { alpha: 255 })]);
    await expect(page.getByRole('button', { name: 'Convert 2 images to JPG' })).toBeEnabled();
    // Detection runs after listing; give it time to (not) appear.
    await page.waitForTimeout(500);
    await expect(warning).toHaveCount(0);

    await page.getByTestId('tool-file-input').setInputFiles([png('logo.png', { alpha: 0 })]);
    await expect(warning).toBeVisible();
    await expect(warning).toContainText('1 image has transparent areas');
    await expect(warning).toContainText('filled with white');
    await expect(warning.getByRole('link', { name: 'Image Compressor' })).toHaveAttribute('href', '/tools/image-compressor');

    // Removing the transparent image removes the warning.
    await page.getByRole('button', { name: 'Remove logo.png' }).click();
    await expect(warning).toHaveCount(0);
  });

  test('Image Compressor warns only when the chosen output is JPG', async ({ page }) => {
    await openTool(page, '/tools/image-compressor');
    await page.getByTestId('tool-file-input').setInputFiles([png('logo.png', { alpha: 0 })]);
    await expect(page.getByRole('button', { name: 'Compress image' })).toBeEnabled();
    const warning = page.getByTestId('transparency-warning');
    await page.waitForTimeout(500);
    await expect(warning).toHaveCount(0);

    await page.getByLabel('Output format').selectOption('jpeg');
    await expect(warning).toContainText('This image has transparent areas');
    await expect(warning).toContainText('Same as original');

    await page.getByLabel('Output format').selectOption('webp');
    await expect(warning).toHaveCount(0);
  });

  test('Resize Image warns when saving a transparent PNG as JPG', async ({ page }) => {
    await openTool(page, '/tools/resize-image');
    await page.getByTestId('tool-file-input').setInputFiles([png('logo.png', { alpha: 0 })]);
    await expect(page.getByTestId('resize-preview')).toBeVisible();
    const warning = page.getByTestId('transparency-warning');
    await page.waitForTimeout(500);
    await expect(warning).toHaveCount(0);

    await page.getByLabel('Save as').selectOption('jpeg');
    await expect(warning).toContainText('filled with white');
    await expect(warning).toContainText('Save as PNG or WebP');
    await page.getByLabel('Save as').selectOption('png');
    await expect(warning).toHaveCount(0);
  });
});

test.describe('Compress PDF legibility warning', () => {
  test('warns about tiny per-page budgets and clears for comfortable targets', async ({ page }) => {
    await openTool(page, '/tools/compress-pdf');
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: await createScanLikePdfBuffer(4) });
    await expect(page.getByText('4 pages')).toBeVisible();
    const warning = page.getByTestId('legibility-warning');

    await page.getByRole('button', { name: '50KB', exact: true }).click();
    await expect(warning).toHaveAttribute('data-level', 'caution');
    await expect(warning).toContainText('about 13KB per page');

    await page.getByLabel('Custom target (KB)').check();
    await page.getByLabel('Custom target size in KB').fill('20');
    await expect(warning).toHaveAttribute('data-level', 'risky');
    await expect(warning).toContainText('about 5KB per page');
    await expect(warning.getByText(/split the PDF/)).toBeVisible();

    await page.getByLabel('Custom target (KB)').uncheck();
    await page.getByRole('button', { name: '500KB', exact: true }).click();
    await expect(warning).toHaveCount(0);
  });

  test('stays quiet when the PDF is already under the target', async ({ page }) => {
    await openTool(page, '/tools/compress-pdf');
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'small.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(10) });
    await expect(page.getByText('10 pages')).toBeVisible();
    await page.getByRole('button', { name: '50KB', exact: true }).click();
    await expect(page.getByTestId('legibility-warning')).toHaveCount(0);
  });
});

test.describe('cancelling long jobs', () => {
  test('PDF to JPG stops between pages and keeps the pages already converted', async ({ page }) => {
    await openTool(page, '/tools/pdf-to-jpg');
    const pageTotal = 30;
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'long.pdf', mimeType: 'application/pdf', buffer: await createScanLikePdfBuffer(pageTotal, { width: 300, height: 400 }) });
    await expect(page.getByTestId('pdf-info')).toContainText(`${pageTotal} pages`);

    await page.getByRole('button', { name: /^Convert/ }).first().click();
    await expect(page.getByTestId('page-image').first()).toBeVisible({ timeout: 30_000 });
    await page.getByTestId('cancel-job').click();

    const stopped = page.getByTestId('job-stopped');
    await expect(stopped).toBeVisible();
    await expect(stopped).toContainText(`of ${pageTotal} pages converted`);
    await expect(page.getByTestId('tool-progress')).toHaveCount(0);
    const converted = await page.getByTestId('page-image').count();
    expect(converted).toBeGreaterThan(0);
    expect(converted).toBeLessThan(pageTotal);
    await expect(page.getByRole('button', { name: 'Download page 1', exact: true })).toBeEnabled();

    const cancelled = await events(page, 'processing_cancelled');
    expect(cancelled).toHaveLength(1);
    expect(cancelled[0]).toMatchObject({ tool: 'pdf-to-jpg', tool_name: 'pdf-to-jpg', page_count: pageTotal });
    expect(cancelled[0].duration_bucket).toEqual(expect.any(String));
    expect(await events(page, 'processing_failed')).toHaveLength(0);
    expect(await events(page, 'processing_completed')).toHaveLength(0);
  });

  test('Compress PDF can be cancelled and run again', async ({ page }) => {
    await openTool(page, '/tools/compress-pdf');
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: await createScanLikePdfBuffer(6) });
    await expect(page.getByText('6 pages')).toBeVisible();
    await page.getByRole('button', { name: '50KB', exact: true }).click();

    const compress = page.getByRole('button', { name: /Compress to \d+KB/ }).first();
    await compress.click();
    await page.getByTestId('cancel-job').click();

    await expect(page.getByTestId('job-stopped')).toContainText('Compression cancelled');
    await expect(page.getByTestId('tool-progress')).toHaveCount(0);
    await expect(page.getByTestId('tool-result')).toHaveCount(0);
    await expect(page.getByText('scan.pdf')).toBeVisible();
    await expect(compress).toBeEnabled();
    expect(await events(page, 'processing_cancelled')).toEqual([expect.objectContaining({ tool: 'compress-pdf' })]);
    expect(await events(page, 'processing_failed')).toHaveLength(0);

    // A late result from the cancelled run must not appear.
    await page.waitForTimeout(1500);
    await expect(page.getByTestId('tool-result')).toHaveCount(0);
  });

  test('Image Compressor stops after the current image and keeps finished ones', async ({ page }) => {
    await openTool(page, '/tools/image-compressor');
    const files = [1, 2, 3, 4, 5].map((n) => ({
      name: `photo-${n}.png`,
      mimeType: 'image/png',
      buffer: createPngBuffer(1600, 1200, [30 + n * 20, 90, 200], { noise: 70 }),
    }));
    await page.getByTestId('tool-file-input').setInputFiles(files);
    await page.getByRole('button', { name: '20KB', exact: true }).click();
    await page.getByRole('button', { name: 'Compress 5 images' }).click();
    await page.getByRole('button', { name: 'Stop after this image' }).click();

    const stopped = page.getByTestId('job-stopped');
    await expect(stopped).toBeVisible({ timeout: 30_000 });
    await expect(stopped).toContainText('of 5 images finished');
    const done = Number((await stopped.textContent()).match(/(\d+) of 5/)[1]);
    expect(done).toBeLessThan(5);
    if (done > 0) await expect(page.getByTestId('tool-result')).toBeVisible();
    expect(await events(page, 'processing_cancelled')).toEqual([
      expect.objectContaining({ tool: 'image-compressor', file_count: 5, done_count: done }),
    ]);

    // Changing a setting clears the stopped notice.
    await page.getByRole('button', { name: '50KB', exact: true }).click();
    await expect(stopped).toHaveCount(0);
  });

  test('single-image jobs have no cancel button', async ({ page }) => {
    await openTool(page, '/tools/image-compressor');
    await page.getByTestId('tool-file-input').setInputFiles([png('one.png')]);
    await page.getByRole('button', { name: 'Compress image' }).click();
    await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId('cancel-job')).toHaveCount(0);
  });
});

test.describe('Organize PDF drag to reorder', () => {
  async function widthsPdf(widths) {
    const doc = await PDFDocument.create();
    widths.forEach((w) => doc.addPage([w, 500]));
    return { name: 'docs.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) };
  }

  async function savedWidths(page) {
    await page.getByRole('button', { name: 'Save PDF', exact: true }).click();
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF', exact: true }).click()]);
    const doc = await PDFDocument.load(await fs.readFile(await file.path()));
    return doc.getPages().map((p) => p.getWidth());
  }

  test('dragging the grip on a touch screen moves a page across the grid', async ({ page }) => {
    await openTool(page, '/tools/organize-pdf');
    await page.getByTestId('tool-file-input').setInputFiles(await widthsPdf([100, 200, 300, 400]));
    const cards = page.getByTestId('page-card');
    await expect(cards).toHaveCount(4);

    const handle = cards.nth(0).getByTestId('page-drag-handle');
    const from = await cards.nth(0).boundingBox();
    const to = await cards.nth(3).boundingBox();
    const touch = { pointerType: 'touch', pointerId: 9, isPrimary: true, bubbles: true };
    await handle.dispatchEvent('pointerdown', { ...touch, clientX: from.x + 10, clientY: from.y + 10 });
    await handle.dispatchEvent('pointermove', { ...touch, clientX: to.x + to.width / 2, clientY: to.y + to.height / 2 });
    await handle.dispatchEvent('pointerup', { ...touch, clientX: to.x + to.width / 2, clientY: to.y + to.height / 2 });

    await expect(cards.nth(3)).toContainText('Page 1');
    await expect(cards.nth(0)).toContainText('Page 2');
    await expect(page.getByTestId('organize-status')).not.toContainText('no changes yet');
    expect(await savedWidths(page)).toEqual([200, 300, 400, 100]);
  });

  test('dragging a card with the mouse reorders pages', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Mouse drag-and-drop is a desktop interaction; touch uses the grip.');
    await openTool(page, '/tools/organize-pdf');
    await page.getByTestId('tool-file-input').setInputFiles(await widthsPdf([100, 200, 300]));
    const cards = page.getByTestId('page-card');
    await expect(cards).toHaveCount(3);
    await expect(cards.nth(0).getByTestId('page-drag-handle')).toBeHidden();

    await cards.nth(2).dragTo(cards.nth(0));
    await expect(cards.nth(0)).toContainText('Page 3');
    expect(await savedWidths(page)).toEqual([300, 100, 200]);
  });

  test('Rotate PDF has no drag handles', async ({ page }) => {
    await openTool(page, '/tools/rotate-pdf');
    await page.getByTestId('tool-file-input').setInputFiles(await widthsPdf([100, 200]));
    await expect(page.getByTestId('page-card')).toHaveCount(2);
    await expect(page.getByTestId('page-drag-handle')).toHaveCount(0);
    await expect(page.getByTestId('page-card').first()).toHaveAttribute('draggable', 'false');
  });
});

test.describe('analytics funnel', () => {
  test('tool events carry tool_name, duration and batch labels, and Start over is tracked', async ({ page }) => {
    await openTool(page, '/tools/image-compressor');
    await page.getByTestId('tool-file-input').setInputFiles([png('a.png'), png('b.png')]);
    await page.getByRole('button', { name: 'Compress 2 images' }).click();
    await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 20_000 });
    await page.getByRole('button', { name: /Download all \(2\) as ZIP/ }).click();

    expect(await events(page, 'tool_view')).toEqual([expect.objectContaining({ tool: 'image-compressor', tool_name: 'image-compressor' })]);
    expect((await events(page, 'upload_started'))[0]).toMatchObject({ tool_name: 'image-compressor', file_count: 2 });
    expect((await events(page, 'processing_completed'))[0]).toMatchObject({
      tool_name: 'image-compressor',
      duration_bucket: expect.stringMatching(/^(under_2s|2s_10s|10s_30s|30s_60s|over_60s)$/),
    });
    await expect.poll(async () => (await events(page, 'download_completed'))[0]).toMatchObject({ batch_or_single: 'batch', zip: true });

    await page.getByRole('button', { name: /Start over|Clear all|Remove all/ }).first().click();
    expect(await events(page, 'workflow_reset')).toEqual([expect.objectContaining({ tool: 'image-compressor', file_count: 2 })]);
  });

  test('Photo Size Checker reports the standard view and upload events', async ({ page }) => {
    await openTool(page, '/tools/photo-size-checker');
    await page.getByTestId('checker-max-kb').fill('50');
    await page.getByTestId('checker-file-input').setInputFiles([{ name: 'p.png', mimeType: 'image/png', buffer: createPngBuffer(200, 230) }]);
    await expect.poll(() => events(page, 'upload_check_completed')).toHaveLength(1);
    expect(await events(page, 'tool_view')).toEqual([expect.objectContaining({ tool: 'photo-size-checker' })]);
    expect(await events(page, 'upload_started')).toEqual([expect.objectContaining({ tool: 'photo-size-checker', file_type: 'image/png' })]);
    const names = JSON.stringify(await page.evaluate(() => (window.dataLayer || []).map((entry) => Array.from(entry))));
    expect(names).not.toContain('p.png');
  });
});

test('Merge PDF copy no longer promises lossless photos', async ({ page }) => {
  await page.goto('/tools/merge-pdf');
  const main = page.locator('main');
  await expect(main).toContainText('PDF pages are copied unchanged');
  await expect(main).not.toContainText(/losslessly/i);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /copied unchanged/);
});

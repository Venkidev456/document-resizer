import { expect, test } from '@playwright/test';
import { createPngBuffer } from './helpers/imageFixtures.js';
import { createValidPdfBuffer } from './helpers/pdfFixtures.js';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('document-resizer-consent', 'rejected');
    // Records GA4 calls the same way gtag.js does, so the test can read them back from dataLayer.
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

async function processPhoto(page, { setup } = {}) {
  await page.goto('/tools/resize-image-to-kb?size=50');
  const step = page.locator('main');
  await expect(step.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await step.getByTestId('tool-file-input').setInputFiles({
    name: 'IMG_20260101_0930.png',
    mimeType: 'image/png',
    buffer: createPngBuffer(900, 1100, [150, 120, 100], { noise: 30 }),
  });
  await expect(step.getByTestId('crop-canvas')).toBeVisible();
  if (setup) await setup(step);
  await step.getByRole('button', { name: /^Resize to/ }).click();
  return step;
}

test('result shows before/after size and a smart file name', async ({ page }) => {
  const step = await processPhoto(page);
  const result = step.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });

  const preview = result.getByTestId('result-preview');
  await expect(preview.getByTestId('result-preview-sizes')).toHaveText(/^Original [\d.]+(KB|MB) → \d+KB$/);
  await expect(preview.getByRole('img')).toBeVisible();

  const [download] = await Promise.all([page.waitForEvent('download'), result.getByRole('button', { name: 'Download JPG' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^resized-image-\d+kb\.jpg$/);
});

test('an unreachable KB target explains the reason and the fix, without a pointless retry', async ({ page }) => {
  const step = await processPhoto(page, {
    setup: async (tool) => {
      await tool.getByLabel('Width (px)').fill('2000');
      await tool.getByLabel('Height (px)').fill('2000');
      await tool.getByLabel('Maximum file size (KB)').fill('1');
    },
  });
  const notice = step.getByTestId('processing-error');
  await expect(notice).toBeVisible({ timeout: 30_000 });
  await expect(notice).toHaveAttribute('data-reason', 'target_too_large');
  await expect(notice).toContainText("This photo can't get under 1KB at 2000 × 2000px.");
  await expect(notice).toContainText('How to fix:');
  await expect(notice.getByRole('button', { name: 'Retry' })).toHaveCount(0);

  await expect.poll(() => events(page, 'processing_error')).toContainEqual(
    { tool: 'resize-image-to-kb', processing_error_reason: 'target_too_large', file_type: 'image/png' },
  );
  // The existing event is unchanged.
  expect((await events(page, 'processing_failed'))[0]).toMatchObject({ tool: 'resize-image-to-kb', error_type: 'target_too_large' });
  await expect(step.getByRole('button', { name: /^Download/ })).toHaveCount(0);
});

test('a memory failure offers Retry, which keeps the settings and succeeds', async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.createImageBitmap.bind(window);
    window.__failBitmaps = true;
    window.createImageBitmap = (...args) =>
      window.__failBitmaps ? Promise.reject(new Error('Out of memory')) : original(...args);
  });
  const step = await processPhoto(page, {
    setup: async (tool) => {
      await tool.getByLabel('Maximum file size (KB)').fill('40');
    },
  });
  const notice = step.getByTestId('processing-error');
  await expect(notice).toHaveAttribute('data-reason', 'out_of_memory', { timeout: 30_000 });
  await expect(notice).toContainText('ran out of memory');

  await page.evaluate(() => {
    window.__failBitmaps = false;
  });
  await notice.getByRole('button', { name: 'Retry' }).click();
  const result = step.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });
  await expect(step.getByTestId('processing-error')).toHaveCount(0);
  await expect(step.getByLabel('Maximum file size (KB)')).toHaveValue('40');
});

test('feedback is asked once per session after a download and scrubs personal data from the note', async ({ page }) => {
  const step = await processPhoto(page);
  const result = step.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });
  await expect(step.getByTestId('download-feedback')).toHaveCount(0);

  await Promise.all([page.waitForEvent('download'), result.getByRole('button', { name: 'Download JPG' }).click()]);
  const feedback = step.getByTestId('download-feedback');
  await expect(feedback).toContainText('Did it work for you?');
  await feedback.getByRole('button', { name: "No, it didn't work" }).click();
  await expect(feedback).toContainText("Please don't include your name, phone number, email or roll number.");
  await feedback.getByRole('textbox').fill('Form said too small, call 98765 43210');
  await feedback.getByRole('button', { name: 'Send' }).click();
  await expect(feedback).toContainText('Thanks for the feedback.');

  expect(await events(page, 'feedback_submitted')).toEqual([{ tool: 'resize-image-to-kb', result: 'down' }]);
  expect(await events(page, 'feedback_note_submitted')).toEqual([
    { tool: 'resize-image-to-kb', result: 'down', note: 'Form said too small, call [removed]' },
  ]);

  // Same tab, another download: not asked again.
  const again = await processPhoto(page);
  const againResult = again.getByTestId('tool-result');
  await expect(againResult).toContainText('Ready to download', { timeout: 30_000 });
  await Promise.all([page.waitForEvent('download'), againResult.getByRole('button', { name: 'Download JPG' }).click()]);
  await expect(again.getByRole('button', { name: 'Download JPG' })).toBeVisible();
  await expect(again.getByTestId('download-feedback')).toHaveCount(0);
});

test('every PDF tool asks for feedback after download, even after another tool already asked in the same tab', async ({ page }) => {
  test.setTimeout(120_000);
  // This checks the feedback prompt, not the reveal animation (download-reveal.spec.js covers that).
  // Without motion the reveal scroll is instant, so WebKit can't move the button mid-click.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const pdf = (name, pages = 2) => ({ name, mimeType: 'application/pdf', buffer: null, pages });
  const tools = [
    {
      path: '/tools/compress-pdf',
      tool: 'compress-pdf',
      files: [pdf('a.pdf', 3)],
      run: (p) => p.getByRole('button', { name: /Compress to \d+KB/ }).click(),
      download: 'Download PDF',
    },
    {
      path: '/tools/merge-pdf',
      tool: 'merge-pdf',
      files: [pdf('a.pdf'), pdf('b.pdf')],
      run: (p) => p.getByRole('button', { name: 'Merge 2 files' }).click(),
      download: 'Download merged PDF',
    },
    {
      path: '/tools/split-pdf',
      tool: 'split-pdf',
      files: [pdf('a.pdf', 3)],
      run: (p) => p.getByRole('button', { name: 'Split PDF' }).click(),
      download: /^Download (PDF|all)/,
    },
    {
      path: '/tools/pdf-to-jpg',
      tool: 'pdf-to-jpg',
      files: [pdf('a.pdf', 1)],
      run: (p) => p.getByRole('button', { name: 'Convert 1 page to JPG' }).click(),
      download: 'Download JPG',
    },
  ];

  for (const entry of tools) {
    await page.goto(entry.path);
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    const files = await Promise.all(entry.files.map(async (f) => ({ ...f, buffer: await createValidPdfBuffer(f.pages), pages: undefined })));
    await page.getByTestId('tool-file-input').setInputFiles(files.map(({ name, mimeType, buffer }) => ({ name, mimeType, buffer })));
    await entry.run(page);
    const result = page.getByTestId('tool-result');
    await expect(page.getByTestId('download-feedback')).toHaveCount(0);
    await Promise.all([
      page.waitForEvent('download'),
      result.getByRole('button', { name: entry.download }).first().click({ timeout: 60_000 }),
    ]);
    const feedback = result.getByTestId('download-feedback');
    await expect(feedback).toContainText('Did it work for you?');
    expect(await events(page, 'feedback_shown')).toEqual([{ tool: entry.tool }]);
    await feedback.getByRole('button', { name: 'Yes, it worked' }).click();
    await expect(feedback).toContainText('Thanks for the feedback.');
    expect(await events(page, 'feedback_submitted')).toEqual([{ tool: entry.tool, result: 'up' }]);
  }
});

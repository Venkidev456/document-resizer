import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { createValidPdfBuffer } from './helpers/pdfFixtures.js';

// Every PDF tool against real-world files in e2e/fixtures:
// - valid-3-pages.pdf: plain 3-page PDF (pdf-lib)
// - corrupted.pdf: the same file cut to a third of its length
// - password-protected.pdf: AES-256, needs the password "kbsnap" to open (qpdf --encrypt kbsnap …)
// - owner-restricted.pdf: AES-256 with an empty open password but copying/editing disallowed
//   (qpdf --encrypt '' … --modify=none --extract=n), common for bank statements and e-forms
// Large files are generated per test instead of committed.

const fixture = (name) => path.join('e2e', 'fixtures', name);

const TOOLS = [
  { path: '/tools/compress-pdf', action: /^Compress to/, copiesPages: false },
  { path: '/tools/merge-pdf', action: /^Merge \d+ files$/, copiesPages: true, extra: 'valid-3-pages.pdf' },
  { path: '/tools/split-pdf', action: /^Split PDF$/, copiesPages: true },
  { path: '/tools/pdf-to-jpg', action: /^Convert \d+ pages? to JPG$/, copiesPages: false },
  { path: '/tools/organize-pdf', action: /^Save PDF$/, copiesPages: true },
  { path: '/tools/rotate-pdf', action: /^Save rotated PDF$/, copiesPages: true },
  { path: '/tools/add-page-numbers', action: /^Add page numbers$/, copiesPages: true },
];

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chrome' && testInfo.project.name !== 'Mobile Chrome', 'Chromium covers the parsing paths.');
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

async function open(page, tool) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(tool.path);
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  return errors;
}

async function add(page, tool, name) {
  const files = tool.extra ? [fixture(tool.extra), fixture(name)] : [fixture(name)];
  await page.getByTestId('tool-file-input').setInputFiles(files);
}

async function process(page, tool) {
  await page.locator('[data-tool-hydrated="true"] button:not([aria-hidden])').filter({ hasText: tool.action }).first().click();
  await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });
}

const alertText = (page) => page.locator('[role="alert"]').filter({ hasText: /\S/ }).first();

for (const tool of TOOLS) {
  test.describe(tool.path, () => {
    test('processes a valid PDF', async ({ page }) => {
      const errors = await open(page, tool);
      await add(page, tool, 'valid-3-pages.pdf');
      await process(page, tool);
      expect(errors).toEqual([]);
    });

    test('explains a corrupted PDF, then works with a good one', async ({ page }) => {
      const errors = await open(page, tool);
      await add(page, tool, 'corrupted.pdf');
      await expect(alertText(page)).toContainText(/corrupted/i);
      if (tool.extra) await page.getByRole('button', { name: 'Clear all' }).click();
      await add(page, tool, 'valid-3-pages.pdf');
      await process(page, tool);
      expect(errors).toEqual([]);
    });

    test('asks for an unlocked copy of a password-protected PDF', async ({ page }) => {
      const errors = await open(page, tool);
      await add(page, tool, 'password-protected.pdf');
      await expect(alertText(page)).toContainText(/password protected/i);
      expect(errors).toEqual([]);
    });

    test('handles a PDF that opens without a password but restricts editing', async ({ page }) => {
      const errors = await open(page, tool);
      await add(page, tool, 'owner-restricted.pdf');
      if (tool.copiesPages) {
        await expect(alertText(page)).toContainText('has editing restrictions');
        await expect(alertText(page)).not.toContainText('password protected');
      } else {
        await process(page, tool);
      }
      expect(errors).toEqual([]);
    });
  });
}

test('page limits are explained for a 400-page PDF', async ({ page }) => {
  test.setTimeout(90_000);
  const big = { name: 'big.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(400) };

  await page.goto('/tools/merge-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles([
    { name: 'valid-3-pages.pdf', mimeType: 'application/pdf', buffer: fs.readFileSync(fixture('valid-3-pages.pdf')) },
    big,
  ]);
  await expect(page.getByTestId('tool-error')).toContainText('Merge up to 300 pages at a time');
  await expect(page.getByRole('button', { name: 'Merge 2 files', exact: true })).toBeDisabled();

  await page.goto('/tools/pdf-to-jpg');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles(big);
  await expect(page.getByText('Convert up to 100 pages at a time')).toBeVisible();

  await page.goto('/tools/split-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles(big);
  await expect(page.getByTestId('pdf-info')).toContainText('400 pages');
  await page.getByRole('button', { name: 'Every page' }).click();
  await expect(page.getByText('Split into at most 200')).toBeVisible();
});

test('JPG to PDF turns away a PDF with a clear message', async ({ page }) => {
  await page.goto('/tools/jpg-to-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles(fixture('valid-3-pages.pdf'));
  await expect(page.getByTestId('tool-error')).toBeVisible();
  await expect(page.getByTestId('image-item')).toHaveCount(0);
});

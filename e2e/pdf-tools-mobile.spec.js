import { expect, test } from '@playwright/test';
import { createValidPdfBuffer } from './helpers/pdfFixtures.js';
import { createPngBuffer } from './helpers/imageFixtures.js';

// Phone-width checks for the five PDF tools: no sideways scrolling, the main action reachable
// without scrolling once files are added, 44px touch targets, and the download revealed after
// processing.

const WIDTHS = [360, 390, 430];
const HEIGHT = 800;

const pdf = async (name, pages) => ({ name, mimeType: 'application/pdf', buffer: await createValidPdfBuffer(pages) });

const TOOLS = [
  {
    path: '/tools/compress-pdf',
    files: async () => [await pdf('sample.pdf', 3)],
    download: 'Download PDF',
  },
  {
    path: '/tools/merge-pdf',
    files: async () => [await pdf('a.pdf', 1), await pdf('b.pdf', 2)],
    download: 'Download merged PDF',
  },
  {
    path: '/tools/split-pdf',
    files: async () => [await pdf('long.pdf', 4)],
    download: 'Download PDF',
  },
  {
    path: '/tools/pdf-to-jpg',
    files: async () => [await pdf('one.pdf', 1)],
    download: 'Download JPG',
  },
  {
    path: '/tools/jpg-to-pdf',
    files: async () => [{ name: 'scan.png', mimeType: 'image/png', buffer: createPngBuffer(300, 400) }],
    download: 'Download PDF',
  },
];

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Mobile Chrome', 'Phone layout checks run once, at explicit viewport sizes.');
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

async function pageWidth(page) {
  return page.evaluate(() => Math.max(document.body.scrollWidth, document.documentElement.scrollWidth));
}

for (const tool of TOOLS) {
  test.describe(tool.path, () => {
    for (const width of WIDTHS) {
      test(`no horizontal overflow at ${width}px, before and after adding files`, async ({ page }) => {
        await page.setViewportSize({ width, height: HEIGHT });
        await page.goto(tool.path);
        await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
        expect(await pageWidth(page)).toBeLessThanOrEqual(width + 1);

        await page.getByTestId('tool-file-input').setInputFiles(await tool.files());
        await expect(page.getByTestId('mobile-action-bar')).toBeVisible();
        expect(await pageWidth(page)).toBeLessThanOrEqual(width + 1);
      });
    }

    test('main action is on screen after adding files, and buttons are at least 44px', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: HEIGHT });
      await page.goto(tool.path);
      await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
      await page.getByTestId('tool-file-input').setInputFiles(await tool.files());

      const bar = page.getByTestId('mobile-action-bar');
      await expect(bar).toBeVisible();
      await expect(bar.locator('button')).toBeInViewport();
      await expect(bar.locator('button')).toBeEnabled();

      const tooSmall = await page.locator('[data-tool-hydrated="true"] button').evaluateAll((buttons) =>
        buttons
          .filter((button) => button.offsetParent !== null)
          .map((button) => ({ label: button.getAttribute('aria-label') || button.textContent?.trim(), height: button.getBoundingClientRect().height }))
          .filter((button) => button.height < 44)
      );
      expect(tooSmall).toEqual([]);
    });

    test('processing from the sticky bar reveals the download button', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: HEIGHT });
      await page.goto(tool.path);
      await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
      await page.getByTestId('tool-file-input').setInputFiles(await tool.files());

      await page.getByTestId('mobile-action-bar').locator('button').click();
      await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 20_000 });
      const download = page.getByRole('button', { name: tool.download, exact: true });
      await expect(download).toBeInViewport();
      await expect(download).toBeFocused();
      await expect(page.getByTestId('mobile-action-bar')).toHaveCount(0);
    });
  });
}

test('Split PDF range fields use a keyboard with comma and dash', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: HEIGHT });
  await page.goto('/tools/split-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles(await pdf('long.pdf', 4));
  await expect(page.getByLabel('Pages to keep')).not.toHaveAttribute('inputmode', 'numeric');
  await page.getByRole('button', { name: 'Custom ranges' }).click();
  await expect(page.getByLabel('Ranges (one file each)')).not.toHaveAttribute('inputmode', 'numeric');
  const fontSize = await page.getByLabel('Ranges (one file each)').evaluate((input) => parseFloat(getComputedStyle(input).fontSize));
  expect(fontSize).toBeGreaterThanOrEqual(16);
});

test('Compress PDF puts the tool before the size table on phones', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: HEIGHT });
  await page.goto('/tools/compress-pdf');
  const toolTop = await page.locator('[aria-label="PDF compression tool"]').evaluate((el) => el.getBoundingClientRect().top);
  const tableTop = await page.getByTestId('compress-pdf-quick-answer').evaluate((el) => el.getBoundingClientRect().top);
  expect(toolTop).toBeLessThan(tableTop);
  expect(await pageWidth(page)).toBeLessThanOrEqual(361);
});

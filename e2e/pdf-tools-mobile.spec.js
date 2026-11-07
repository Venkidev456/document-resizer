import { expect, test } from '@playwright/test';
import { createValidPdfBuffer } from './helpers/pdfFixtures.js';
import { createPngBuffer } from './helpers/imageFixtures.js';

// Phone-width checks for the PDF and image tools: no sideways scrolling, the main action reachable
// without scrolling once files are added, 44px touch targets, and the download revealed after
// processing.

const WIDTHS = [360, 390, 430];
const HEIGHT = 800;

const pdf = async (name, pages) => ({ name, mimeType: 'application/pdf', buffer: await createValidPdfBuffer(pages) });

const TOOLS = [
  {
    path: '/tools/compress-pdf',
    action: /^Compress to/,
    files: async () => [await pdf('sample.pdf', 3)],
    download: 'Download PDF',
  },
  {
    path: '/tools/merge-pdf',
    action: 'Merge 2 files',
    files: async () => [await pdf('a.pdf', 1), await pdf('b.pdf', 2)],
    download: 'Download merged PDF',
  },
  {
    path: '/tools/split-pdf',
    action: 'Split PDF',
    files: async () => [await pdf('long.pdf', 4)],
    download: 'Download PDF',
  },
  {
    path: '/tools/pdf-to-jpg',
    action: /^Convert/,
    files: async () => [await pdf('one.pdf', 1)],
    download: 'Download JPG',
  },
  ...[
    ['/tools/organize-pdf', 'Save PDF'],
    ['/tools/rotate-pdf', 'Save rotated PDF'],
  ].map(([path, action]) => ({
    path,
    action,
    files: async () => [await pdf('pages.pdf', 3)],
    download: 'Download PDF',
  })),
  {
    path: '/tools/add-page-numbers',
    action: 'Add page numbers',
    files: async () => [await pdf('report.pdf', 3)],
    download: 'Download numbered PDF',
  },
  {
    path: '/tools/jpg-to-pdf',
    action: /^Convert|^Create/,
    files: async () => [{ name: 'scan.png', mimeType: 'image/png', buffer: createPngBuffer(300, 400) }],
    download: 'Download PDF',
  },
  ...['/tools/resize-image-to-kb', '/tools/signature-resize', '/tools/pan-card-photo-resize'].map((path) => ({
    path,
    action: /^Resize to/,
    files: async () => [{ name: 'photo.png', mimeType: 'image/png', buffer: createPngBuffer(600, 800) }],
    download: 'Download JPG',
  })),
  {
    path: '/tools/image-compressor',
    action: /^Compress/,
    files: async () => [{ name: 'photo.png', mimeType: 'image/png', buffer: createPngBuffer(600, 800) }],
    download: 'Download image',
  },
];

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Mobile Chrome', 'Phone layout checks run once, at explicit viewport sizes.');
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

/**
 * The main action a thumb can reach without scrolling: the sticky bar's button while the real button
 * is scrolled away, or the real button itself when it already fits on screen (the bar then hides).
 * Waits until the two agree, because the bar only learns where the real button is a frame later.
 */
async function onScreenAction(page, tool) {
  const bar = page.getByTestId('mobile-action-bar').locator('button');
  // The bar is aria-hidden, so a role query only finds the real button.
  const real = page.locator('[data-tool-hydrated="true"]').getByRole('button', { name: tool.action, exact: typeof tool.action === 'string' }).first();
  await expect(real).toBeAttached();
  const settled = async () => {
    const barShown = (await bar.count()) > 0;
    const realOnScreen = await real.evaluate((el) => {
      // Same 60% visibility threshold the bar's IntersectionObserver uses.
      const rect = el.getBoundingClientRect();
      const shown = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      return el.offsetParent !== null && rect.height > 0 && shown / rect.height >= 0.6;
    });
    return barShown !== realOnScreen ? (barShown ? 'bar' : 'real') : 'pending';
  };
  await expect.poll(settled).not.toBe('pending');
  return (await settled()) === 'bar' ? bar : real;
}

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
        await onScreenAction(page, tool);
        expect(await pageWidth(page)).toBeLessThanOrEqual(width + 1);
      });
    }

    test('main action is on screen after adding files, and buttons are at least 44px', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: HEIGHT });
      await page.goto(tool.path);
      await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
      await page.getByTestId('tool-file-input').setInputFiles(await tool.files());

      const action = await onScreenAction(page, tool);
      await expect(action).toBeInViewport();
      await expect(action).toBeEnabled();

      const tooSmall = await page.locator('[data-tool-hydrated="true"] button').evaluateAll((buttons) =>
        buttons
          .filter((button) => button.offsetParent !== null)
          .map((button) => ({ label: button.getAttribute('aria-label') || button.textContent?.trim(), height: button.getBoundingClientRect().height }))
          .filter((button) => button.height < 44)
      );
      expect(tooSmall).toEqual([]);
    });

    test('processing from the on-screen action reveals the download button', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: HEIGHT });
      await page.goto(tool.path);
      await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
      await page.getByTestId('tool-file-input').setInputFiles(await tool.files());

      await (await onScreenAction(page, tool)).click();
      await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 20_000 });
      const download = page.getByRole('button', { name: tool.download, exact: true });
      await expect(download).toBeInViewport();
      await expect(download).toBeFocused();
      await expect(page.getByTestId('mobile-action-bar')).toHaveCount(0);
    });
  });
}

test('sticky action bar steps aside while a Google bottom anchor ad is on screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: HEIGHT });
  await page.goto('/tools/merge-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles([await pdf('a.pdf', 1), await pdf('b.pdf', 1)]);
  const bar = page.getByTestId('mobile-action-bar');
  await expect(bar).toBeVisible();

  // Same shape as an auto-ads anchor: a fixed <ins class="adsbygoogle"> pinned to the bottom edge.
  await page.evaluate(() => {
    const ad = document.createElement('ins');
    ad.className = 'adsbygoogle adsbygoogle-noablate';
    ad.id = 'fake-anchor-ad';
    ad.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:60px;display:block;z-index:2147483647';
    document.body.appendChild(ad);
  });
  await expect(bar).toHaveCount(0);

  await page.evaluate(() => {
    document.getElementById('fake-anchor-ad').style.display = 'none';
  });
  await expect(bar).toBeVisible();
});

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

test('Merge PDF reorders files by dragging the grip on a touch screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: HEIGHT });
  await page.goto('/tools/merge-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles([await pdf('a.pdf', 1), await pdf('b.pdf', 1), await pdf('c.pdf', 1)]);
  const rows = page.getByTestId('merge-item');
  await expect(rows).toHaveCount(3);

  const handle = rows.nth(0).getByTestId('queue-drag-handle');
  const start = await handle.boundingBox();
  const last = await rows.nth(2).boundingBox();
  const touch = { pointerType: 'touch', pointerId: 7, isPrimary: true, bubbles: true };
  await handle.dispatchEvent('pointerdown', { ...touch, clientX: start.x + 5, clientY: start.y + 5 });
  await handle.dispatchEvent('pointermove', { ...touch, clientX: start.x + 5, clientY: last.y + last.height - 4 });
  await handle.dispatchEvent('pointerup', { ...touch, clientX: start.x + 5, clientY: last.y + last.height - 4 });

  await expect(rows.nth(0)).toContainText('b.pdf');
  await expect(rows.nth(1)).toContainText('c.pdf');
  await expect(rows.nth(2)).toContainText('a.pdf');
});

test('Split PDF shares every part at once where the browser supports file sharing', async ({ page }) => {
  await page.addInitScript(() => {
    window.__shared = [];
    navigator.canShare = () => true;
    navigator.share = async (data) => {
      window.__shared.push(data.files.map((file) => file.name));
    };
  });
  await page.setViewportSize({ width: 390, height: HEIGHT });
  await page.goto('/tools/split-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles(await pdf('long.pdf', 4));
  await page.getByRole('button', { name: 'Every page' }).click();
  await page.getByRole('button', { name: 'Split PDF', exact: true }).click();
  await expect(page.getByTestId('split-part')).toHaveCount(4);

  await page.getByRole('button', { name: 'Share all (4) / Save to Files' }).click();
  const shared = await page.evaluate(() => window.__shared);
  expect(shared).toHaveLength(1);
  expect(shared[0]).toHaveLength(4);
  expect(shared[0].every((name) => name.endsWith('.pdf'))).toBe(true);
});


test('PDF to JPG warns before a big job on a low-memory phone', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 0.25 }));
  await page.setViewportSize({ width: 390, height: HEIGHT });
  await page.goto('/tools/pdf-to-jpg');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles(await pdf('long.pdf', 12));
  await expect(page.getByTestId('heavy-job-warning')).toContainText('12 pages is a big job for this device');
});

test('no memory warning for an everyday file', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: HEIGHT });
  await page.goto('/tools/pdf-to-jpg');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles(await pdf('short.pdf', 3));
  await expect(page.getByTestId('pdf-info')).toBeVisible();
  await expect(page.getByTestId('heavy-job-warning')).toHaveCount(0);
});

test('Merge PDF does the PDF work in a Web Worker', async ({ page }) => {
  const workers = [];
  page.on('worker', (worker) => workers.push(worker.url()));
  await page.setViewportSize({ width: 390, height: HEIGHT });
  await page.goto('/tools/merge-pdf');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles([await pdf('a.pdf', 1), await pdf('b.pdf', 2)]);
  await page.getByRole('button', { name: 'Merge 2 files', exact: true }).click();
  await expect(page.getByTestId('tool-result')).toBeVisible();
  expect(workers.length).toBeGreaterThan(0);
});

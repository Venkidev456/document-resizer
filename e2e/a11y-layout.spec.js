import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = [
  '/',
  '/tools',
  '/tools/resize-image-to-kb',
  '/tools/image-compressor',
  '/tools/photo-size-checker',
  '/tools/compress-pdf',
  '/tools/jpg-to-pdf',
  '/tools/merge-pdf',
  '/tools/pdf-to-jpg',
  '/tools/split-pdf',
  '/tools/organize-pdf',
  '/tools/rotate-pdf',
  '/tools/add-page-numbers',
  '/tools/pdf-to-png',
  '/tools/heic-to-jpg',
  '/tools/resize-image',
  '/tools/webp-to-png',
  '/tools/jpg-to-webp',
  '/tools/add-watermark',
  '/tools/resize-image-to-kb?size=50',
  '/guides/printed-passport-photo-vs-upload-photo',
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

for (const route of ROUTES) {
  test(`${route} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator('main')).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = results.violations
      .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
      .map((violation) => `${violation.id}: ${violation.nodes.slice(0, 3).map((node) => node.target.join(' ')).join(' | ')}`);
    expect(serious).toEqual([]);
  });

  for (const width of [360, 390]) {
    test(`${route} fits a ${width}px screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    });
  }
}

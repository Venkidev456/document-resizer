import { expect, test } from '@playwright/test';
import { createPngBuffer } from './helpers/imageFixtures.js';
import { createValidPdfBuffer } from './helpers/pdfFixtures.js';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

const lowMemoryPhone = (page) => page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 0.25 }));

test.describe('Watermark memory warning', () => {
  test('warns before stamping many photos on a low-memory phone', async ({ page }) => {
    await lowMemoryPhone(page);
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    const photos = Array.from({ length: 8 }, (_, i) => ({ name: `p${i + 1}.png`, mimeType: 'image/png', buffer: createPngBuffer(200, 200) }));
    await page.getByTestId('tool-file-input').setInputFiles(photos);
    await expect(page.getByTestId('file-list')).toContainText('p8.png');
    await expect(page.getByTestId('heavy-job-warning')).toContainText('8 images is a big job for this device');
    // Advisory only: the job can still run.
    await expect(page.getByRole('button', { name: 'Add watermark to 8 files' }).first()).toBeEnabled();
  });

  test('does not count PDF pages as photos, because PDFs are stamped without redrawing', async ({ page }) => {
    await lowMemoryPhone(page);
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'long.pdf', mimeType: 'application/pdf', buffer: await createValidPdfBuffer(12) });
    await expect(page.getByTestId('file-list')).toContainText('12 pages');
    await expect(page.getByTestId('heavy-job-warning')).toHaveCount(0);
  });

  test('stays quiet for an everyday photo', async ({ page }) => {
    await page.goto('/tools/add-watermark');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles({ name: 'id.png', mimeType: 'image/png', buffer: createPngBuffer(300, 300) });
    await expect(page.getByTestId('watermark-canvas')).toBeVisible();
    await expect(page.getByTestId('heavy-job-warning')).toHaveCount(0);
  });
});

test.describe('Breadcrumbs match their structured data', () => {
  const pages = [
    '/tools/resize-image-to-kb',
    '/tools/signature-resize',
    '/tools/pan-card-photo-resize',
    '/tools/image-compressor',
    '/tools/compress-pdf',
    '/tools/merge-pdf',
    '/tools/split-pdf',
    '/tools/organize-pdf',
    '/tools/rotate-pdf',
    '/tools/add-page-numbers',
    '/tools/pdf-to-jpg',
    '/tools/jpg-to-pdf',
    '/tools/photo-size-checker',
    '/tools/add-watermark',
    '/tools/passport-size-photo-maker',
  ];

  for (const path of pages) {
    test(`${path} shows Home › Tools › page, as in its BreadcrumbList`, async ({ page }) => {
      await page.goto(path);
      const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
      await expect(crumbs.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
      await expect(crumbs.getByRole('link', { name: 'Tools' })).toHaveAttribute('href', '/tools');

      const schemas = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap((text) => [JSON.parse(text)].flat());
      const list = schemas.find((data) => data['@type'] === 'BreadcrumbList');
      const names = list.itemListElement.map((item) => item.name);
      expect(names.slice(0, 2)).toEqual(['Home', 'Tools']);
      // The last schema entry is the page itself and is shown as plain text.
      await expect(crumbs).toContainText(names[2]);
      const visible = (await crumbs.innerText()).split('/').map((part) => part.trim());
      expect(visible).toEqual(names);
    });
  }

  test('the Home crumb goes to the home page', async ({ page }) => {
    await page.goto('/tools/merge-pdf');
    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('h1')).toBeVisible();
  });
});

test.describe('Home hero', () => {
  test('fills the task grid with a link to every tool', async ({ page }) => {
    await page.goto('/');
    const tasks = page.getByRole('group', { name: 'Popular tasks' });
    await expect(tasks.getByRole('link')).toHaveCount(8);
    const all = tasks.getByRole('link', { name: 'See all tools' });
    await expect(all).toHaveAttribute('href', '/tools');
    await all.click();
    await expect(page).toHaveURL(/\/tools\/?$/);
  });
});

test.describe('CSP reporting', () => {
  test('pages name a report endpoint for the report-only policy', async ({ request }) => {
    const response = await request.get('/tools/compress-pdf');
    const csp = response.headers()['content-security-policy-report-only'];
    expect(csp).toContain('report-uri /api/csp-report');
    expect(csp).toContain('report-to csp-endpoint');
    expect(response.headers()['reporting-endpoints']).toBe('csp-endpoint="/api/csp-report"');
  });

  test('the endpoint accepts both report formats and malformed bodies', async ({ request }) => {
    const legacy = await request.post('/api/csp-report', {
      headers: { 'content-type': 'application/csp-report' },
      data: JSON.stringify({ 'csp-report': { 'document-uri': 'http://localhost/', 'effective-directive': 'img-src', 'blocked-uri': 'https://x.example/a.png' } }),
    });
    expect(legacy.status()).toBe(204);
    const batch = await request.post('/api/csp-report', {
      headers: { 'content-type': 'application/reports+json' },
      data: JSON.stringify([{ type: 'csp-violation', body: { documentURL: 'http://localhost/', effectiveDirective: 'script-src', blockedURL: 'inline' } }]),
    });
    expect(batch.status()).toBe(204);
    const junk = await request.post('/api/csp-report', { headers: { 'content-type': 'text/plain' }, data: 'not json' });
    expect(junk.status()).toBe(204);
  });

  test('the endpoint rejects oversized bodies and other methods', async ({ request }) => {
    const big = await request.post('/api/csp-report', { headers: { 'content-type': 'application/csp-report' }, data: 'x'.repeat(40 * 1024) });
    expect(big.status()).toBe(413);
    const get = await request.get('/api/csp-report');
    expect(get.status()).toBe(405);
  });

  test('tool pages log no CSP console warning', async ({ page }) => {
    const warnings = [];
    page.on('console', (message) => {
      if (/report-only mode|report-to|report-uri/i.test(message.text())) warnings.push(message.text());
    });
    await page.goto('/tools/resize-image-to-kb');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.goto('/tools/merge-pdf');
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    expect(warnings).toEqual([]);
  });
});

test.describe('Reduced motion', () => {
  test('smooth scrolling is off when the visitor asks for less motion', async ({ page }) => {
    await page.goto('/');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('smooth');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  });
});

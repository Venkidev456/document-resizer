import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

test('KB resizer exposes one canonical page for quick and custom targets', async ({ page }) => {
  await page.goto('/tools/resize-image-to-kb');

  await expect(page.locator('h1')).toContainText('Resize Image in KB');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://www.kbsnap.in/tools/resize-image-to-kb'
  );

  const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent || '{}')['@type'])
  );
  expect(schemaTypes).toEqual(expect.arrayContaining(['WebApplication', 'BreadcrumbList', 'FAQPage']));
});

test('KB resizer uploads, crops, and processes a custom output', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  const requestFailures = [];
  const isFirstParty = (url) => !url || new URL(url).hostname === 'localhost';
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      !message.text().includes('/_next/hmr') &&
      isFirstParty(message.location()?.url)
    ) {
      consoleErrors.push(message.text());
    }
  });
  page.on('requestfailed', (request) => {
    if (isFirstParty(request.url())) requestFailures.push(`${request.url()}: ${request.failure()?.errorText}`);
  });
  await page.goto('/tools/resize-image-to-kb');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  const quickTarget = page.getByRole('button', { name: '50KB', exact: true });
  await quickTarget.click();
  expect(requestFailures).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
  await expect(quickTarget).toHaveAttribute('aria-pressed', 'true');
  const fileInput = page.getByTestId('tool-file-input');
  await fileInput.setInputFiles('public/kbsnap-social.png');

  expect(pageErrors).toEqual([]);

  await expect(page.getByTestId('crop-canvas')).toBeVisible();
  await page.getByLabel('Width (px)').fill('400');
  await page.getByLabel('Height (px)').fill('300');
  await page.getByRole('button', { name: 'Resize to 50KB max' }).click();

  const result = page.getByTestId('tool-result');
  await expect(result).toContainText('Ready to download');
  await expect(result).toContainText('400 × 300px');
  await expect(result.getByRole('button', { name: 'Download JPG' })).toBeVisible();
});

test('signature resizer exposes editable presets and cleanup controls', async ({ page }) => {
  await page.goto('/tools/signature-resize');

  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://www.kbsnap.in/tools/signature-resize'
  );

  const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent || '{}')['@type'])
  );
  expect(schemaTypes).toEqual(expect.arrayContaining(['WebApplication', 'BreadcrumbList', 'FAQPage']));

  await page.getByRole('button', { name: /Wide signature/ }).click();
  await expect(page.getByLabel('Width (px)')).toHaveValue('350');
  await expect(page.getByLabel('Height (px)')).toHaveValue('150');
  await expect(page.getByLabel('Maximum file size (KB)')).toHaveValue('50');
  await expect(page.getByLabel('Clean paper background')).toBeChecked();
  await expect(page.getByLabel(/Cleanup threshold/)).toBeVisible();
});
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
  expect(schemaTypes).toEqual(expect.arrayContaining(['SoftwareApplication', 'BreadcrumbList', 'FAQPage']));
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
      // Preconnect hints to ad/analytics hosts fail when the test machine has no DNS.
      !message.text().startsWith('Failed to preconnect') &&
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

  const nextSteps = result.getByTestId('result-next-steps');
  await expect(nextSteps.getByRole('link', { name: /Join photo \+ signature/ })).toHaveAttribute('href', '/tools/photo-signature-joiner');
  const share = nextSteps.getByTestId('share-whatsapp');
  await expect(share).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=.*%2Ftools%2Fresize-image-to-kb$/);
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
  expect(schemaTypes).toEqual(expect.arrayContaining(['SoftwareApplication', 'BreadcrumbList', 'FAQPage']));

  await page.getByRole('button', { name: /Wide signature/ }).click();
  await expect(page.getByLabel('Width (px)')).toHaveValue('350');
  await expect(page.getByLabel('Height (px)')).toHaveValue('150');
  await expect(page.getByLabel('Maximum file size (KB)')).toHaveValue('50');
  await expect(page.getByLabel('Clean paper background')).toBeChecked();
  await expect(page.getByLabel(/Cleanup threshold/)).toBeVisible();
});
test('contact form preselects the subject from a link and has no exam requests', async ({ page }) => {
  await page.goto('/contact?subject=technical-issue#contact-form');
  await expect(page.getByLabel(/Subject/)).toHaveValue('technical-issue');
  await expect(page.getByTestId('request-exam')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/request an exam|wrong spec/i);
});

test('signature resizer enforces the 10KB minimum from ?min=10&max=20', async ({ page }) => {
  await page.goto('/tools/signature-resize?min=10&max=20');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByLabel('Maximum file size (KB)')).toHaveValue('20');
  await expect(page.getByTestId('min-kb-note')).toContainText('at least 10KB');
  await page.goto('/tools/signature-resize');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await expect(page.getByTestId('min-kb-note')).toHaveCount(0);
});

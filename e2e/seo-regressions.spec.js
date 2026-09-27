import { expect, test } from '@playwright/test';

const SITE_URL = 'https://www.kbsnap.in';

test.describe.configure({ mode: 'serial' });
test.setTimeout(120_000);

function desktopOnly(testInfo) {
  test.skip(testInfo.project.name !== 'Desktop Chrome', 'SEO crawl runs once per suite.');
}

test('every sitemap URL resolves and self-canonicalizes', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const sitemapResponse = await request.get('/sitemap.xml');
  expect(sitemapResponse.ok()).toBe(true);
  const sitemap = await sitemapResponse.text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

  expect(urls.length).toBeGreaterThan(80);
  expect(urls).not.toContain(`${SITE_URL}/guides/category/other`);

  for (const url of urls) {
    const pathname = new URL(url).pathname;
    const response = await request.get(pathname);
    expect(response.status(), `${pathname} should return 200`).toBe(200);
    const html = await response.text();
    expect(html, `${pathname} is in the sitemap so must not be noindex`).not.toMatch(/<meta name="robots" content="noindex/);
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
    expect(canonicals, `${pathname} should have one canonical`).toHaveLength(1);
    expect(canonicals[0][1]).toBe(url);
  }
});

test('empty guide categories are noindex but links remain followable', async ({ page }, testInfo) => {
  desktopOnly(testInfo);

  const response = await page.goto('/guides/category/other');
  expect(response?.status()).toBe(200);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex, follow/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${SITE_URL}/guides/category/other`
  );
});

test('representative structured data is valid JSON', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const expectedSchemas = new Map([
    ['/about', ['AboutPage']],
    ['/contact', ['ContactPage']],
    ['/tools', ['CollectionPage']],
    ['/faq', ['FAQPage']],
    ['/exams/central', ['BreadcrumbList', 'ItemList', 'CollectionPage']],
  ]);

  for (const [pathname, expectedTypes] of expectedSchemas) {
    const response = await request.get(pathname);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
      .map((match) => match[1]);
    const parsedSchemas = schemas.map((schema) => JSON.parse(schema.replaceAll('&quot;', '"')));
    const schemaTypes = parsedSchemas.map((schema) => schema['@type']);

    for (const expectedType of expectedTypes) {
      expect(schemaTypes, `${pathname} should include ${expectedType}`).toContain(expectedType);
    }
  }
});

test('social preview is a valid 1200 by 630 PNG', async ({ page, request }, testInfo) => {
  desktopOnly(testInfo);

  const response = await request.get('/kbsnap-social.png');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('image/png');

  await page.goto('/');
  const dimensions = await page.evaluate(async () => {
    const image = new Image();
    image.src = '/kbsnap-social.png';
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  });

  expect(dimensions).toEqual({ width: 1200, height: 630 });
});
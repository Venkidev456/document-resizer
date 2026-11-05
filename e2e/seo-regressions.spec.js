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

  expect(urls.length).toBeGreaterThan(30);
  for (const url of urls) {
    expect(url, 'sitemap has no removed, redirected or parameter URLs').not.toMatch(
      /\/resize\/|\/exams\/|spec-updates|guides\/category|-\d+kb$|-under-\d+kb$|ssc-photo-resizer|sentry|\?/
    );
  }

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

test('ads load only on content pages: not on 404, contact, privacy or terms', async ({ page }, testInfo) => {
  desktopOnly(testInfo);

  await page.goto('/');
  await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(1);

  const missing = await page.goto('/this-page-does-not-exist');
  expect(missing?.status()).toBe(404);
  await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);

  for (const pathname of ['/contact', '/privacy', '/terms']) {
    await page.goto(pathname);
    await expect(page.locator('script[src*="adsbygoogle"]'), pathname).toHaveCount(0);
  }
});

test('noindexed tools are ad-free; removed exam guides and pages redirect', async ({ page, request }, testInfo) => {
  desktopOnly(testInfo);

  await page.goto('/tools/pan-card-photo-resize');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex, follow/);
  await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);

  for (const [source, target] of [
    ['/guides/upsc-photo-resize', '/tools/resize-image-to-kb'],
    ['/guides/ssc-signature-guidelines', '/guides/signature-size-for-online-forms'],
    ['/guides/bank-exam-document-upload', '/guides/handwritten-declaration-thumb-impression'],
    ['/resize/ssc-selection-post', '/tools/resize-image-to-kb'],
    ['/exams/police', '/tools'],
  ]) {
    const response = await request.get(source);
    expect(new URL(response.url()).pathname, source).toBe(target);
  }
  expect((await request.get('/sentry-example-page')).status()).toBe(404);
});

test('site owner is named on the about page and guides', async ({ page, request }, testInfo) => {
  desktopOnly(testInfo);

  await page.goto('/about');
  await expect(page.locator('[data-testid="site-owner"]')).toContainText('Venkatesh');
  await expect(page.locator('[data-testid="site-owner"]')).toContainText('Hyderabad');

  await page.goto('/guides/photo-rejection-reasons');
  await expect(page.locator('[data-testid="guide-updated"]')).toContainText('Venkatesh');

  const html = await (await request.get('/')).text();
  expect(html).not.toContain('sameAs');
  expect(html).not.toContain('SearchAction');
  expect(html).not.toMatch(/(privacy|legal)@kbsnap\.in/);
});

test('representative structured data is valid JSON', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const expectedSchemas = new Map([
    ['/about', ['AboutPage']],
    ['/contact', ['ContactPage']],
    ['/tools', ['CollectionPage']],
    ['/faq', ['FAQPage']],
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

const decodeHtml = (text) =>
  text
    .replace(/<!-- -->/g, '')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const faqMatchesSchema = (html) => {
  const visibleQuestions = [...html.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>/g)].map((m) => decodeHtml(m[1]));
  const faqSchema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1]))
    .find((schema) => schema['@type'] === 'FAQPage');
  expect(faqSchema.mainEntity.map((q) => q.name)).toEqual(visibleQuestions);
  return visibleQuestions;
};

test('compress PDF page has the short answer box, page budget table and size presets in the raw HTML', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const html = await (await request.get('/tools/compress-pdf')).text();
  expect(html).toContain('<link rel="canonical" href="https://www.kbsnap.in/tools/compress-pdf"/>');
  const box = html.indexOf('data-testid="compress-pdf-quick-answer"');
  expect(box).toBeGreaterThan(html.indexOf('<h1'));
  expect(box).toBeLessThan(html.indexOf('aria-label="PDF compression tool"'));

  const table = html.match(/data-testid="compress-pdf-page-budget"[\s\S]*?<\/table>/)[0];
  const hrefs = [...table.matchAll(/href="([^"]+)"/g)].map((m) => decodeHtml(m[1]));
  expect(hrefs).toEqual([50, 100, 200, 300, 500].map((kb) => `/tools/compress-pdf?size=${kb}#tool`));
  expect(html).not.toMatch(/href="\/tools\/compress-pdf-to-\d+kb"/);
  expect(faqMatchesSchema(html).length).toBeGreaterThanOrEqual(8);
});

test('resize image in KB page has the size table, guidance and FAQ in the raw HTML', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const html = await (await request.get('/tools/resize-image-to-kb')).text();
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  expect(html).toContain('<link rel="canonical" href="https://www.kbsnap.in/tools/resize-image-to-kb"/>');
  const table = html.match(/data-testid="kb-size-table"[\s\S]*?<\/table>/)[0];
  const hrefs = [...table.matchAll(/href="([^"]+)"/g)].map((m) => decodeHtml(m[1]));
  expect(hrefs).toEqual([10, 20, 30, 50, 100, 200].map((kb) => `/tools/resize-image-to-kb?size=${kb}#tool`));
  expect(html).toContain('data-testid="kb-guide"');
  expect(html).not.toMatch(/href="\/tools\/resize-image-to-\d+kb"/);
  expect(faqMatchesSchema(html).length).toBeGreaterThanOrEqual(6);
});

test('guides hub, privacy and terms ship valid structured data in the raw HTML', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const expected = { '/guides': 'CollectionPage', '/privacy': 'WebPage', '/terms': 'WebPage' };
  for (const [path, pageType] of Object.entries(expected)) {
    const html = await (await request.get(path)).text();
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const page = schemas.find((schema) => schema['@type'] === pageType);
    expect(page, path).toBeTruthy();
    expect(page.url, path).toBe(`https://www.kbsnap.in${path}`);
    expect(html, path).toContain(`<link rel="canonical" href="https://www.kbsnap.in${path}"/>`);

    const breadcrumb = schemas.find((schema) => schema['@type'] === 'BreadcrumbList');
    expect(breadcrumb.itemListElement.at(-1).item, path).toBe(`https://www.kbsnap.in${path}`);

    if (path === '/guides') {
      expect(page.mainEntity.numberOfItems).toBe(page.mainEntity.itemListElement.length);
      for (const item of page.mainEntity.itemListElement) {
        expect(html, item.url).toContain(`href="${item.url.replace('https://www.kbsnap.in', '')}"`);
      }
    } else {
      expect(page.dateModified, path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const [y, m, d] = page.dateModified.split('-').map(Number);
      const shown = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      expect(html, `${path} shows the same last-updated date`).toContain(shown);
    }
  }
});

test('guide pages link matching, indexable tools in the raw HTML', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const relatedTools = async (path, testId) => {
    const html = await (await request.get(path)).text();
    const block = html.match(new RegExp(`data-testid="${testId}"[\\s\\S]*?</ul>`))[0];
    return [...block.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  };

  const guideTools = await relatedTools('/guides/how-to-scan-signature', 'guide-related-tools');
  expect(guideTools).toEqual(['/tools/signature-resize', '/tools/photo-size-checker']);

  for (const href of guideTools) {
    const html = await (await request.get(href)).text();
    expect(html, href).not.toMatch(/<meta name="robots" content="noindex/);
  }
});

test('unknown URLs get a real 404 with full navigation and no ads', async ({ page }, testInfo) => {
  desktopOnly(testInfo);

  const response = await page.goto('/resize-old-page-that-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/doesn.t exist/);
  await expect(page.getByTestId('not-found').locator('a[href="/tools/resize-image-to-kb"]')).toBeVisible();
  await expect(page.locator('footer a[href="/faq"]')).toBeVisible();
  await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);
});

test('tool pages carry server-rendered help, and the official-limit note only where form limits apply', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const words = (html) =>
    (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '')
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .split(/\s+/)
      .filter(Boolean).length;

  for (const path of ['/tools/png-to-jpg', '/tools/jpg-to-png', '/tools/webp-to-jpg', '/tools/heic-to-jpg', '/tools/rotate-pdf', '/tools/split-pdf', '/tools/organize-pdf', '/tools/add-page-numbers']) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toContain('latest official notification');
    expect(words(html), `${path} needs substantial static text`).toBeGreaterThan(700);
  }

  for (const path of ['/tools/resize-image-to-kb', '/tools/signature-resize', '/tools/photo-signature-joiner']) {
    const html = await (await request.get(path)).text();
    expect(html, path).toContain('latest official notification');
  }
});

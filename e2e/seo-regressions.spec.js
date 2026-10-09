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

  expect(urls.length).toBeGreaterThan(35);
  expect(urls).not.toContain(`${SITE_URL}/guides/category/other`);
  expect(urls).toContain(`${SITE_URL}/spec-updates`);
  expect(urls).toContain(`${SITE_URL}/resize/gate`);
  expect(urls).toContain(`${SITE_URL}/resize/ssc-cgl`);
  expect(urls).not.toContain(`${SITE_URL}/resize/upsc`);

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

test('unverified exam pages are noindex and ad-free; removed exam guides redirect', async ({ page, request }, testInfo) => {
  desktopOnly(testInfo);

  for (const pathname of ['/resize/upsc', '/exams/police', '/tools/pan-card-photo-resize']) {
    await page.goto(pathname);
    await expect(page.locator('meta[name="robots"]'), pathname).toHaveAttribute('content', /noindex, follow/);
    await expect(page.locator('script[src*="adsbygoogle"]'), pathname).toHaveCount(0);
  }

  for (const [source, target] of [
    ['/guides/upsc-photo-resize', '/resize/upsc'],
    ['/guides/ssc-signature-guidelines', '/guides/name-and-date-on-exam-photo'],
  ]) {
    const response = await request.get(source);
    expect(new URL(response.url()).pathname, source).toBe(target);
  }

  await page.goto('/guides/bank-exam-document-upload');
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="guide-sources"] a[href^="https://www.ibps.in/"]')).toBeVisible();
  await expect(page.locator('[data-testid="guide-updated"]')).toContainText('Venkatesh');
});

test('site owner is named and spec updates list verified exams', async ({ page, request }, testInfo) => {
  desktopOnly(testInfo);

  await page.goto('/about');
  await expect(page.locator('[data-testid="site-owner"]')).toContainText('Venkatesh');
  await expect(page.locator('[data-testid="site-owner"]')).toContainText('Hyderabad');

  await page.goto('/spec-updates');
  await expect(page.locator('[data-testid="verified-specs"] a[href="/resize/gate"]')).toBeVisible();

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
test('SSC Selection Post follows the exam page model in the raw HTML', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const html = await (await request.get('/resize/ssc-selection-post')).text();
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '');
  expect(h1).toBe('SSC Selection Post Photo and Signature Size: Resize to the Exact Limit');
  expect(h1).not.toMatch(/official/i);

  const quick = html.indexOf('data-testid="exam-quick-answer"');
  expect(quick, 'short answer box is server-rendered').toBeGreaterThan(html.indexOf('<h1'));
  expect(quick, 'short answer box sits above the tool').toBeLessThan(html.indexOf('Process Your Documents'));
  expect(html).toMatch(/Last verified: <time dateTime="2026-09-29">/);
  expect(html).toContain('10–20KB');
});

const decodeHtml = (text) =>
  text
    .replace(/<!-- -->/g, '')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

test('compress-PDF size pages are indexable with H1, intro and FAQ in the raw HTML', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const intros = new Set();
  for (const slug of ['compress-pdf-to-100kb', 'compress-pdf-to-200kb', 'compress-pdf-to-300kb']) {
    const html = await (await request.get(`/tools/${slug}`)).text();
    expect(html, slug).not.toMatch(/<meta name="robots" content="noindex/);

    const h1 = decodeHtml(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
    expect(h1).toMatch(/^Compress PDF to (100|200|300)KB Online$/);
    const intro = decodeHtml(html.match(/<h1[^>]*>[\s\S]*?<\/h1><p[^>]*>([\s\S]*?)<\/p>/)[1]);
    expect(intro.length, slug).toBeGreaterThan(80);
    intros.add(intro);

    const visibleQuestions = [...html.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>/g)].map((m) => decodeHtml(m[1]));
    const faqSchema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1]))
      .find((schema) => schema['@type'] === 'FAQPage');
    expect(faqSchema.mainEntity.map((q) => q.name), `${slug} FAQ schema matches the visible FAQ`).toEqual(visibleQuestions);
    expect(html, slug).toContain('data-testid="landing-fixes"');
  }
  expect(intros.size).toBe(3);
});

test('compress PDF hub has a short answer box and links only indexed size pages', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const html = await (await request.get('/tools/compress-pdf')).text();
  const box = html.indexOf('data-testid="compress-pdf-quick-answer"');
  expect(box).toBeGreaterThan(html.indexOf('<h1'));
  expect(box).toBeLessThan(html.indexOf('aria-label="PDF compression tool"'));

  const sizeLinks = html.match(/data-testid="compress-pdf-size-links"[\s\S]*?<\/div>/)[0];
  const hrefs = [...sizeLinks.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  expect(hrefs).toEqual(['/tools/compress-pdf-to-100kb', '/tools/compress-pdf-to-200kb', '/tools/compress-pdf-to-300kb']);
});

test('200KB image page is indexable with H1, intro, FAQ and verified exam links in the raw HTML', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const html = await (await request.get('/tools/resize-image-to-200kb')).text();
  expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  expect(html).toContain('<link rel="canonical" href="https://www.kbsnap.in/tools/resize-image-to-200kb"/>');
  expect(decodeHtml(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1])).toBe('Resize Image to 200KB Online');
  const intro = decodeHtml(html.match(/<h1[^>]*>[\s\S]*?<\/h1><p[^>]*>([\s\S]*?)<\/p>/)[1]);
  expect(intro).toContain('200KB');

  const visibleQuestions = [...html.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>/g)].map((m) => decodeHtml(m[1]));
  const faqSchema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1]))
    .find((schema) => schema['@type'] === 'FAQPage');
  expect(visibleQuestions.length).toBeGreaterThanOrEqual(6);
  expect(faqSchema.mainEntity.map((q) => q.name)).toEqual(visibleQuestions);

  expect(html).toContain('data-testid="landing-fixes"');
  for (const examId of ['neet-ug', 'jee-main', 'ugc-net']) {
    expect(html, examId).toContain(`href="/resize/${examId}"`);
  }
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

test('exam and guide pages link matching, indexable tools in the raw HTML', async ({ request }, testInfo) => {
  desktopOnly(testInfo);

  const relatedTools = async (path, testId) => {
    const html = await (await request.get(path)).text();
    const block = html.match(new RegExp(`data-testid="${testId}"[\\s\\S]*?</ul>`))[0];
    return [...block.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  };

  const neet = await relatedTools('/resize/neet-ug', 'exam-related-tools');
  expect(neet).toContain('/tools/resize-image-to-200kb');
  expect(neet).toContain('/tools/compress-pdf-to-100kb');
  expect(neet).not.toContain('/tools/jpg-to-pdf-under-200kb');

  const ssc = await relatedTools('/resize/ssc-cgl', 'exam-related-tools');
  expect(ssc).toContain('/tools/resize-image-to-50kb');
  expect(ssc).toContain('/tools/signature-resize-10kb-to-20kb');

  const guideTools = await relatedTools('/guides/how-to-scan-signature', 'guide-related-tools');
  expect(guideTools).toEqual(['/tools/signature-resize-10kb-to-20kb', '/tools/signature-resize']);

  for (const href of [...neet, ...ssc, ...guideTools]) {
    const html = await (await request.get(href)).text();
    expect(html, href).not.toMatch(/<meta name="robots" content="noindex/);
  }
});

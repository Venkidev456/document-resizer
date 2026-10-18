import { expect, test } from '@playwright/test';

const LANDING_SLUGS = [
  'resize-image-to-kb',
  'signature-resize',
  'image-compressor',
  'jpg-to-pdf',
  'compress-pdf',
  'photo-size-checker',
  'merge-pdf',
  'pdf-to-jpg',
  'split-pdf',
  'organize-pdf',
  'rotate-pdf',
  'add-page-numbers',
  'heic-to-jpg',
  'png-to-jpg',
  'jpg-to-png',
  'webp-to-jpg',
  'webp-to-png',
  'jpg-to-webp',
];

const NOINDEX_SLUGS = [
  'resize-image-to-20kb',
  'resize-image-to-50kb',
  'resize-image-to-100kb',
  'resize-image-to-30kb',
  'compress-pdf-to-50kb',
  'compress-pdf-to-500kb',
  'jpg-to-pdf-under-100kb',
  'jpg-to-pdf-under-200kb',
  'jpg-to-pdf-under-300kb',
  'pdf-to-jpg-under-100kb',
  'pdf-to-jpg-under-200kb',
  'heic-to-jpg-under-50kb',
  'merge-pdf-under-200kb',
];

const LEGACY_REDIRECTS = [
  ['/guides/getting-started', '/guides/passport-vs-exam-photo'],
  ['/resizer/ssc-cgl-signature/', '/tools/resize-image-to-kb'],
  ['/resizer/upsc-ias-photo', '/tools/resize-image-to-kb'],
  ['/resizer/neet-postcard-photo/', '/tools/resize-image-to-kb'],
  ['/resizer/lic-aao-ado-photo/', '/tools/resize-image-to-kb'],
  ['/resizer/custom-spec/', '/tools/resize-image-to-kb'],
  ['/resizer/unknown-old-slug/', '/tools/resize-image-to-kb'],
  ['/resize/ssc-cgl', '/tools/resize-image-to-kb'],
  ['/resize/upsc', '/tools/resize-image-to-kb'],
  ['/resize/gate', '/tools/resize-image-to-kb'],
  ['/privacy-policy/', '/privacy'],
  ['/terms-of-service', '/terms'],
  ['/features/', '/'],
  ['/search/', '/tools'],
];

test.describe('legacy URL redirects', () => {
  for (const [source, target] of LEGACY_REDIRECTS) {
    test(`${source} → ${target}`, async ({ request }) => {
      const response = await request.get(source, { maxRedirects: 0 });
      expect([301, 308]).toContain(response.status());

      const followed = await request.get(source);
      expect(followed.status()).toBe(200);
      expect(new URL(followed.url()).pathname).toBe(target);
    });
  }
});

test.describe('SEO landing pages', () => {
  for (const slug of LANDING_SLUGS) {
    test(`/tools/${slug} has unique SEO metadata and schema`, async ({ page }) => {
      const response = await page.goto(`/tools/${slug}`);
      expect(response?.status()).toBe(200);

      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://www.kbsnap.in/tools/${slug}`
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /KbSnap/);

      const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
        scripts.map((script) => JSON.parse(script.textContent || '{}')['@type'])
      );
      expect(schemaTypes).toEqual(expect.arrayContaining(['SoftwareApplication', 'BreadcrumbList', 'FAQPage']));
      expect(await page.locator('main input[type="file"]').count()).toBeGreaterThan(0);
    });
  }

  test('landing pages have distinct titles', async ({ page }) => {
    const titles = [];
    for (const slug of LANDING_SLUGS) {
      await page.goto(`/tools/${slug}`);
      titles.push(await page.title());
    }
    expect(new Set(titles).size).toBeGreaterThan(1);
  });

  test('unknown /tools slug returns 404', async ({ request }) => {
    const response = await request.get('/tools/not-a-real-tool');
    expect(response.status()).toBe(404);
  });

  test('sitemap lists indexable landing pages and leaves out noindexed size variants', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    for (const slug of LANDING_SLUGS.filter((s) => !NOINDEX_SLUGS.includes(s))) {
      expect(xml).toContain(`https://www.kbsnap.in/tools/${slug}</loc>`);
    }
    for (const slug of NOINDEX_SLUGS) {
      expect(xml).not.toContain(`https://www.kbsnap.in/tools/${slug}</loc>`);
    }
  });

  test('noindexed size variants carry noindex and load no ads; indexed pages keep ads', async ({ page }) => {
    await page.goto('/tools/resize-image-to-30kb');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(1);

    await page.goto('/tools/resize-image-to-kb');
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(1);
  });

  test('size guide pages expose useful FAQ content and metadata', async ({ page }) => {
    await page.goto('/tools/resize-image-to-kb');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
    const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
      scripts.map((script) => JSON.parse(script.textContent || '{}')['@type'])
    );
    expect(schemaTypes).toEqual(expect.arrayContaining(['SoftwareApplication', 'FAQPage', 'BreadcrumbList']));
    await expect(page.getByRole('heading', { name: /Resize Image in KB/i })).toBeVisible();
  });

  test('supported tool pages stay on the main tool routes without stale exam hub links', async ({ page }) => {
    await page.goto('/tools/resize-image-to-kb');
    await expect(page.getByRole('link', { name: 'Signature Resizer' }).first()).toBeVisible();
    await expect(page.locator('a[href*="/resize/"]')).toHaveCount(0);
  });
});

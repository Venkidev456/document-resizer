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

const LEGACY_REDIRECTS = [
  ['/guides/getting-started', '/guides/printed-passport-photo-vs-upload-photo'],
  ['/resizer/ssc-cgl-signature/', '/tools/signature-resize'],
  ['/resizer/maharashtra-police-signature/', '/tools/signature-resize'],
  ['/resizer/upsc-ias-photo', '/tools/resize-image-to-kb'],
  ['/resizer/neet-postcard-photo/', '/tools/resize-image-to-kb'],
  ['/resizer/lic-aao-ado-photo/', '/tools/resize-image-to-kb'],
  ['/resizer/custom-spec/', '/tools/resize-image-to-kb'],
  ['/resizer/unknown-old-slug/', '/tools/resize-image-to-kb'],
  ['/resize/ssc-cgl', '/tools/resize-image-to-kb'],
  ['/resize/upsc', '/tools/resize-image-to-kb'],
  ['/exams/banking', '/tools'],
  ['/spec-updates', '/guides'],
  ['/guides/category/central', '/guides'],
  ['/guides/bank-exam-document-upload', '/guides/handwritten-declaration-thumb-impression'],
  ['/guides/ssc-signature-guidelines', '/guides/signature-size-for-online-forms'],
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

const SIZE_VARIANT_REDIRECTS = [
  ['/tools/resize-image-to-10kb', '/tools/resize-image-to-kb?size=10'],
  ['/tools/resize-image-to-20kb', '/tools/resize-image-to-kb?size=20'],
  ['/tools/resize-image-to-30kb', '/tools/resize-image-to-kb?size=30'],
  ['/tools/resize-image-to-50kb', '/tools/resize-image-to-kb?size=50'],
  ['/tools/resize-image-to-100kb', '/tools/resize-image-to-kb?size=100'],
  ['/tools/resize-image-to-200kb', '/tools/resize-image-to-kb?size=200'],
  ['/tools/signature-resize-10kb-to-20kb', '/tools/signature-resize?min=10&max=20'],
  ['/tools/compress-pdf-to-50kb', '/tools/compress-pdf?size=50'],
  ['/tools/compress-pdf-to-100kb', '/tools/compress-pdf?size=100'],
  ['/tools/compress-pdf-to-200kb', '/tools/compress-pdf?size=200'],
  ['/tools/compress-pdf-to-300kb', '/tools/compress-pdf?size=300'],
  ['/tools/compress-pdf-to-500kb', '/tools/compress-pdf?size=500'],
  ['/tools/jpg-to-pdf-under-50kb', '/tools/jpg-to-pdf?size=50'],
  ['/tools/jpg-to-pdf-under-100kb', '/tools/jpg-to-pdf?size=100'],
  ['/tools/jpg-to-pdf-under-200kb', '/tools/jpg-to-pdf?size=200'],
  ['/tools/jpg-to-pdf-under-300kb', '/tools/jpg-to-pdf?size=300'],
  ['/tools/pdf-to-jpg-under-100kb', '/tools/pdf-to-jpg?size=100'],
  ['/tools/pdf-to-jpg-under-200kb', '/tools/pdf-to-jpg?size=200'],
  ['/tools/merge-pdf-under-200kb', '/tools/merge-pdf?size=200'],
  ['/tools/heic-to-jpg-under-50kb', '/tools/heic-to-jpg?size=50'],
  ['/tools/ssc-photo-resizer', '/tools/signature-resize?min=10&max=20'],
];

test.describe('size-variant redirects', () => {
  for (const [source, target] of SIZE_VARIANT_REDIRECTS) {
    test(`${source} → ${target} in one hop`, async ({ request }) => {
      const response = await request.get(source, { maxRedirects: 0 });
      expect([301, 308]).toContain(response.status());
      const location = new URL(response.headers()['location'], 'https://www.kbsnap.in');
      expect(`${location.pathname}${location.search}`).toBe(target);

      const followed = await request.get(target, { maxRedirects: 0 });
      expect(followed.status()).toBe(200);
    });
  }

  test('parent pages keep a clean canonical when opened with a size preset', async ({ page }) => {
    await page.goto('/tools/compress-pdf?size=100');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.kbsnap.in/tools/compress-pdf');
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://www.kbsnap.in/tools/compress-pdf');
  });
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

  test('sitemap lists the indexable landing pages', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    for (const slug of LANDING_SLUGS) {
      expect(xml).toContain(`https://www.kbsnap.in/tools/${slug}</loc>`);
    }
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

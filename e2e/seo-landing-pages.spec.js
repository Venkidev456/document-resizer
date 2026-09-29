import { expect, test } from '@playwright/test';

const LANDING_SLUGS = [
  'resize-image-to-20kb',
  'resize-image-to-50kb',
  'resize-image-to-100kb',
  'signature-resize-10kb-to-20kb',
  'compress-pdf-to-100kb',
  'compress-pdf-to-200kb',
  'ssc-photo-resizer',
  'jpg-to-pdf-under-50kb',
  'jpg-to-pdf-under-100kb',
  'jpg-to-pdf-under-200kb',
  'jpg-to-pdf-under-300kb',
  'resize-image-to-10kb',
  'resize-image-to-30kb',
  'resize-image-to-200kb',
  'compress-pdf-to-50kb',
  'compress-pdf-to-300kb',
  'compress-pdf-to-500kb',
  'add-name-date-on-photo',
  'photo-signature-joiner',
  'passport-size-photo-maker',
  'merge-pdf-under-200kb',
  'pdf-to-jpg-under-100kb',
  'pdf-to-jpg-under-200kb',
  'heic-to-jpg',
  'heic-to-jpg-under-50kb',
  'png-to-jpg',
  'jpg-to-png',
  'webp-to-jpg',
];

const NOINDEX_SLUGS = [
  'resize-image-to-10kb',
  'resize-image-to-30kb',
  'resize-image-to-200kb',
  'compress-pdf-to-50kb',
  'compress-pdf-to-200kb',
  'compress-pdf-to-300kb',
  'compress-pdf-to-500kb',
  'jpg-to-pdf-under-50kb',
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
  ['/resizer/ssc-cgl-signature/', '/resize/ssc-cgl'],
  ['/resizer/upsc-ias-photo', '/resize/upsc'],
  ['/resizer/neet-postcard-photo/', '/resize/neet-ug'],
  ['/resizer/lic-aao-ado-photo/', '/exams/banking'],
  ['/resizer/custom-spec/', '/tools/resize-image-to-kb'],
  ['/resizer/unknown-old-slug/', '/tools'],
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
      expect(schemaTypes).toEqual(expect.arrayContaining(['WebApplication', 'BreadcrumbList', 'FAQPage']));
      expect(await page.locator('main input[type="file"]').count()).toBeGreaterThan(0);
    });
  }

  test('landing pages have distinct titles', async ({ page }) => {
    const titles = [];
    for (const slug of LANDING_SLUGS) {
      await page.goto(`/tools/${slug}`);
      titles.push(await page.title());
    }
    expect(new Set(titles).size).toBe(titles.length);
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
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex, follow/);
    await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);

    await page.goto('/tools/resize-image-to-50kb');
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(1);
  });

  test('SSC hub table links to SSC exam pages', async ({ page }) => {
    await page.goto('/tools/ssc-photo-resizer');
    await expect(page.locator('table a[href="/resize/ssc-cgl"]')).toBeVisible();
    await expect(page.locator('table a[href="/resize/ssc-mts"]')).toBeVisible();
  });
});

test.describe('exam page SEO upgrades', () => {
  test('SSC CGL page has query-matching title, FAQ schema and live-capture notice', async ({ page }) => {
    await page.goto('/resize/ssc-cgl');
    await expect(page).toHaveTitle(/SSC CGL Photo & Signature Resizer/);
    await expect(page.getByTestId('live-capture-notice')).toBeVisible();

    const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
      scripts.map((script) => JSON.parse(script.textContent || '{}')['@type'])
    );
    expect(schemaTypes).toEqual(expect.arrayContaining(['SoftwareApplication', 'FAQPage', 'BreadcrumbList']));
    await expect(page.getByText(/What photo size does KbSnap use for SSC CGL/)).toBeVisible();
  });

  test('non-SSC exam page has no live-capture notice', async ({ page }) => {
    await page.goto('/resize/upsc');
    await expect(page.getByTestId('live-capture-notice')).toHaveCount(0);
  });

  test('exam pages show spec analysis and an honest verification status', async ({ page }) => {
    await page.goto('/resize/ssc-cgl');
    await expect(page.getByTestId('spec-verification')).toHaveAttribute('data-status', 'verified');
    await expect(page.getByTestId('exam-insights')).toContainText('SSC CGL');

    await page.goto('/resize/upsc');
    const notice = page.getByTestId('spec-verification');
    await expect(notice).toHaveAttribute('data-status', 'unverified');
    await expect(notice.getByRole('link', { name: /official .* website/ })).toHaveAttribute('href', 'https://upsc.gov.in');

    await page.goto('/resize/gate');
    const verified = page.getByTestId('spec-verification');
    await expect(verified).toHaveAttribute('data-status', 'verified');
    await expect(verified.getByRole('link', { name: 'View the official page' })).toHaveAttribute(
      'href',
      'https://gate2026.iitg.ac.in/photograph-and-signature.html'
    );
    await expect(page.getByTestId('official-summary')).toContainText('580×180');
  });
});

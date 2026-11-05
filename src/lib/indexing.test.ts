import { describe, expect, it } from 'vitest';
import { GUIDES } from '@/data/guides';
import { LANDING_PAGES } from '@/data/landingPages';
import { SIZE_VARIANT_REDIRECTS, getLegacyRedirectMap } from '@/data/legacyRedirects.js';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { SITE_URL } from './site';
import { getNoindexPaths, isGuideIndexable, isLandingIndexable } from './indexing';

const sitemapPaths = () => new Set(sitemap().map((entry) => entry.url.replace(SITE_URL, '') || '/'));

describe('indexing rules', () => {
  it('indexes exam-specific guides only when they cite a source', () => {
    for (const guide of GUIDES.filter((g) => g.category === 'exam-specific')) {
      expect(isGuideIndexable(guide), guide.slug).toBe((guide.sources?.length ?? 0) > 0);
    }
    for (const guide of GUIDES.filter((g) => g.category !== 'exam-specific')) {
      expect(isGuideIndexable(guide), guide.slug).toBe(true);
    }
  });

  it('keeps landing pages indexable unless explicitly blocked', () => {
    for (const page of LANDING_PAGES) {
      expect(isLandingIndexable(page.slug), page.slug).toBe(true);
    }
  });

  it('keeps indexable landing pages in search', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${SITE_URL}/tools/resize-image-to-kb`);
    expect(urls).toContain(`${SITE_URL}/tools/heic-to-jpg`);
  });

  it('never lists a redirected or removed URL in the sitemap', () => {
    const paths = sitemapPaths();
    for (const source of Object.keys(getLegacyRedirectMap())) {
      expect(paths.has(source), source).toBe(false);
    }
    for (const source of Object.keys(SIZE_VARIANT_REDIRECTS)) expect(paths.has(source), source).toBe(false);
    for (const path of paths) {
      expect(path, path).not.toMatch(/^\/(resize|exams|spec-updates|sentry)|^\/guides\/category|\?/);
    }
  });

  it('never points related links or fixes at noindexed pages', () => {
    const noindex = new Set(getNoindexPaths());
    for (const page of LANDING_PAGES) {
      for (const link of [...page.related, ...(page.fixes?.items ?? [])]) {
        expect(noindex.has(link.href), `${page.slug} -> ${link.href}`).toBe(false);
      }
    }
  });

  it('never lists a noindexed path in the sitemap', () => {
    const paths = sitemapPaths();
    for (const path of getNoindexPaths()) {
      expect(paths.has(path), path).toBe(false);
    }
  });

  it('lists only unique canonical https://www URLs in the sitemap', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(SITE_URL).toBe('https://www.kbsnap.in');
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) {
      expect(url.startsWith(SITE_URL), url).toBe(true);
      expect(url === SITE_URL || !url.endsWith('/'), url).toBe(true);
    }
    for (const entry of sitemap()) {
      expect(Number.isNaN(new Date(entry.lastModified ?? '').getTime()), entry.url).toBe(false);
    }
  });

  it('lets crawlers in and points robots.txt at the sitemap', () => {
    const config = robots();
    expect(config.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    for (const rule of rules) expect(rule.disallow ?? [], 'robots disallow').toEqual([]);
    expect(rules.find((rule) => rule.userAgent === 'Mediapartners-Google')?.allow, 'AdSense crawler').toBe('/');
  });
});

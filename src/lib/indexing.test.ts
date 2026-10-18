import { describe, expect, it } from 'vitest';
import { getAllExams } from '@/data/exams';
import { GUIDES } from '@/data/guides';
import { SPEC_VERIFICATION } from '@/data/specVerification';
import { LANDING_PAGES } from '@/data/landingPages';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { SITE_URL } from './site';
import { getNoindexPaths, isExamIndexable, isGuideIndexable, isLandingIndexable } from './indexing';

describe('indexing rules', () => {
  it('indexes only exams verified against an official source', () => {
    for (const exam of getAllExams()) {
      const record = SPEC_VERIFICATION[exam.id];
      expect(isExamIndexable(exam), exam.id).toBe(record?.status === 'verified' && Boolean(record.sourceUrl));
    }
  });

  it('keeps unchecked exams out of the index and checked ones in', () => {
    const exams = getAllExams();
    const byId = (id: string) => exams.find((exam) => exam.id === id)!;
    for (const id of ['upsc', 'rrb-ntpc', 'iocl']) expect(isExamIndexable(byId(id)), id).toBe(false);
    for (const id of ['ssc-cgl', 'neet-ug', 'sbi-po']) expect(isExamIndexable(byId(id)), id).toBe(true);
  });

  it('indexes exam-specific guides only when they cite a source', () => {
    for (const guide of GUIDES.filter((g) => g.category === 'exam-specific')) {
      expect(isGuideIndexable(guide), guide.slug).toBe((guide.sources?.length ?? 0) > 0);
    }
    for (const guide of GUIDES.filter((g) => g.category !== 'exam-specific')) {
      expect(isGuideIndexable(guide), guide.slug).toBe(true);
    }
  });

  it('noindexes duplicate size variants', () => {
    for (const slug of ['resize-image-to-20kb', 'merge-pdf-under-200kb', 'jpg-to-pdf-under-100kb', 'compress-pdf-to-500kb']) {
      expect(isLandingIndexable(slug), slug).toBe(false);
    }
    expect(isLandingIndexable('resize-image-to-50kb')).toBe(false);
  });

  it('keeps only the general tools and real indexable landing pages in search', () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const slug of ['resize-image-to-50kb', 'resize-image-to-100kb', 'resize-image-to-200kb', 'signature-resize-10kb-to-20kb', 'compress-pdf-to-100kb', 'compress-pdf-to-200kb', 'compress-pdf-to-300kb']) {
      expect(isLandingIndexable(slug), slug).toBe(false);
      expect(urls, slug).not.toContain(`${SITE_URL}/tools/${slug}`);
    }
    expect(isLandingIndexable('resize-image-to-kb')).toBe(true);
    expect(urls).toContain(`${SITE_URL}/tools/resize-image-to-kb`);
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
    const sitemapPaths = new Set(sitemap().map((entry) => entry.url.replace(SITE_URL, '') || '/'));
    for (const path of getNoindexPaths()) {
      expect(sitemapPaths.has(path), path).toBe(false);
    }
    expect(sitemapPaths.has('/spec-updates')).toBe(true);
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
  });
});

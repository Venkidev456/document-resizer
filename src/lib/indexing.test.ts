import { describe, expect, it } from 'vitest';
import { getAllExams } from '@/data/exams';
import { GUIDES } from '@/data/guides';
import { SPEC_VERIFICATION } from '@/data/specVerification';
import sitemap from '@/app/sitemap';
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
    for (const slug of ['merge-pdf-under-200kb', 'jpg-to-pdf-under-100kb', 'compress-pdf-to-200kb']) {
      expect(isLandingIndexable(slug), slug).toBe(false);
    }
    expect(isLandingIndexable('resize-image-to-20kb')).toBe(true);
  });

  it('never lists a noindexed path in the sitemap', () => {
    const sitemapPaths = new Set(sitemap().map((entry) => entry.url.replace(SITE_URL, '') || '/'));
    for (const path of getNoindexPaths()) {
      expect(sitemapPaths.has(path), path).toBe(false);
    }
    expect(sitemapPaths.has('/spec-updates')).toBe(true);
  });
});

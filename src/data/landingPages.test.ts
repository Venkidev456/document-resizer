import { describe, expect, it } from 'vitest';
import { LANDING_PAGES } from './landingPages';
import { getExamById } from './exams';
import { countWords } from './examGuides';
import { COMPRESS_PDF_FAQ } from './compressPdfGuide';
import { isSpecVerified } from './specVerification';

describe('landing pages data', () => {
  it('has unique slugs, titles, descriptions and H1s', () => {
    for (const key of ['slug', 'title', 'description', 'h1'] as const) {
      const values = LANDING_PAGES.map((page) => page[key]);
      expect(new Set(values).size, key).toBe(values.length);
    }
  });

  it('keeps titles and descriptions within search-result lengths', () => {
    for (const page of LANDING_PAGES) {
      expect(page.title.length, page.slug).toBeLessThanOrEqual(65);
      expect(page.description.length, page.slug).toBeLessThanOrEqual(170);
    }
  });

  it('gives every page enough distinct help content', () => {
    for (const page of LANDING_PAGES) {
      expect(page.faq.length, page.slug).toBeGreaterThanOrEqual(6);
      expect(page.steps.length, page.slug).toBeGreaterThanOrEqual(4);
      expect(page.related.length, page.slug).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps every long-form guide at 250+ words', () => {
    const withGuide = LANDING_PAGES.filter((page) => page.guide);
    expect(withGuide.map((page) => page.slug)).toContain('passport-size-photo-maker');
    for (const page of withGuide) {
      expect(countWords(page.guide!), page.slug).toBeGreaterThanOrEqual(250);
    }
  });

  it('only references exams that exist', () => {
    for (const page of LANDING_PAGES) {
      for (const id of page.examIds ?? []) {
        expect(getExamById(id), `${page.slug}: ${id}`).toBeTruthy();
      }
    }
  });

  it('does not link a page to itself in related tools', () => {
    for (const page of LANDING_PAGES) {
      expect(page.related.some((link) => link.href === `/tools/${page.slug}`), page.slug).toBe(false);
    }
  });
});

describe('compress-PDF size pages', () => {
  const sizePages = ['compress-pdf-to-100kb', 'compress-pdf-to-200kb', 'compress-pdf-to-300kb'].map(
    (slug) => LANDING_PAGES.find((page) => page.slug === slug)!
  );
  const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  it('opens the tool at the page size and links fixes for files that will not compress enough', () => {
    for (const [index, kb] of [100, 200, 300].entries()) {
      const page = sizePages[index];
      expect(page.tool, page.slug).toEqual({ kind: 'pdf', initialTargetKB: kb });
      const fixLinks = page.fixes!.items.map((item) => item.href);
      expect(fixLinks, page.slug).toContain('/tools/split-pdf');
      expect(fixLinks, page.slug).toContain('/guides/scan-documents-with-phone');
      expect(page.updated, page.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('never repeats a question from the main compress-PDF page or the other size page', () => {
    const seen = new Set(COMPRESS_PDF_FAQ.map((item) => normalise(item.question)));
    for (const page of sizePages) {
      for (const item of page.faq) {
        const key = normalise(item.q);
        expect(seen.has(key), `${page.slug}: ${item.q}`).toBe(false);
        seen.add(key);
      }
    }
  });

  it('has its own intro, explanation and tips', () => {
    for (const [i, a] of sizePages.entries()) {
      for (const b of sizePages.slice(i + 1)) {
        const pair = `${a.slug} vs ${b.slug}`;
        expect(normalise(a.intro), pair).not.toBe(normalise(b.intro));
        expect(a.why.paragraphs.some((p) => b.why.paragraphs.includes(p)), pair).toBe(false);
        expect(a.tips.items.some((tip) => b.tips.items.includes(tip)), pair).toBe(false);
        expect(a.guide!.some((section) => b.guide!.some((other) => other.heading === section.heading)), pair).toBe(false);
      }
    }
  });
});

describe('resize-image-to-200kb page', () => {
  const page = LANDING_PAGES.find((p) => p.slug === 'resize-image-to-200kb')!;
  const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  it('opens the tool at 200KB and links fixes for images that stay too big', () => {
    expect(page.tool).toMatchObject({ kind: 'image', initialTarget: { targetKB: 200 } });
    expect(page.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(page.fixes!.items.length).toBeGreaterThanOrEqual(3);
  });

  it('only lists verified exams whose photo limit really tops out at 200KB', () => {
    expect(page.examIds!.length).toBeGreaterThan(0);
    for (const examId of page.examIds!) {
      expect(isSpecVerified(examId), examId).toBe(true);
      const photo = getExamById(examId)!.documents.find((doc) => doc.type === 'photo');
      expect(photo?.spec.maxKB, examId).toBe(200);
    }
  });

  it('never repeats a question, intro or tip from the other image size pages', () => {
    const others = LANDING_PAGES.filter((p) => /^resize-image-to-\d+kb$/.test(p.slug) && p.slug !== page.slug);
    const otherQuestions = new Set(others.flatMap((p) => p.faq.map((item) => normalise(item.q))));
    for (const item of page.faq) {
      expect(otherQuestions.has(normalise(item.q)), item.q).toBe(false);
    }
    for (const other of others) {
      expect(normalise(other.intro), other.slug).not.toBe(normalise(page.intro));
      expect(page.tips.items.some((tip) => other.tips.items.includes(tip)), other.slug).toBe(false);
    }
  });
});

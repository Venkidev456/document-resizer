import { describe, expect, it } from 'vitest';
import { LANDING_PAGES } from './landingPages';
import { COMPRESS_PDF_GUIDE } from './compressPdfGuide';

const countWords = (sections: { paragraphs: string[] }[]) =>
  sections.flatMap((section) => section.paragraphs).join(' ').split(/\s+/).filter(Boolean).length;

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
    expect(countWords(COMPRESS_PDF_GUIDE)).toBeGreaterThanOrEqual(250);
  });

  it('has no size-variant or exam pages; sizes are ?size= presets on the parent tool', () => {
    for (const page of LANDING_PAGES) {
      expect(page.slug, page.slug).not.toMatch(/-\d+kb$|-under-\d+kb|ssc|exam/);
    }
  });

  it('does not link a page to itself in related tools', () => {
    for (const page of LANDING_PAGES) {
      expect(page.related.some((link) => link.href === `/tools/${page.slug}`), page.slug).toBe(false);
    }
  });
});

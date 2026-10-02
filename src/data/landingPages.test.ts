import { describe, expect, it } from 'vitest';
import { LANDING_PAGES } from './landingPages';
import { getExamById } from './exams';
import { countWords } from './examGuides';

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

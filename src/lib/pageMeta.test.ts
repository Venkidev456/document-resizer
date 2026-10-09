import { describe, expect, it } from 'vitest';
import { PAGE_META } from '@/data/pageMeta';
import { LANDING_PAGES } from '@/data/landingPages';
import { GUIDES } from '@/data/guides';
import { EXAM_PAGE_CONTENT } from '@/data/examPageContent';
import { CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';
import { getSpecVerification } from '@/data/specVerification';
import { isExamCategoryIndexable, isGuideCategoryIndexable, isGuideIndexable, isLandingIndexable } from './indexing';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  examCategoryDescription,
  examCategoryTitle,
  guideCategoryDescription,
  guideCategoryTitle,
  withBrand,
} from './titles';

interface IndexedMeta {
  path: string;
  title: string;
  description: string;
  h1?: string;
}

const indexedMeta: IndexedMeta[] = [
  ...Object.entries(PAGE_META).map(([path, meta]) => ({ path, ...meta })),
  ...LANDING_PAGES.filter((page) => isLandingIndexable(page.slug)).map((page) => ({
    path: `/tools/${page.slug}`,
    title: page.title,
    description: page.description,
    h1: page.h1,
  })),
  ...GUIDES.filter(isGuideIndexable).map((guide) => ({
    path: `/guides/${guide.slug}`,
    title: withBrand(guide.title),
    description: guide.description,
    h1: guide.title,
  })),
  ...Object.entries(EXAM_PAGE_CONTENT).map(([examId, content]) => ({
    path: `/resize/${examId}`,
    title: content.title,
    description: content.description,
    h1: content.h1,
  })),
  ...CATEGORY_DESCRIPTIONS.filter((category) => isExamCategoryIndexable(category.id)).map((category) => ({
    path: `/exams/${category.slug}`,
    title: examCategoryTitle(category.name),
    description: examCategoryDescription(category),
  })),
  ...CATEGORY_DESCRIPTIONS.filter((category) => isGuideCategoryIndexable(category.id)).map((category) => ({
    path: `/guides/category/${category.slug}`,
    title: guideCategoryTitle(category.name),
    description: guideCategoryDescription(category.name),
  })),
];

const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/×/g, 'x')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

// The search phrase is the part of the title before the first separator.
const mainPhrase = (title: string) => title.split(/ — | \| |: /)[0];

describe('search titles and descriptions', () => {
  it('fit in a search result', () => {
    const problems = indexedMeta.flatMap((meta) => [
      ...(meta.title.length > MAX_TITLE_LENGTH ? [`${meta.path} title ${meta.title.length}: ${meta.title}`] : []),
      ...(meta.description.length > MAX_DESCRIPTION_LENGTH || meta.description.length < 70
        ? [`${meta.path} description ${meta.description.length}: ${meta.description}`]
        : []),
    ]);
    expect(problems.length, problems.join('\n')).toBe(0);
  });

  it('are unique across indexed pages', () => {
    const titles = indexedMeta.map((meta) => meta.title);
    const descriptions = indexedMeta.map((meta) => meta.description);
    const dupTitles = titles.filter((title, i) => titles.indexOf(title) !== i);
    const dupDescriptions = descriptions.filter((d, i) => descriptions.indexOf(d) !== i);
    expect(dupTitles.length, dupTitles.join('\n')).toBe(0);
    expect(dupDescriptions.length, dupDescriptions.join('\n')).toBe(0);
  });

  it('use one brand form and make no claims a tool cannot back up', () => {
    for (const meta of indexedMeta) {
      expect(meta.title, meta.path).not.toMatch(/KbSnap\.in|\bofficial\b/i);
      expect(`${meta.title} ${meta.description}`, meta.path).not.toMatch(/guarantee|100% accept/i);
      if (meta.title.includes('| ')) expect(meta.title, meta.path).toMatch(/ \| KbSnap$/);
    }
  });

  it('add the brand only when it fits', () => {
    expect(withBrand('Short title')).toBe('Short title | KbSnap');
    const long = 'A'.repeat(MAX_TITLE_LENGTH - 3);
    expect(withBrand(long)).toBe(long);
  });

  it('share their search phrase with the page heading', () => {
    const problems = indexedMeta
      .filter((meta) => meta.h1)
      .filter((meta) => {
        const h1Words = new Set(words(meta.h1!));
        const phrase = words(mainPhrase(meta.title)).filter((w) => w !== 'kbsnap');
        return phrase.filter((w) => h1Words.has(w)).length / phrase.length < 0.6;
      })
      .map((meta) => `${meta.path}: "${meta.title}" vs "${meta.h1}"`);
    expect(problems.length, problems.join('\n')).toBe(0);
  });

  it('state the month each exam was checked, matching spec-verification.json', () => {
    const problems = Object.entries(EXAM_PAGE_CONTENT).flatMap(([examId, content]) => {
      const { checkedOn } = getSpecVerification(examId);
      const month = checkedOn
        ? new Date(`${checkedOn}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
        : 'no checkedOn';
      return content.description.endsWith(`Checked ${month}.`) ? [] : [`${examId}: expected "Checked ${month}."`];
    });
    expect(problems.length, problems.join('\n')).toBe(0);
  });
});

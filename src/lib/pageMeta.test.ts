import { describe, expect, it } from 'vitest';
import { PAGE_META } from '@/data/pageMeta';
import { LANDING_PAGES } from '@/data/landingPages';
import { GUIDES } from '@/data/guides';
import { isGuideIndexable, isLandingIndexable } from './indexing';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH, withBrand } from './titles';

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
});

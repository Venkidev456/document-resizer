import { describe, expect, it } from 'vitest';
import { GUIDES } from '@/data/guides';
import { isGuideIndexable } from './indexing';
import { LEGAL_PAGES_UPDATED, SITE_URL } from './site';
import { formatLongDate, getBreadcrumbSchema, getGuidesHubSchemas, getWebPageSchema } from './structuredData';

describe('structured data helpers', () => {
  it('builds breadcrumbs that start at the www homepage', () => {
    const schema = getBreadcrumbSchema([{ name: 'Privacy Policy', path: '/privacy' }]);
    expect(schema.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Privacy Policy', item: `${SITE_URL}/privacy` },
    ]);
  });

  it('builds a WebPage with the canonical www URL and an optional dateModified', () => {
    const page = getWebPageSchema({ name: 'Terms', description: 'd', path: '/terms', dateModified: LEGAL_PAGES_UPDATED });
    expect(page).toMatchObject({ '@type': 'WebPage', url: `${SITE_URL}/terms`, dateModified: LEGAL_PAGES_UPDATED });
    expect(getWebPageSchema({ name: 'x', description: 'd', path: '/x' })).not.toHaveProperty('dateModified');
  });

  it('formats the legal pages date for display', () => {
    expect(LEGAL_PAGES_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(formatLongDate('2026-09-29')).toBe('29 September 2026');
  });

  it('lists only indexable guides on the /guides hub', () => {
    const [collection, breadcrumb] = getGuidesHubSchemas(GUIDES, 'desc');
    const urls = collection.mainEntity.itemListElement.map((item: { url: string }) => item.url);
    expect(urls).toEqual(GUIDES.filter(isGuideIndexable).map((guide) => `${SITE_URL}/guides/${guide.slug}`));
    expect(collection.mainEntity.numberOfItems).toBe(urls.length);
    expect(urls.length).toBeGreaterThan(0);
    expect(breadcrumb['@type']).toBe('BreadcrumbList');
  });
});

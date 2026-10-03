import type { Guide } from '@/data/guides';
import { isGuideIndexable } from './indexing';
import { SITE_URL } from './site';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

const absolute = (path: string) => (path === '/' ? SITE_URL : `${SITE_URL}${path}`);

/** BreadcrumbList starting at the homepage; `items` are the crumbs after Home. */
export function getBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

export interface WebPageSchemaInput {
  type?: 'WebPage' | 'CollectionPage';
  name: string;
  description: string;
  path: string;
  dateModified?: string;
}

export function getWebPageSchema({ type = 'WebPage', name, description, path, dateModified }: WebPageSchemaInput) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name,
    description,
    url: absolute(path),
    inLanguage: 'en-IN',
    isPartOf: { '@type': 'WebSite', name: 'KbSnap', url: SITE_URL },
    publisher: { '@type': 'Organization', name: 'KbSnap', url: SITE_URL },
    ...(dateModified ? { dateModified } : {}),
  };
}

/** ItemList of links, for a hub page's mainEntity. */
export function getItemListSchema(items: { name: string; path: string }[]) {
  return {
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absolute(item.path),
    })),
  };
}

/** Formats a YYYY-MM-DD date as "29 September 2026". */
export function formatLongDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** /guides hub: CollectionPage listing the indexable guides in card order, plus breadcrumbs. */
export function getGuidesHubSchemas(guidesInCardOrder: Guide[], description: string) {
  const listed = guidesInCardOrder.filter(isGuideIndexable);
  return [
    {
      ...getWebPageSchema({ type: 'CollectionPage', name: 'Guides & Tutorials', description, path: '/guides' }),
      mainEntity: getItemListSchema(listed.map((guide) => ({ name: guide.title, path: `/guides/${guide.slug}` }))),
    },
    getBreadcrumbSchema([{ name: 'Guides', path: '/guides' }]),
  ] as const;
}

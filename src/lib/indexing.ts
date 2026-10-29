import { GUIDES, type Guide } from '@/data/guides';

// Guides that state specific form rules must cite an official source to be indexed.
export function isGuideIndexable(guide: Guide): boolean {
  return guide.category !== 'exam-specific' || (guide.sources?.length ?? 0) > 0;
}

// Tool landing pages remain indexable unless there is a separate, explicit noindex reason.
export function isLandingIndexable(_slug: string): boolean {
  return true;
}

// Static tool routes whose facts are not verified against an official source yet.
export const NOINDEX_STATIC_TOOL_PATHS = ['/tools/pan-card-photo-resize'];

// Every noindexed path. None of them is in the sitemap, so getAdEligiblePaths (src/lib/ads.ts) never loads ads on them.
export function getNoindexPaths(): string[] {
  return [
    ...NOINDEX_STATIC_TOOL_PATHS,
    ...GUIDES.filter((guide) => !isGuideIndexable(guide)).map((guide) => `/guides/${guide.slug}`),
  ];
}

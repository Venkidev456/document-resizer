import sitemap from '@/app/sitemap';

// Indexed pages that are forms or legal notices rather than publisher content; no ads there.
export const AD_FREE_PATHS = ['/contact', '/privacy', '/terms'];

/**
 * Paths that may load AdSense: every page in the sitemap (indexable content) except AD_FREE_PATHS.
 * An allowlist, so 404/error screens, noindexed pages and any unknown URL never carry ads.
 */
export function getAdEligiblePaths(): string[] {
  const paths = sitemap().map((entry) => new URL(entry.url).pathname);
  return [...new Set(paths)].filter((path) => !AD_FREE_PATHS.includes(path));
}

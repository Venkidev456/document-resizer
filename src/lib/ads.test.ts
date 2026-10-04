import { describe, expect, it } from 'vitest';
import { AD_FREE_PATHS, getAdEligiblePaths } from './ads';
import { getNoindexPaths } from './indexing';

describe('getAdEligiblePaths', () => {
  const paths = getAdEligiblePaths();

  it('allows ads on indexable content pages', () => {
    for (const path of ['/', '/tools', '/tools/compress-pdf', '/tools/resize-image-to-50kb', '/guides', '/faq', '/about']) {
      expect(paths, path).toContain(path);
    }
  });

  it('never allows ads on noindexed pages, forms, legal notices or unknown URLs', () => {
    for (const path of [...getNoindexPaths(), ...AD_FREE_PATHS, '/does-not-exist', '/tools/unknown-tool', '/api/contact']) {
      expect(paths, path).not.toContain(path);
    }
  });

  it('lists bare pathnames without a trailing slash', () => {
    for (const path of paths) {
      expect(path).toMatch(/^\/(?:[^?#]*[^/?#])?$/);
    }
  });
});

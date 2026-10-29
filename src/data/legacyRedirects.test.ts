import { describe, expect, it } from 'vitest';
import { SIZE_VARIANT_REDIRECTS, getLegacyRedirectMap, getLegacyRedirects } from './legacyRedirects.js';
import { LEGACY_PRESET_SLUGS } from './legacyPresetSlugs.js';
import { LANDING_PAGES } from './landingPages';

const pathOf = (url: string) => url.split('?')[0];

describe('legacy redirects', () => {
  const map = getLegacyRedirectMap();

  it('covers every legacy /resizer/<slug> preset URL', () => {
    for (const slug of LEGACY_PRESET_SLUGS) {
      expect(map[`/resizer/${slug}`], slug).toBeTruthy();
    }
  });

  it('never points legacy redirects at removed exam pages', () => {
    for (const destination of Object.values(map)) {
      expect(destination, destination).not.toMatch(/^\/(resize|exams)\/|^\/spec-updates|^\/guides\/category/);
    }
  });

  it('never redirects to another legacy URL (no chains)', () => {
    for (const destination of Object.values(map)) {
      expect(map[pathOf(destination)], destination).toBeUndefined();
    }
  });

  it('sends all 20 size-variant pages to their parent tool with a size preset', () => {
    expect(Object.keys(SIZE_VARIANT_REDIRECTS)).toHaveLength(20);
    for (const [source, destination] of Object.entries(SIZE_VARIANT_REDIRECTS)) {
      expect(map[source]).toBe(destination);
      expect(destination, source).toMatch(/^\/tools\/[a-z-]+\?(size=\d+|min=10&max=20)$/);
    }
    expect(map['/tools/signature-resize-10kb-to-20kb']).toBe('/tools/signature-resize?min=10&max=20');
    expect(map['/tools/compress-pdf-to-100kb']).toBe('/tools/compress-pdf?size=100');
  });

  it('no redirected path is still a landing page', () => {
    const redirected = new Set(Object.keys(map));
    for (const page of LANDING_PAGES) {
      expect(redirected.has(`/tools/${page.slug}`), page.slug).toBe(false);
    }
  });

  it('produces permanent Next.js redirect rules', () => {
    const rules = getLegacyRedirects();
    expect(rules.length).toBeGreaterThan(LEGACY_PRESET_SLUGS.length);
    expect(rules.every((rule) => rule.permanent === true)).toBe(true);
  });
});

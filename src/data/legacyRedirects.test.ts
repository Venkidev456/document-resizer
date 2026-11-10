import { describe, expect, it } from 'vitest';
import { SIZE_VARIANT_REDIRECTS, getLegacyRedirectMap, getLegacyRedirects } from './legacyRedirects.js';
import { LEGACY_PRESET_SLUGS } from './legacyPresetSlugs.js';
import { LANDING_PAGES } from './landingPages';
import { GUIDES } from './guides';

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

  it('sends legacy signature presets to the signature resizer and photo presets to the image resizer', () => {
    for (const slug of LEGACY_PRESET_SLUGS) {
      const expected = slug.endsWith('-signature') ? '/tools/signature-resize' : '/tools/resize-image-to-kb';
      expect(map[`/resizer/${slug}`], slug).toBe(expected);
    }
  });

  it('lists the /resizer catch-all after every specific preset (Next.js matches in order)', () => {
    const sources = getLegacyRedirects().map((rule) => rule.source);
    const catchAll = sources.indexOf('/resizer/:slug');
    expect(catchAll).toBeGreaterThan(-1);
    for (const slug of LEGACY_PRESET_SLUGS) {
      expect(sources.indexOf(`/resizer/${slug}`), slug).toBeLessThan(catchAll);
    }
  });

  it('sends removed guides to a live guide or tool', () => {
    const guideSlugs = new Set(GUIDES.map((guide) => guide.slug));
    for (const [source, destination] of Object.entries(map)) {
      if (!source.startsWith('/guides/') || source.includes(':')) continue;
      const path = pathOf(destination);
      if (path.startsWith('/guides/')) expect(guideSlugs.has(path.slice('/guides/'.length)), `${source} → ${path}`).toBe(true);
    }
    expect(map['/guides/ssc-signature-guidelines']).toBe('/guides/signature-size-for-online-forms');
    expect(map['/guides/bank-exam-document-upload']).toBe('/guides/handwritten-declaration-thumb-impression');
    expect(map['/guides/passport-vs-exam-photo']).toBe('/guides/printed-passport-photo-vs-upload-photo');
    expect(map['/guides/name-and-date-on-exam-photo']).toBe('/guides/add-name-and-date-on-photo');
  });

  it('sends the removed PAN card page to the general resizer', () => {
    expect(map['/tools/pan-card-photo-resize']).toBe('/tools/resize-image-to-kb');
  });

  it('produces permanent Next.js redirect rules', () => {
    const rules = getLegacyRedirects();
    expect(rules.length).toBeGreaterThan(LEGACY_PRESET_SLUGS.length);
    expect(rules.every((rule) => rule.permanent === true)).toBe(true);
  });
});

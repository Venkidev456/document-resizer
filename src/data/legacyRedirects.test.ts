import { describe, expect, it } from 'vitest';
import { getLegacyRedirectMap, getLegacyRedirects } from './legacyRedirects.js';
import { LEGACY_PRESET_SLUGS } from './legacyPresetSlugs.js';
import { getExamById } from './exams';

describe('legacy redirects', () => {
  const map = getLegacyRedirectMap();

  it('covers every legacy /resizer/<slug> preset URL', () => {
    for (const slug of LEGACY_PRESET_SLUGS) {
      expect(map[`/resizer/${slug}`], slug).toBeTruthy();
    }
  });

  it('points exam redirects at exam pages that exist', () => {
    for (const destination of Object.values(map)) {
      const match = destination.match(/^\/resize\/(.+)$/);
      if (match) expect(getExamById(match[1]), destination).toBeTruthy();
    }
  });

  it('never redirects to another legacy URL (no chains)', () => {
    for (const destination of Object.values(map)) {
      expect(map[destination]).toBeUndefined();
    }
  });

  it('produces permanent Next.js redirect rules', () => {
    const rules = getLegacyRedirects();
    expect(rules.length).toBeGreaterThan(LEGACY_PRESET_SLUGS.length);
    expect(rules.every((rule) => rule.permanent === true)).toBe(true);
  });
});

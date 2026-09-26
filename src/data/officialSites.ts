import officialSites from './official-sites.json';

// Official websites of the bodies that conduct each exam, so candidates can check the current
// notification. Only list domains that are the body's own site; leave an exam out if unsure.
// Data lives in official-sites.json so scripts/export-spec-review.mjs can read it too.
// GATE is organised by a different IIT each year — update its URL every cycle.

export const OFFICIAL_SITES: Record<string, string> = officialSites;

export function getOfficialSite(examId: string): string | undefined {
  return OFFICIAL_SITES[examId];
}

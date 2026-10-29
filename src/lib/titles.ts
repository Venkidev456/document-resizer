export const BRAND = 'KbSnap';

// Google shows roughly 60 characters of a title; longer ones get cut or rewritten.
export const MAX_TITLE_LENGTH = 60;
export const MAX_DESCRIPTION_LENGTH = 160;

/** Appends " | KbSnap" only when the title still fits, so the search words are never cut off. */
export function withBrand(title: string): string {
  const branded = `${title} | ${BRAND}`;
  return branded.length <= MAX_TITLE_LENGTH ? branded : title;
}

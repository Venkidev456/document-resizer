export const BRAND = 'KbSnap';

// Google shows roughly 60 characters of a title; longer ones get cut or rewritten.
export const MAX_TITLE_LENGTH = 60;
export const MAX_DESCRIPTION_LENGTH = 160;

/** Appends " | KbSnap" only when the title still fits, so the search words are never cut off. */
export function withBrand(title: string): string {
  const branded = `${title} | ${BRAND}`;
  return branded.length <= MAX_TITLE_LENGTH ? branded : title;
}

export function examCategoryTitle(categoryName: string): string {
  return withBrand(`${categoryName}: Photo & Signature Sizes`);
}

export function guideCategoryTitle(categoryName: string): string {
  return withBrand(`${categoryName}: Upload Guides`);
}

export function examCategoryDescription(category: { id: string; description: string }): string {
  return category.id === 'Other'
    ? 'Resize photos and signatures for IOCL, police clearance, and other government applications to the required pixels and KB size.'
    : category.description;
}

export function guideCategoryDescription(categoryName: string): string {
  return `Upload guides for ${categoryName}: photo and signature rules, scanning and compression tips, and the mistakes that get applications rejected.`;
}

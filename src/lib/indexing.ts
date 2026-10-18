import { getAllExams, getExamsByCategory, type Exam } from '@/data/exams';
import { GUIDES, getGuidesForExams, type Guide } from '@/data/guides';
import { isSpecVerified } from '@/data/specVerification';
import { CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';
import { LANDING_PAGES } from '@/data/landingPages';

// Only exams whose preset a person has checked against the official notification are indexed.
// Every other exam page stays usable but is noindexed (and ad-free) until it is verified.
export function isExamIndexable(exam: Exam): boolean {
  return isSpecVerified(exam.id);
}

// Exam-specific guides state exam rules, so they must cite an official source to be indexed.
export function isGuideIndexable(guide: Guide): boolean {
  return guide.category !== 'exam-specific' || (guide.sources?.length ?? 0) > 0;
}

// A guide category page with only one or two cards is a thin listing page.
export const MIN_GUIDES_FOR_CATEGORY_INDEX = 3;

// An exam category hub that mostly links to noindexed exam pages is a thin listing page.
export const MIN_EXAMS_FOR_CATEGORY_INDEX = 2;

export function isExamCategoryIndexable(categoryId: string): boolean {
  return getExamsByCategory(categoryId).filter(isExamIndexable).length >= MIN_EXAMS_FOR_CATEGORY_INDEX;
}

// Size variants that repeat a main tool read as keyword-targeted doorway pages; the main tool page
// is indexed instead. All of these still work but are noindexed.
const NOINDEX_LANDING_SLUGS = new Set([
  'resize-image-to-10kb',
  'resize-image-to-20kb',
  'resize-image-to-30kb',
  'resize-image-to-50kb',
  'resize-image-to-100kb',
  'resize-image-to-200kb',
  'signature-resize-10kb-to-20kb',
  'compress-pdf-to-100kb',
  'compress-pdf-to-200kb',
  'compress-pdf-to-300kb',
  'compress-pdf-to-50kb',
  'compress-pdf-to-500kb',
  'jpg-to-pdf-under-50kb',
  'jpg-to-pdf-under-100kb',
  'jpg-to-pdf-under-200kb',
  'jpg-to-pdf-under-300kb',
  'pdf-to-jpg-under-100kb',
  'pdf-to-jpg-under-200kb',
  'heic-to-jpg-under-50kb',
  'merge-pdf-under-200kb',
]);

export function isLandingIndexable(slug: string): boolean {
  return !NOINDEX_LANDING_SLUGS.has(slug);
}

// Static tool routes whose facts are not verified against an official source yet.
export const NOINDEX_STATIC_TOOL_PATHS = ['/tools/pan-card-photo-resize'];

const NOINDEX_GUIDE_CATEGORY_IDS = new Set(['Central', 'Banking']);

export function isGuideCategoryIndexable(categoryId: string): boolean {
  if (NOINDEX_GUIDE_CATEGORY_IDS.has(categoryId)) return false;
  const examIds = getExamsByCategory(categoryId).map((exam) => exam.id);
  return getGuidesForExams(examIds).filter(isGuideIndexable).length >= MIN_GUIDES_FOR_CATEGORY_INDEX;
}

export function isCategoryHubIndexable(categoryId: string): boolean {
  return getExamsByCategory(categoryId).filter(isExamIndexable).length >= MIN_EXAMS_FOR_CATEGORY_INDEX;
}

// Every noindexed path. None of them is in the sitemap, so getAdEligiblePaths (src/lib/ads.ts) never loads ads on them.
export function getNoindexPaths(): string[] {
  return [
    ...LANDING_PAGES.filter((page) => !isLandingIndexable(page.slug)).map((page) => `/tools/${page.slug}`),
    ...NOINDEX_STATIC_TOOL_PATHS,
    ...GUIDES.filter((guide) => !isGuideIndexable(guide)).map((guide) => `/guides/${guide.slug}`),
    ...CATEGORY_DESCRIPTIONS.filter((category) => !isExamCategoryIndexable(category.id)).map(
      (category) => `/exams/${category.slug}`
    ),
    ...CATEGORY_DESCRIPTIONS.filter((category) => !isGuideCategoryIndexable(category.id)).map(
      (category) => `/guides/category/${category.slug}`
    ),
  ];
}

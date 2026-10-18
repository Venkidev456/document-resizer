import { getAllExams, getExamsByCategory, type Exam } from '@/data/exams';
import { GUIDES, getGuidesForExams, type Guide } from '@/data/guides';
import { isSpecVerified } from '@/data/specVerification';
import { CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';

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

// Tool landing pages remain indexable unless there is a separate, explicit noindex reason.
export function isLandingIndexable(_slug: string): boolean {
  return true;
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

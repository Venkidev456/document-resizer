import { getAllExams, getExamsByCategory, type Exam } from '@/data/exams';
import { GUIDES, getGuidesForExams } from '@/data/guides';
import { SPEC_VERIFICATION } from '@/data/specVerification';
import { CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';
import { LANDING_PAGES } from '@/data/landingPages';

// Exam pages we ask search engines to index. The long tail of exams whose pages differ only by a
// few numbers stays fully usable, but is noindexed so the site isn't dominated by near-identical
// programmatic pages (Google's "thin / scaled content" signal). Add an exam here once its page
// has genuinely exam-specific content: notes, a verification record, or a dedicated guide.
const HIGH_DEMAND_EXAMS = new Set([
  'upsc', 'ssc-cgl', 'ssc-chsl', 'ssc-gd', 'ssc-mts', 'ssc-steno', 'ssc-selection-post',
  'neet-ug', 'neet-pg', 'jee-main', 'india-post-gds', 'rrb-alp', 'rrb-ntpc', 'rrb-group-d',
  'ibps', 'sbi-clerk', 'sbi-po', 'rbi-grade-b', 'rbi-assistant',
  'ctet', 'ugc-net', 'gate', 'agniveer-army', 'upsc-nda', 'upsc-capf', 'afcat',
]);

const GUIDE_EXAMS = new Set(GUIDES.flatMap((guide) => guide.relatedExams));

// A guide category page with only one or two cards is a thin listing page.
export const MIN_GUIDES_FOR_CATEGORY_INDEX = 3;

export function isExamIndexable(exam: Exam): boolean {
  return (
    HIGH_DEMAND_EXAMS.has(exam.id) ||
    GUIDE_EXAMS.has(exam.id) ||
    Boolean(exam.notes) ||
    exam.id in SPEC_VERIFICATION
  );
}

// Size variants of the same tool ("…to 10KB", "…to 30KB") read as keyword-targeted doorway pages.
// One or two representative sizes per tool stay indexed; the rest still work but are noindexed.
const NOINDEX_LANDING_SLUGS = new Set([
  'resize-image-to-10kb',
  'resize-image-to-30kb',
  'resize-image-to-200kb',
  'compress-pdf-to-50kb',
  'compress-pdf-to-300kb',
  'compress-pdf-to-500kb',
  'jpg-to-pdf-under-50kb',
  'jpg-to-pdf-under-200kb',
  'jpg-to-pdf-under-300kb',
  'pdf-to-jpg-under-200kb',
  'heic-to-jpg-under-50kb',
]);

export function isLandingIndexable(slug: string): boolean {
  return !NOINDEX_LANDING_SLUGS.has(slug);
}

export function isGuideCategoryIndexable(categoryId: string): boolean {
  const examIds = getExamsByCategory(categoryId).map((exam) => exam.id);
  return getGuidesForExams(examIds).length >= MIN_GUIDES_FOR_CATEGORY_INDEX;
}

// Every noindexed path; ads are not loaded on these screens.
export function getNoindexPaths(): string[] {
  return [
    ...getAllExams().filter((exam) => !isExamIndexable(exam)).map((exam) => `/resize/${exam.id}`),
    ...LANDING_PAGES.filter((page) => !isLandingIndexable(page.slug)).map((page) => `/tools/${page.slug}`),
    ...CATEGORY_DESCRIPTIONS.filter((category) => !isGuideCategoryIndexable(category.id)).map(
      (category) => `/guides/category/${category.slug}`
    ),
  ];
}

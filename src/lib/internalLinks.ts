import type { Exam } from '@/data/exams';
import type { Guide } from '@/data/guides';
import { getLandingPage } from '@/data/landingPages';
import { NOINDEX_STATIC_TOOL_PATHS, isLandingIndexable } from './indexing';

export interface ToolLink {
  href: string;
  label: string;
}

// Hand-built tool routes under src/app/tools (everything else is a landing page from landingPages.ts).
const STATIC_TOOL_LABELS: Record<string, string> = {
  '/tools/compress-pdf': 'Compress PDF',
  '/tools/image-compressor': 'Image compressor',
  '/tools/photo-size-checker': 'Check your photo before you upload',
  '/tools/jpg-to-pdf': 'JPG to PDF',
  '/tools/merge-pdf': 'Merge PDF',
  '/tools/pdf-to-jpg': 'PDF to JPG',
  '/tools/resize-image-to-kb': 'Resize image to any KB',
  '/tools/signature-resize': 'Signature resizer',
  '/tools/split-pdf': 'Split PDF',
  '/tools/organize-pdf': 'Organize PDF',
  '/tools/rotate-pdf': 'Rotate PDF',
  '/tools/add-page-numbers': 'Add Page Numbers',
};

const landingSlug = (href: string) => href.replace(/^\/tools\//, '');

/** True when `href` is an existing /tools page that search engines may index. */
export function isIndexableToolPath(href: string): boolean {
  if (href in STATIC_TOOL_LABELS) return !NOINDEX_STATIC_TOOL_PATHS.includes(href);
  const slug = landingSlug(href);
  return href.startsWith('/tools/') && !!getLandingPage(slug) && isLandingIndexable(slug);
}

/** Link to an indexable tool page, labelled from the page data; undefined if the page is missing or noindexed. */
export function getToolLink(href: string, label?: string): ToolLink | undefined {
  if (!isIndexableToolPath(href)) return undefined;
  return { href, label: label ?? STATIC_TOOL_LABELS[href] ?? getLandingPage(landingSlug(href))!.breadcrumb };
}

const IMAGE_SIZE_PAGES_KB = [10, 20, 30, 50, 100, 200];

/** Largest indexed "resize image to N KB" page whose N falls inside the [minKB, maxKB] range. */
export function getImageSizePageForRange(minKB: number, maxKB: number): ToolLink | undefined {
  const kb = [...IMAGE_SIZE_PAGES_KB]
    .reverse()
    .find((size) => size >= minKB && size <= maxKB && isIndexableToolPath(`/tools/resize-image-to-${size}kb`));
  return kb ? getToolLink(`/tools/resize-image-to-${kb}kb`, `Resize photo to ${kb}KB`) : undefined;
}

/** "Related tools" on /resize/[examId], chosen from the exam's own limits. Only indexable pages are returned. */
export function getExamRelatedTools(exam: Exam): ToolLink[] {
  const photo = exam.documents.find((doc) => doc.type === 'photo')?.spec;
  const signature = exam.documents.find((doc) => doc.type === 'signature')?.spec;

  const links: (ToolLink | undefined)[] = [
    photo ? getImageSizePageForRange(photo.minKB, photo.maxKB) ?? getToolLink('/tools/resize-image-to-kb') : undefined,
    signature
      ? signature.minKB <= 10 && signature.maxKB >= 20
        ? getToolLink('/tools/signature-resize-10kb-to-20kb', 'Signature resize 10KB–20KB')
        : getToolLink('/tools/signature-resize')
      : undefined,
    getToolLink('/tools/photo-size-checker', 'Check your file before you upload'),
    getToolLink('/tools/compress-pdf-to-100kb', 'Compress certificate PDF to 100KB'),
    getToolLink('/tools/jpg-to-pdf', 'Convert marksheet JPG to PDF'),
    photo && signature ? getToolLink('/tools/photo-signature-joiner', 'Join photo and signature in one image') : undefined,
    getToolLink('/tools/add-name-date-on-photo', 'Add name and date on photo'),
  ];
  return links.filter((link): link is ToolLink => !!link);
}

/** "Tools for this guide" on /guides/[slug]; noindexed or missing tools are dropped. */
export function getGuideRelatedTools(guide: Guide): ToolLink[] {
  return (guide.relatedTools ?? []).map((href) => getToolLink(href)).filter((link): link is ToolLink => !!link);
}

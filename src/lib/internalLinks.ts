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
  '/tools/tiff-to-jpg': 'TIFF to JPG',
  '/tools/gif-compressor': 'GIF compressor',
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

/** "Tools for this guide" on /guides/[slug]; noindexed or missing tools are dropped. */
export function getGuideRelatedTools(guide: Guide): ToolLink[] {
  return (guide.relatedTools ?? []).map((href) => getToolLink(href)).filter((link): link is ToolLink => !!link);
}

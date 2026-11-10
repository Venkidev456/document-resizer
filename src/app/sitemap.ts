import { GUIDES } from '@/data/guides';
import { LANDING_PAGES } from '@/data/landingPages';
import type { MetadataRoute } from 'next';
import {
  ABOUT_PAGE_UPDATED,
  COMPRESS_PDF_UPDATED,
  IMAGE_FORMAT_TOOLS_UPDATED,
  CONTENT_UPDATED,
  HUB_PAGES_UPDATED,
  LEGAL_PAGES_UPDATED,
  SITE_URL,
  SIGNATURE_GUIDES_UPDATED,
  SIZE_PRESET_PAGES_UPDATED,
  TOOL_PAGES_UPDATED,
} from '@/lib/site';
import { isGuideIndexable, isLandingIndexable } from '@/lib/indexing';

export const dynamic = 'force-static';

// Real dates each page's content last changed, not the build time — avoids a fake freshness signal.
const STATIC_PAGES: [path: string, updated: string][] = [
  ['', HUB_PAGES_UPDATED],
  ['/tools', HUB_PAGES_UPDATED],
  ['/tools/resize-image-to-kb', SIZE_PRESET_PAGES_UPDATED],
  ['/tools/signature-resize', SIGNATURE_GUIDES_UPDATED],
  ['/tools/jpg-to-pdf', SIZE_PRESET_PAGES_UPDATED],
  ['/tools/compress-pdf', COMPRESS_PDF_UPDATED],
  ['/tools/image-compressor', SIZE_PRESET_PAGES_UPDATED],
  ['/tools/photo-size-checker', SIZE_PRESET_PAGES_UPDATED],
  ['/tools/merge-pdf', SIZE_PRESET_PAGES_UPDATED],
  ['/tools/pdf-to-jpg', SIZE_PRESET_PAGES_UPDATED],
  ['/tools/split-pdf', TOOL_PAGES_UPDATED],
  ['/tools/organize-pdf', TOOL_PAGES_UPDATED],
  ['/tools/rotate-pdf', TOOL_PAGES_UPDATED],
  ['/tools/add-page-numbers', TOOL_PAGES_UPDATED],
  ['/tools/tiff-to-jpg', IMAGE_FORMAT_TOOLS_UPDATED],
  ['/tools/gif-compressor', IMAGE_FORMAT_TOOLS_UPDATED],
  ['/guides', HUB_PAGES_UPDATED],
  ['/faq', HUB_PAGES_UPDATED],
  ['/contact', CONTENT_UPDATED],
  ['/about', ABOUT_PAGE_UPDATED],
  ['/privacy', LEGAL_PAGES_UPDATED],
  ['/terms', LEGAL_PAGES_UPDATED],
];

const toDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = STATIC_PAGES.map(([path, updated]) => ({ url: `${SITE_URL}${path}`, lastModified: toDate(updated) }));

  const landingRoutes = LANDING_PAGES.filter((page) => isLandingIndexable(page.slug)).map((page) => ({
    url: `${SITE_URL}/tools/${page.slug}`,
    lastModified: toDate(page.updated ?? CONTENT_UPDATED),
  }));

  const guideRoutes = GUIDES.filter(isGuideIndexable).map((guide) => ({
    url: `${SITE_URL}/guides/${guide.slug}`,
    lastModified: toDate(guide.updated ?? CONTENT_UPDATED),
  }));

  return [...staticRoutes, ...landingRoutes, ...guideRoutes];
}

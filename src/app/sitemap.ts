import { getAllExams } from '@/data/exams';
import { GUIDES } from '@/data/guides';
import { CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';
import { LANDING_PAGES } from '@/data/landingPages';
import type { MetadataRoute } from 'next';
import { COMPRESS_PDF_UPDATED, CONTENT_UPDATED, LEGAL_PAGES_UPDATED, SITE_URL, TOOL_PAGES_UPDATED } from '@/lib/site';
import {
  isExamCategoryIndexable,
  isExamIndexable,
  isGuideCategoryIndexable,
  isGuideIndexable,
  isLandingIndexable,
} from '@/lib/indexing';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const exams = getAllExams();
  const guides = GUIDES.filter(isGuideIndexable);
  const guideCategories = CATEGORY_DESCRIPTIONS.filter((category) => isGuideCategoryIndexable(category.id));
  const baseUrl = SITE_URL;
  // Real date content was last reviewed, not the build time — avoids a fake freshness signal.
  const lastModified = new Date(`${CONTENT_UPDATED}T00:00:00Z`);
  const toolPagesModified = new Date(`${TOOL_PAGES_UPDATED}T00:00:00Z`);

  // Individual exam routes (noindexed long-tail exams are left out)
  const examRoutes = exams.filter(isExamIndexable).map((exam) => ({
    url: `${baseUrl}/resize/${exam.id}`,
    lastModified: toolPagesModified,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // Category routes
  const categoryRoutes = CATEGORY_DESCRIPTIONS.filter((category) => isExamCategoryIndexable(category.id)).map((category) => ({
    url: `${baseUrl}/exams/${category.slug}`,
    lastModified,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // Guide routes
  const guideRoutes = guides.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}`,
    lastModified: new Date(`${guide.updated ?? CONTENT_UPDATED}T00:00:00Z`),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  // Guide category routes
  const guideCategoryRoutes = guideCategories.map((category) => ({
    url: `${baseUrl}/guides/category/${category.slug}`,
    lastModified,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  // Static pages
  const landingRoutes = LANDING_PAGES.filter((page) => isLandingIndexable(page.slug)).map((page) => ({
    url: `${baseUrl}/tools/${page.slug}`,
    lastModified: page.updated ? new Date(`${page.updated}T00:00:00Z`) : lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }));

  const staticRoutes = [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: 'daily' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tools`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/resize-image-to-kb`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/signature-resize`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/jpg-to-pdf`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/compress-pdf`,
      lastModified: new Date(`${COMPRESS_PDF_UPDATED}T00:00:00Z`),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/image-compressor`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/photo-size-checker`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/merge-pdf`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/pdf-to-jpg`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/split-pdf`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/organize-pdf`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/rotate-pdf`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/add-page-numbers`,
      lastModified: toolPagesModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/guides`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/about`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/spec-updates`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(`${LEGAL_PAGES_UPDATED}T00:00:00Z`),
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(`${LEGAL_PAGES_UPDATED}T00:00:00Z`),
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
  ];

  return [...staticRoutes, ...landingRoutes, ...categoryRoutes, ...guideCategoryRoutes, ...guideRoutes, ...examRoutes];
}

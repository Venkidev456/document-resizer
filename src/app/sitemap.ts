import { getAllExams } from '@/data/exams';
import { getGuideStaticParams, getGuidesForExams } from '@/data/guides';
import { CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';
import { LANDING_PAGES } from '@/data/landingPages';
import type { MetadataRoute } from 'next';
import { CONTENT_UPDATED, SITE_URL } from '@/lib/site';
import { MIN_GUIDES_FOR_CATEGORY_INDEX, isExamIndexable, isLandingIndexable } from '@/lib/indexing';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const exams = getAllExams();
  const guides = getGuideStaticParams();
  const guideCategories = CATEGORY_DESCRIPTIONS;
  const baseUrl = SITE_URL;
  // Real date content was last reviewed, not the build time — avoids a fake freshness signal.
  const lastModified = new Date(`${CONTENT_UPDATED}T00:00:00Z`);

  // Individual exam routes (noindexed long-tail exams are left out)
  const examRoutes = exams.filter(isExamIndexable).map((exam) => ({
    url: `${baseUrl}/resize/${exam.id}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // Category routes
  const categoryRoutes = CATEGORY_DESCRIPTIONS.map((category) => ({
    url: `${baseUrl}/exams/${category.slug}`,
    lastModified,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // Guide routes
  const guideRoutes = guides.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  // Guide category routes
  const guideCategoryRoutes = guideCategories.flatMap((category) => {
    const categoryExamIds = exams
      .filter((exam) => exam.category === category.id)
      .map((exam) => exam.id);

    if (getGuidesForExams(categoryExamIds).length < MIN_GUIDES_FOR_CATEGORY_INDEX) return [];

    return [{
      url: `${baseUrl}/guides/category/${category.slug}`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }];
  });

  // Static pages
  const landingRoutes = LANDING_PAGES.filter((page) => isLandingIndexable(page.slug)).map((page) => ({
    url: `${baseUrl}/tools/${page.slug}`,
    lastModified,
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
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/signature-resize`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/pan-card-photo-resize`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/jpg-to-pdf`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/compress-pdf`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/image-compressor`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/merge-pdf`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/pdf-to-jpg`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/split-pdf`,
      lastModified,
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
      url: `${baseUrl}/privacy`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
  ];

  return [...staticRoutes, ...landingRoutes, ...categoryRoutes, ...guideCategoryRoutes, ...guideRoutes, ...examRoutes];
}

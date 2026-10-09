import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ToolLandingPage from '@/components/ToolLandingPage';
import { LANDING_PAGES, getLandingPage } from '@/data/landingPages';
import { isLandingIndexable } from '@/lib/indexing';

interface LandingPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return LANDING_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: LandingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getLandingPage(slug);
  if (!page) return { title: 'Not Found' };

  const path = `/tools/${page.slug}`;
  // Share previews have no length limit, so they always carry the brand even when the search title drops it.
  const shareTitle = page.title.includes('KbSnap') ? page.title : `${page.title} | KbSnap`;
  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    alternates: { canonical: path },
    robots: isLandingIndexable(page.slug) ? undefined : { index: false, follow: true },
    openGraph: {
      title: shareTitle,
      description: page.description,
      type: 'website',
      url: path,
      images: ['/kbsnap-social.png'],
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description: page.description,
    },
  };
}

export default async function LandingRoute({ params }: LandingPageProps) {
  const { slug } = await params;
  const page = getLandingPage(slug);
  if (!page) notFound();
  return <ToolLandingPage page={page} />;
}

import { GUIDES, getGuidesForExams } from '@/data/guides';
import { getExamsByCategory, getAllExams } from '@/data/exams';
import { getCategoryBySlug, CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import Breadcrumb from '@/components/Breadcrumb';
import { SITE_URL } from '@/lib/site';
import { MIN_GUIDES_FOR_CATEGORY_INDEX } from '@/lib/indexing';

interface CategoryGuidesPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return CATEGORY_DESCRIPTIONS.map((cat) => ({
    slug: cat.slug,
  }));
}

export async function generateMetadata({ params }: CategoryGuidesPageProps): Promise<Metadata> {
  const { slug } = await params;
  const categoryInfo = getCategoryBySlug(slug);

  if (!categoryInfo) {
    return {
      title: 'Category Not Found',
    };
  }

  const categoryGuides = getGuidesForExams(
    getExamsByCategory(categoryInfo.id).map((exam) => exam.id)
  );
  const isIndexable = categoryGuides.length >= MIN_GUIDES_FOR_CATEGORY_INDEX;

  return {
    title: `${categoryInfo.name} Guides | KbSnap.in`,
    description: `Guides and tutorials for ${categoryInfo.name}. Learn photo specifications, best practices, and tips for successful applications.`,
    keywords: `${categoryInfo.name}, exam guides, photo tutorial, specifications`,
    alternates: {
      canonical: `/guides/category/${categoryInfo.slug}`,
    },
    robots: {
      index: isIndexable,
      follow: true,
    },
    openGraph: {
      title: `${categoryInfo.name} Guides | KbSnap.in`,
      description: `Photo and signature preparation guides for ${categoryInfo.name}.`,
      type: 'website',
      url: `/guides/category/${categoryInfo.slug}`,
    },
  };
}

export default async function CategoryGuidesPage({ params }: CategoryGuidesPageProps) {
  const { slug } = await params;
  const categoryInfo = getCategoryBySlug(slug);

  if (!categoryInfo) {
    notFound();
  }

  // Get all exams in this category
  const examsInCategory = getExamsByCategory(categoryInfo.id);
  const examIds = new Set(examsInCategory.map((e) => e.id));

  // Filter guides related to this category
  const categoryGuides = getGuidesForExams([...examIds]);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}/guides` },
      {
        '@type': 'ListItem',
        position: 3,
        name: `${categoryInfo.name} Guides`,
        item: `${SITE_URL}/guides/category/${categoryInfo.slug}`,
      },
    ],
  };

  const collectionSchema = categoryGuides.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${categoryInfo.name} Guides`,
    description: `Photo and signature preparation guides for ${categoryInfo.name}.`,
    url: `${SITE_URL}/guides/category/${categoryInfo.slug}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: categoryGuides.length,
      itemListElement: categoryGuides.map((guide, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: guide.title,
        url: `${SITE_URL}/guides/${guide.slug}`,
      })),
    },
  } : null;

  // Organize guides by category
  const guidesByType = {
    comparison: categoryGuides.filter((g) => g.category === 'comparison'),
    examination: categoryGuides.filter((g) => g.category === 'exam-specific'),
    technique: categoryGuides.filter((g) => g.category === 'technique'),
    guidance: categoryGuides.filter((g) => g.category === 'guidance'),
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {collectionSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
        />
      )}

      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 py-4">
        <Breadcrumb
          items={[
            { label: 'Guides', href: '/guides' },
            { label: `${categoryInfo.name} Guides`, href: `/guides/category/${categoryInfo.slug}` },
          ]}
        />
      </div>

      {/* Header */}
      <section>
        <div className={`bg-gradient-to-r ${categoryInfo.color} text-white py-12`}>
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-start gap-6">
              <div className="text-5xl">{categoryInfo.icon}</div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">{categoryInfo.name} Guides</h1>
                <p className="text-lg text-white/90">
                  Expert tips and tutorials for {examsInCategory.length} exams
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guides by Type */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        {categoryGuides.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg mb-4">No guides yet for this category.</p>
            <Link href="/guides" className="text-blue-600 font-semibold hover:text-blue-700">
              ← Back to All Guides
            </Link>
          </div>
        ) : (
          <>
            {/* Comparison Guides */}
            {guidesByType.comparison.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  📊 Comparisons & Differences
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {guidesByType.comparison.map((guide) => (
                    <GuideCard key={guide.slug} guide={guide} />
                  ))}
                </div>
              </div>
            )}

            {/* Exam-Specific Guides */}
            {guidesByType.examination.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  🎯 Exam-Specific Tips
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {guidesByType.examination.map((guide) => (
                    <GuideCard key={guide.slug} guide={guide} />
                  ))}
                </div>
              </div>
            )}

            {/* Technique Guides */}
            {guidesByType.technique.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  🛠️ Technical Tips
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {guidesByType.technique.map((guide) => (
                    <GuideCard key={guide.slug} guide={guide} />
                  ))}
                </div>
              </div>
            )}

            {/* Guidance */}
            {guidesByType.guidance.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  💡 General Guidance
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {guidesByType.guidance.map((guide) => (
                    <GuideCard key={guide.slug} guide={guide} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Related Exams */}
      {examsInCategory.length > 0 && (
        <section className="bg-gray-50 py-12">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-6">Exams in {categoryInfo.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {examsInCategory.slice(0, 8).map((exam) => (
                <Link
                  key={exam.id}
                  href={`/resize/${exam.id}`}
                  className="border rounded-lg p-4 hover:shadow-lg transition hover:border-blue-400 bg-white"
                >
                  <h3 className="font-bold text-sm mb-2 line-clamp-2">{exam.name}</h3>
                  <p className="text-xs text-gray-600 mb-3">
                    {exam.documents.length} document{exam.documents.length !== 1 ? 's' : ''}
                  </p>
                  <span className="text-blue-600 text-xs font-semibold">Start Tool →</span>
                </Link>
              ))}
            </div>
            {examsInCategory.length > 8 && (
              <div className="text-center mt-6">
                <Link
                  href={`/exams/${categoryInfo.slug}`}
                  className="text-blue-600 font-semibold hover:text-blue-700"
                >
                  View All {examsInCategory.length} Exams →
                </Link>
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

function GuideCard({ guide }: { guide: (typeof GUIDES)[0] }) {
  const allExams = getAllExams();

  return (
    <Link
      href={`/guides/${guide.slug}`}
      className="group border rounded-lg p-6 hover:shadow-lg transition hover:border-blue-400 bg-white"
    >
      <h3 className="font-bold text-lg mb-2 group-hover:text-blue-600 transition">
        {guide.title}
      </h3>
      <p className="text-sm text-gray-600 mb-4">{guide.description}</p>

      {guide.relatedExams.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200">
          {guide.relatedExams.slice(0, 2).map((examId) => (
            <span key={examId} className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
              {allExams.find((e) => e.id === examId)?.name.split(' ')[0]}
            </span>
          ))}
          {guide.relatedExams.length > 2 && (
            <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
              +{guide.relatedExams.length - 2}
            </span>
          )}
        </div>
      )}

      <div className="text-blue-600 font-semibold text-sm mt-4">Read Guide →</div>
    </Link>
  );
}

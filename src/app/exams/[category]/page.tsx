import { getExamsByCategory, getExamCategories } from '@/data/exams';
import { getCategoryBySlug, CATEGORY_DESCRIPTIONS } from '@/data/categoryDescriptions';
import Link from 'next/link';
import { ArrowRight, FileSignature, ImageIcon } from 'lucide-react';
import { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import { SITE_URL } from '@/lib/site';

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return CATEGORY_DESCRIPTIONS.map((cat) => ({
    category: cat.slug,
  }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const categoryInfo = getCategoryBySlug(category);

  if (!categoryInfo) {
    return {
      title: 'Category Not Found',
      description: 'The requested exam category could not be found.',
    };
  }

  const description = categoryInfo.id === 'Other'
    ? 'Resize photos and signatures for IOCL, police clearance, and other government applications to the required pixels and KB size.'
    : `${categoryInfo.description} Resize and compress your exam photos to exact specifications.`;

  return {
    title: `${categoryInfo.name} Photo Resizer | KbSnap.in`,
    description,
    keywords: `${categoryInfo.name}, exam photo, resize, compress, specifications`,
    alternates: {
      canonical: `/exams/${categoryInfo.slug}`,
    },
    openGraph: {
      title: `${categoryInfo.name} Photo Resizer | KbSnap.in`,
      description,
      type: 'website',
      url: `/exams/${categoryInfo.slug}`,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const categoryInfo = getCategoryBySlug(category);

  if (!categoryInfo) {
    return (
      <main className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold mb-4">Category Not Found</h1>
          <p className="text-gray-600 mb-8">The category you're looking for doesn't exist.</p>
          <Link href="/" className="text-blue-600 font-semibold hover:text-blue-700">
            ← Back to Home
          </Link>
        </div>
      </main>
    );
  }

  const exams = getExamsByCategory(categoryInfo.id);

  // Schema.org BreadcrumbList
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: categoryInfo.name,
        item: `${SITE_URL}/exams/${categoryInfo.slug}`,
      },
    ],
  };

  // Schema.org ItemList for exams
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${categoryInfo.name} - Exams`,
    description: categoryInfo.description,
    numberOfItems: exams.length,
    itemListElement: exams.map((exam, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: exam.name,
      url: `${SITE_URL}/resize/${exam.id}`,
    })),
  };

  // Schema.org CollectionPage
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${categoryInfo.name} Exam Photos`,
    description: categoryInfo.description,
    url: `${SITE_URL}/exams/${categoryInfo.slug}`,
    isPartOf: {
      '@type': 'WebSite',
      name: 'KbSnap.in',
      url: SITE_URL,
    },
    numberOfItems: exams.length,
  };

  return (
    <main>
      {/* Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <Breadcrumb
          items={[{ label: categoryInfo.name, href: `/exams/${categoryInfo.slug}` }]}
        />
      </div>

      {/* Hero Section */}
      <section className={`bg-gradient-to-r ${categoryInfo.color} text-white py-8 sm:py-12`}>
        <div className="max-w-6xl mx-auto px-3 sm:px-4">
          <div className="flex items-start gap-3 sm:gap-6">
            <div className="text-3xl sm:text-5xl flex-shrink-0">{categoryInfo.icon}</div>
            <div className="flex-1">
              <h1 className="text-2xl sm:text-4xl font-bold mb-2 sm:mb-3">{categoryInfo.name}</h1>
              <p className="text-sm sm:text-lg text-white/90 mb-3 sm:mb-4 leading-relaxed">{categoryInfo.description}</p>
              <div className="flex items-center gap-2 text-white/80 text-sm sm:text-base">
                <span className="text-xl sm:text-2xl font-bold">{exams.length}</span>
                <span>exams supported</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exams Grid */}
      <section className="max-w-6xl mx-auto px-3 sm:px-4 py-8 sm:py-12">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8">All Exams in {categoryInfo.name}</h2>

        {exams.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg mb-4">No exams found in this category yet.</p>
            <Link href="/" className="text-blue-600 font-semibold hover:text-blue-700">
              ← Back to Home
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {exams.map((exam) => (
              <Link
                key={exam.id}
                href={`/resize/${exam.id}`}
                className="group border rounded-lg p-4 sm:p-6 hover:shadow-lg transition hover:border-blue-400 bg-white min-h-44 sm:min-h-48 flex flex-col justify-between"
              >
                {/* Exam Name */}
                <div>
                  <h3 className="font-bold text-base sm:text-lg mb-2 group-hover:text-blue-600 transition">
                    {exam.name}
                  </h3>

                  {/* Document Count */}
                  <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
                    {exam.documents.length} document{exam.documents.length !== 1 ? 's' : ''} to prepare
                  </p>

                  {/* Document Types */}
                  <div className="mb-4 space-y-1 sm:space-y-2">
                    {exam.documents.map((doc) => (
                      <div key={doc.type} className="text-xs text-gray-600 flex items-start gap-2">
                        <span className="inline-block w-1.5 h-1.5 bg-blue-400 rounded-full flex-shrink-0 mt-1" />
                        <span className="leading-tight">{doc.label || doc.type}
                          <span className="text-gray-500 block sm:inline"> ({doc.spec.w}×{doc.spec.h}px, {doc.spec.minKB}–{doc.spec.maxKB}KB)</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition text-sm sm:text-base">
                  Start Resizing
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* General Image Tools */}
      <section className="border-t border-gray-200 bg-white py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-3 sm:px-4">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8">General image tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <Link
              href="/tools/resize-image-to-kb"
              className="border rounded-lg p-4 sm:p-6 hover:shadow-lg transition hover:border-blue-400 bg-white flex items-start gap-3"
            >
              <ImageIcon className="text-blue-600 flex-shrink-0" size={28} aria-hidden="true" />
              <div>
                <h3 className="font-bold text-base sm:text-lg">Resize Image to KB</h3>
                <p className="mt-1 text-xs sm:text-sm text-gray-600">Compress to 20KB, 50KB, 100KB, or a custom limit.</p>
              </div>
            </Link>
            <Link
              href="/tools/signature-resize"
              className="border rounded-lg p-4 sm:p-6 hover:shadow-lg transition hover:border-blue-400 bg-white flex items-start gap-3"
            >
              <FileSignature className="text-blue-600 flex-shrink-0" size={28} aria-hidden="true" />
              <div>
                <h3 className="font-bold text-base sm:text-lg">Signature Resizer</h3>
                <p className="mt-1 text-xs sm:text-sm text-gray-600">Crop, clean, and resize signatures for forms and exams.</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Related Categories */}
      <section className="bg-gray-50 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-3 sm:px-4">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8">Other Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {CATEGORY_DESCRIPTIONS.filter((cat) => cat.slug !== category).map((cat) => (
              <Link
                key={cat.slug}
                href={`/exams/${cat.slug}`}
                className="border rounded-lg p-4 sm:p-6 hover:shadow-lg transition hover:border-blue-400 bg-white text-center min-h-36 sm:min-h-40 flex flex-col justify-center"
              >
                <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">{cat.icon}</div>
                <h3 className="font-bold text-base sm:text-lg mb-1 sm:mb-2 hover:text-blue-600 transition">{cat.name}</h3>
                <p className="text-xs sm:text-sm text-gray-600">{cat.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-3 sm:px-4 py-8 sm:py-12">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8">Common Questions</h2>
        <div className="space-y-4 sm:space-y-6">
          <div className="border rounded-lg p-4 sm:p-6">
            <h3 className="font-bold text-base sm:text-lg mb-2 sm:mb-3">How do I use KbSnap for {categoryInfo.name}?</h3>
            <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
              Select an exam from the list above, upload your photo, adjust as needed, and download the perfectly resized and compressed image ready for submission.
            </p>
          </div>
          <div className="border rounded-lg p-4 sm:p-6">
            <h3 className="font-bold text-base sm:text-lg mb-2 sm:mb-3">Are these specifications official?</h3>
            <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
              We pull specifications from official exam notifications. However, requirements can change. Always verify with the latest official notification before submitting your application.
            </p>
          </div>
          <div className="border rounded-lg p-6">
            <h3 className="font-bold text-lg mb-2">Can I use the same photo for multiple exams?</h3>
            <p className="text-gray-700">
              Yes! If your photo meets the strictest requirements, you can resize it for multiple exams. Use KbSnap to quickly adapt for different specifications.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-50 py-12 my-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-gray-700 mb-6 text-lg">
            Choose an exam above and prepare your perfect application photo in seconds.
          </p>
          <Link
            href={exams.length > 0 ? `/resize/${exams[0].id}` : '/'}
            className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Start Now
          </Link>
        </div>
      </section>
    </main>
  );
}

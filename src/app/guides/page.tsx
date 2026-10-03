import { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES, type Guide } from '@/data/guides';
import { getCategoryBySlug } from '@/data/categoryDescriptions';
import { isGuideCategoryIndexable } from '@/lib/indexing';
import { getGuidesHubSchemas } from '@/lib/structuredData';

const DESCRIPTION =
  'Practical guides for online application uploads: reduce photo size in KB, scan documents with your phone, compress PDFs, fix HEIC photos, and avoid common rejection reasons.';

export const metadata: Metadata = {
  title: 'Exam Photo, Signature & Document Upload Guides | KbSnap.in',
  description: DESCRIPTION,
  keywords: 'exam photo rejected, exam photo guide, photo resize tutorial, rejection reasons',
  alternates: {
    canonical: '/guides',
  },
};

const TOPICS: { category: Guide['category']; heading: string; intro: string }[] = [
  { category: 'technique', heading: 'How-to guides', intro: 'Step-by-step techniques for photos, signatures, scans and PDFs.' },
  { category: 'guidance', heading: 'Understand the rules', intro: 'What upload requirements mean and why files get rejected.' },
  { category: 'exam-specific', heading: 'Exam-specific guides', intro: 'Notes for exams with unusual photo, signature or document rules.' },
  { category: 'comparison', heading: 'Comparisons', intro: 'Differences that often confuse applicants.' },
];

const CATEGORIES = [
  { slug: 'central', name: 'Central', icon: '🏛️' },
  { slug: 'banking', name: 'Banking', icon: '🏦' },
  { slug: 'police', name: 'Police', icon: '👮' },
  { slug: 'state-psc', name: 'State PSC', icon: '📍' },
  { slug: 'judiciary', name: 'Judiciary', icon: '⚖️' },
  { slug: 'academic', name: 'Academic', icon: '🎓' },
  { slug: 'defence', name: 'Defence', icon: '🪖' },
  { slug: 'other', name: 'Other', icon: '📋' },
];

export default function GuidesPage() {
  const visibleCategories = CATEGORIES.filter((category) => {
    const categoryInfo = getCategoryBySlug(category.slug);
    return categoryInfo ? isGuideCategoryIndexable(categoryInfo.id) : false;
  });

  return (
    <main>
      {getGuidesHubSchemas(
        TOPICS.flatMap((topic) => GUIDES.filter((guide) => guide.category === topic.category)),
        DESCRIPTION
      ).map((schema) => (
        <script key={schema['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Guides & Tutorials</h1>
          <p className="text-lg text-blue-100">
            Practical, tested advice for preparing photos, signatures and documents for online applications
          </p>
        </div>
      </section>

      {TOPICS.map((topic) => {
        const topicGuides = GUIDES.filter((guide) => guide.category === topic.category);
        if (topicGuides.length === 0) return null;
        return (
          <section key={topic.category} className="max-w-6xl mx-auto px-4 pt-12">
            <h2 className="text-3xl font-bold mb-2">{topic.heading}</h2>
            <p className="text-gray-600 mb-6">{topic.intro}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {topicGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="group border rounded-lg p-6 hover:shadow-lg transition hover:border-blue-400 bg-white"
                >
                  <h3 className="font-bold text-lg mb-2 group-hover:text-blue-600 transition">{guide.title}</h3>
                  <p className="text-sm text-gray-600 mb-4">{guide.description}</p>
                  <div className="text-blue-600 font-semibold text-sm">Read guide →</div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      <div className="pb-16" />

      {/* Browse by Category */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">Browse by Exam Category</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleCategories.map((category) => (
              <Link
                key={category.slug}
                href={`/guides/category/${category.slug}`}
                className="bg-white rounded-lg p-6 border hover:shadow-lg transition hover:border-blue-400"
              >
                <div className="text-4xl mb-3">{category.icon}</div>
                <h3 className="font-bold text-lg mb-2 hover:text-blue-600 transition">{category.name}</h3>
                <p className="text-sm text-gray-600 mb-4">Guides for {category.name.toLowerCase()} exams</p>
                <div className="text-blue-600 font-semibold text-sm">View Guides →</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Topics */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-8">Popular Topics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-50 border-l-4 border-blue-600 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">📐 Photo Dimensions</h3>
            <p className="text-sm text-gray-700 mb-4">
              Different exams require different photo sizes. Learn how to resize your photo to the exact specifications.
            </p>
            <Link href="/guides/passport-vs-exam-photo" className="text-blue-600 font-semibold text-sm">
              Compare passport and exam photo requirements →
            </Link>
          </div>

          <div className="bg-red-50 border-l-4 border-red-600 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">🚫 Rejection Reasons</h3>
            <p className="text-sm text-gray-700 mb-4">
              Understand why photos get rejected and how to avoid common mistakes that delay your application.
            </p>
            <Link href="/guides/photo-rejection-reasons" className="text-red-600 font-semibold text-sm">
              See common photo rejection reasons →
            </Link>
          </div>

          <div className="bg-green-50 border-l-4 border-green-600 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">✍️ Signature Guidelines</h3>
            <p className="text-sm text-gray-700 mb-4">
              Many exams require signatures. Learn the right format and how to prepare your signature image.
            </p>
            <Link href="/guides/how-to-scan-signature" className="text-green-600 font-semibold text-sm">
              Get signature scanning tips →
            </Link>
          </div>

          <div className="bg-purple-50 border-l-4 border-purple-600 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">🛠️ File Size</h3>
            <p className="text-sm text-gray-700 mb-4">
              Each exam requires a specific file size range. Discover how compression works without losing quality.
            </p>
            <Link href="/guides/kb-pixels-dpi-explained" className="text-purple-600 font-semibold text-sm">
              Learn how KB, pixels and DPI relate →
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Start CTA */}
      <section className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to resize your photo?</h2>
          <p className="text-lg text-blue-100 mb-8">
            Pick your exam and let KbSnap handle the rest
          </p>
          <Link
            href="/"
            className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
          >
            Select Your Exam →
          </Link>
        </div>
      </section>
    </main>
  );
}

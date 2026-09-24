import { Metadata } from 'next';
import Link from 'next/link';
import { getAllExams } from '@/data/exams';
import { getGuidesForExams } from '@/data/guides';
import { getCategoryBySlug } from '@/data/categoryDescriptions';

export const metadata: Metadata = {
  title: 'Why Exam Photos Get Rejected: Guides & Fixes | KbSnap.in',
  description: 'Exam photo rejected? Learn the exact rejection reasons, SSC signature date rule, UPSC square photo spec, and how to fix each one, free.',
  keywords: 'exam photo rejected, exam photo guide, photo resize tutorial, rejection reasons',
  alternates: {
    canonical: '/guides',
  },
};

const GUIDE_LINKS = [
  {
    slug: 'passport-vs-exam-photo',
    title: '📊 Passport vs. Exam Photo',
    description: 'Understand the key differences between passport and exam portal photos',
  },
  {
    slug: 'photo-rejection-reasons',
    title: '⚠️ Why Photos Get Rejected',
    description: 'Learn the 10 most common rejection reasons and how to avoid them',
  },
  {
    slug: 'ssc-signature-guidelines',
    title: '✍️ SSC Date-of-Photo Guide',
    description: 'Master SSC\'s mandatory Date-of-Photo overlay requirement',
  },
  {
    slug: 'upsc-photo-resize',
    title: '🟥 UPSC Square Photos',
    description: 'Learn UPSC\'s unique square photo and triple-signature requirements',
  },
  {
    slug: 'how-to-scan-signature',
    title: '📸 How to Scan Your Signature',
    description: 'Perfect technique for scanning signatures that pass validation',
  },
  {
    slug: 'ibps-photo-resize',
    title: '🏦 IBPS Photo & Signature Guide',
    description: 'Complete guide to IBPS\'s strict photo and signature specifications',
  },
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
  const allExams = getAllExams();
  const visibleCategories = CATEGORIES.filter((category) => {
    const categoryInfo = getCategoryBySlug(category.slug);
    if (!categoryInfo) return false;
    const examIds = allExams
      .filter((exam) => exam.category === categoryInfo.id)
      .map((exam) => exam.id);
    return getGuidesForExams(examIds).length > 0;
  });

  return (
    <main>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Guides & Tutorials</h1>
          <p className="text-lg text-blue-100">
            Learn how to prepare perfect exam photos and master KbSnap.in
          </p>
        </div>
      </section>

      {/* All Guides Grid */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-2">All Guides</h2>
        <p className="text-gray-600 mb-8">Browse our collection of helpful guides and tutorials</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GUIDE_LINKS.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group border rounded-lg p-6 hover:shadow-lg transition hover:border-blue-400 bg-white"
            >
              <h3 className="font-bold text-lg mb-2 group-hover:text-blue-600 transition">
                {guide.title}
              </h3>
              <p className="text-sm text-gray-600 mb-4">{guide.description}</p>
              <div className="text-blue-600 font-semibold text-sm">Read Guide →</div>
            </Link>
          ))}
        </div>
      </section>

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
            <Link href="/guides/passport-vs-exam-photo" className="text-purple-600 font-semibold text-sm">
              Review photo format and size differences →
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

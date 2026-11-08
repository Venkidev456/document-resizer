import { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES, type Guide } from '@/data/guides';
import { getGuidesHubSchemas } from '@/lib/structuredData';
import { PAGE_META } from '@/data/pageMeta';

const DESCRIPTION = PAGE_META['/guides'].description;

export const metadata: Metadata = {
  title: PAGE_META['/guides'].title,
  description: DESCRIPTION,
  keywords: 'photo size in kb, kb vs pixels vs dpi, compress pdf guide, scan documents with phone, heic to jpg',
  alternates: {
    canonical: '/guides',
  },
};

const TOPICS: { category: Guide['category']; heading: string; intro: string }[] = [
  { category: 'technique', heading: 'How-to guides', intro: 'Step-by-step techniques for photos, signatures, scans and PDFs.' },
  { category: 'guidance', heading: 'Understand file sizes and formats', intro: 'What pixel, KB and format requirements mean, and why uploads get rejected.' },
  { category: 'comparison', heading: 'Comparisons', intro: 'Differences between print and digital sizes that are easy to mix up.' },
];

export default function GuidesPage() {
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
            Practical, tested advice for resizing, compressing, converting and scanning photos, signatures and PDFs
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

      {/* Popular Topics */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-8">Popular Topics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-50 border-l-4 border-blue-600 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">📐 Photo Dimensions</h3>
            <p className="text-sm text-gray-700 mb-4">
              Print sizes are measured in millimetres, uploads in pixels and KB. Learn how they relate and how to resize to exact numbers.
            </p>
            <Link href="/guides/printed-passport-photo-vs-upload-photo" className="text-blue-600 font-semibold text-sm">
              Compare printed and upload photo sizes →
            </Link>
          </div>

          <div className="bg-red-50 border-l-4 border-red-600 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">🚫 Rejection Reasons</h3>
            <p className="text-sm text-gray-700 mb-4">
              Understand why uploaded photos get rejected and how to fix the most common problems before you submit.
            </p>
            <Link href="/guides/photo-rejection-reasons" className="text-red-600 font-semibold text-sm">
              See common photo rejection reasons →
            </Link>
          </div>

          <div className="bg-green-50 border-l-4 border-green-600 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">✍️ Signature Guidelines</h3>
            <p className="text-sm text-gray-700 mb-4">
              Photograph or scan a handwritten signature so it stays clear and sharp at small sizes and low KB limits.
            </p>
            <Link href="/guides/how-to-scan-signature" className="text-green-600 font-semibold text-sm">
              Get signature scanning tips →
            </Link>
          </div>

          <div className="bg-purple-50 border-l-4 border-purple-600 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-3">🛠️ File Size</h3>
            <p className="text-sm text-gray-700 mb-4">
              File size, pixel size and DPI are three different things. Learn which one an upload actually checks.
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
            Choose the right utility and get the exact output you need
          </p>
          <Link
            href="/tools"
            className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
          >
            Explore tools →
          </Link>
        </div>
      </section>
    </main>
  );
}

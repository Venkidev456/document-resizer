import React from 'react';
import { getAllExams, getExamCategories } from '@/data/exams';
import Link from 'next/link';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';
import { LANDING_PAGES } from '@/data/landingPages';

export const metadata: Metadata = {
  title: 'Exam Photo Resize Tools & Exam Directory | KbSnap',
  description: 'Find the right photo resize, signature resize, and document tool for SSC, UPSC, NEET, IBPS, police, banking and other Indian government exams.',
  keywords: ['exam photo resize tool', 'signature resize', 'document resizer', 'exam finder'],
  alternates: {
    canonical: 'https://www.kbsnap.in/tools',
  },
};

export default function ToolsPage() {
  const allExams = getAllExams();
  const categories = getExamCategories();

  const toolsSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'KbSnap Exam Document Resizer Directory',
    description: metadata.description,
    url: `${SITE_URL}/tools`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: allExams.length,
      itemListElement: allExams.map((exam, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: exam.name,
        url: `${SITE_URL}/resize/${exam.id}`,
      })),
    },
  };

  // Group exams by category
  const examsByCategory = categories.reduce(
    (acc, cat) => {
      acc[cat] = allExams.filter((exam) => exam.category === cat);
      return acc;
    },
    {} as Record<string, typeof allExams>
  );

  const categoryEmojis: Record<string, string> = {
    Central: '🏛️',
    Banking: '🏦',
    Police: '🚔',
    StatePSC: '🏢',
    Judiciary: '⚖️',
    Academic: '🎓',
    Defence: '🛡️',
    Other: '📋',
  };

  return (
    <div className="container-max py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolsSchema) }}
      />
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Exam Directory</h1>
        <p className="text-gray-600 text-lg">
          Find the correct document specifications for {allExams.length}+ exams
        </p>
      </div>

      <section className="mb-12 border-y border-gray-200 py-8">
        <h2 className="mb-4 text-2xl font-bold">General image tools</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            href="/tools/resize-image-to-kb"
            className="border border-gray-200 bg-white p-5 hover:border-blue-500 hover:shadow-md"
          >
            <h3 className="font-bold text-gray-900">Resize Image to KB</h3>
            <p className="mt-2 text-sm text-gray-600">Compress to 20KB, 50KB, 100KB, or a custom limit.</p>
          </Link>
          <Link
            href="/tools/signature-resize"
            className="border border-gray-200 bg-white p-5 hover:border-blue-500 hover:shadow-md"
          >
            <h3 className="font-bold text-gray-900">Signature Resizer</h3>
            <p className="mt-2 text-sm text-gray-600">Crop, clean, and resize signatures for forms and exams.</p>
          </Link>
          <Link
            href="/tools/pan-card-photo-resize"
            className="border border-gray-200 bg-white p-5 hover:border-blue-500 hover:shadow-md"
          >
            <h3 className="font-bold text-gray-900">PAN Card Photo Resize</h3>
            <p className="mt-2 text-sm text-gray-600">NSDL/UTI presets for PAN card photo and signature.</p>
          </Link>
          <Link
            href="/tools/jpg-to-pdf"
            className="border border-gray-200 bg-white p-5 hover:border-blue-500 hover:shadow-md"
          >
            <h3 className="font-bold text-gray-900">JPG to PDF</h3>
            <p className="mt-2 text-sm text-gray-600">Combine multiple images into one PDF, any size or under a KB limit.</p>
          </Link>
          <Link
            href="/tools/compress-pdf"
            className="border border-gray-200 bg-white p-5 hover:border-blue-500 hover:shadow-md"
          >
            <h3 className="font-bold text-gray-900">Compress PDF</h3>
            <p className="mt-2 text-sm text-gray-600">Reduce PDF file size to 100KB, 200KB, 300KB, or custom.</p>
          </Link>
          {LANDING_PAGES.map((page) => (
            <Link
              key={page.slug}
              href={`/tools/${page.slug}`}
              className="border border-gray-200 bg-white p-5 hover:border-blue-500 hover:shadow-md"
            >
              <h3 className="font-bold text-gray-900">{page.breadcrumb}</h3>
              <p className="mt-2 text-sm text-gray-600">{page.description.split('. ')[0]}.</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-blue-600">{allExams.length}</div>
          <div className="text-sm text-gray-600">Exams</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-green-600">{categories.length}</div>
          <div className="text-sm text-gray-600">Categories</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-purple-600">
            {Math.max(...allExams.map((e) => e.documents.length))}
          </div>
          <div className="text-sm text-gray-600">Doc Types</div>
        </div>
        <div className="bg-orange-50 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-orange-600">0</div>
          <div className="text-sm text-gray-600">Files uploaded</div>
        </div>
      </div>

      {/* Exams by Category */}
      {categories.map((category) => (
        <section key={category} className="mb-12">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <span>{categoryEmojis[category] || '📋'}</span>
            {category}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {examsByCategory[category]?.map((exam) => (
              <Link
                key={exam.id}
                href={`/resize/${exam.id}`}
                className="block p-4 border border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-lg hover:bg-blue-50 transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 flex-1">{exam.name}</h3>
                  <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded ml-2">
                    {exam.documents.length}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-3">
                  {exam.documents.map((d) => d.label || d.type).join(' • ')}
                </p>
                <button className="text-blue-600 font-semibold text-sm hover:text-blue-700">
                  Launch →
                </button>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {/* CTA */}
      <div className="mt-12 text-center">
        <div className="bg-gray-50 rounded-lg p-8">
          <h3 className="text-xl font-bold mb-2">Can't find your exam?</h3>
          <p className="text-gray-600 mb-4">
            Use custom dimensions to resize for any exam
          </p>
          <Link
            href="/tools"
            className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700"
          >
            Custom Size
          </Link>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { getAllExams, getExamCategories } from '@/data/exams';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'All Exams | KbSnap Document Resizer',
  description: 'Browse all 108+ exams and find the right document requirements. SSC, UPSC, NEET, Banking, Police, and more.',
  keywords: ['exam finder', 'document requirements', 'photo specifications'],
  alternates: {
    canonical: 'https://www.kbsnap.in/tools',
  },
};

export default function ToolsPage() {
  const allExams = getAllExams();
  const categories = getExamCategories();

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
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Exam Directory</h1>
        <p className="text-gray-600 text-lg">
          Find the correct document specifications for {allExams.length}+ exams
        </p>
      </div>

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
          <div className="text-3xl font-bold text-orange-600">✨</div>
          <div className="text-sm text-gray-600">AI Powered</div>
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

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Link
          href="/tools/resize-image-to-kb"
          className="block rounded-2xl border border-blue-200 bg-blue-50 p-6 hover:border-blue-400 hover:shadow-md transition"
        >
          <div className="text-sm font-semibold uppercase tracking-wide text-blue-700">Popular tool</div>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">Resize image to exact KB</h3>
          <p className="mt-2 text-slate-600">20KB, 50KB, 100KB and custom targets in one place.</p>
        </Link>

        <Link
          href="/tools/signature-resize"
          className="block rounded-2xl border border-slate-200 bg-white p-6 hover:border-blue-400 hover:shadow-md transition"
        >
          <div className="text-sm font-semibold uppercase tracking-wide text-slate-600">Signature tool</div>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">Signature resizer</h3>
          <p className="mt-2 text-slate-600">Resize and compress signatures for exam and form uploads.</p>
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-gray-50 p-6">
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
  );
}

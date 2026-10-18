'use client';

import { Exam } from '@/data/exams';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface RelatedExamsProps {
  currentExam: Exam;
  allExamsInCategory: Exam[];
}

export default function RelatedExams({ currentExam, allExamsInCategory }: RelatedExamsProps) {
  const relatedExams = allExamsInCategory
    .filter((exam) => exam.id !== currentExam.id)
    .slice(0, 4);

  if (relatedExams.length === 0) {
    return null;
  }

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold mb-6">Other {currentExam.category} Exams</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {relatedExams.map((exam) => (
          <Link
            key={exam.id}
            href="/tools/resize-image-to-kb"
            className="group border rounded-lg p-4 hover:shadow-lg transition hover:border-blue-400 bg-white"
          >
            <h3 className="font-bold text-sm mb-2 group-hover:text-blue-600 transition line-clamp-2">
              {exam.name}
            </h3>
            <div className="mb-3 space-y-1">
              {exam.documents.map((doc) => (
                <div key={doc.type} className="text-xs text-gray-600">
                  <span className="font-medium">{doc.label || doc.type}:</span>
                  <span className="text-gray-500">
                    {' '}
                    {doc.spec.w}×{doc.spec.h}px
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-blue-600 font-semibold text-sm group-hover:gap-3 transition">
              Use Tool
              <ArrowRight className="w-3 h-3" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

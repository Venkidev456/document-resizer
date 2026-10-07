'use client';

import Link from 'next/link';
import { getAllExams, getExamCategories, getExamsByCategory } from '@/data/exams';

export default function CategoryGrid() {
  const categories = getExamCategories();

  const categoryDescriptions: Record<string, string> = {
    Central: 'UPSC, SSC, NEET, JEE Main & more',
    Banking: 'IBPS, SBI, RBI & other banking exams',
    Police: 'UP, MP, Maharashtra, Bengal Police & more',
    StatePSC: 'WB, Odisha, Assam, MP, Maharashtra & more',
    Judiciary: 'Delhi, Patna, Bombay High Court & more',
    Academic: 'CTET, ITI, Polytechnic & more',
    Defence: 'Army, Navy, Air Force recruitment exams',
    Other: 'Specialized exams & government positions',
  };

  const categoryUrls: Record<string, string> = {
    Central: 'central',
    Banking: 'banking',
    Police: 'police',
    StatePSC: 'state-psc',
    Judiciary: 'judiciary',
    Academic: 'academic',
    Defence: 'defence',
    Other: 'other',
  };

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-4 py-8 sm:py-12">
      <h2 id="exam-presets" className="text-2xl sm:text-3xl font-bold mb-2 text-center">Exam photo &amp; signature presets</h2>
      <p className="text-center text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">Supported exams by category: photo and signature presets for {getAllExams().length} Indian exams</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {categories.map((category) => {
          const categoryExams = getExamsByCategory(category);
          const urlKey = categoryUrls[category] || category.toLowerCase();

          return (
            <Link
              key={category}
              href={`/exams/${urlKey}`}
              className="border border-gray-200 rounded-lg p-4 sm:p-6 hover:shadow-lg hover:border-blue-400 transition bg-white min-h-40 sm:min-h-44 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1">{category}</h3>
                <p className="text-xl sm:text-2xl font-bold text-blue-600 mb-2">{categoryExams.length}</p>
                <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">{categoryDescriptions[category]}</p>
              </div>
              <span className="text-blue-600 font-semibold text-sm">View all →</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

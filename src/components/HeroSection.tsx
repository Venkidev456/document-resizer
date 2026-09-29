'use client';

import { useRouter } from 'next/navigation';
import { getAllExams, type Exam } from '@/data/exams';
import ExamSearch from './ExamSearch';

export default function HeroSection() {
  const router = useRouter();
  const exams = getAllExams();

  const handleExamSelect = (exam: Exam) => {
    router.push(`/resize/${exam.id}`);
  };

  const featuredExam = exams.find((e) => e.id === 'upsc');

  return (
    <section className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white py-8 sm:py-12 md:py-20">
      <div className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-6">
        {/* Hero Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-center">
          {/* Left Column: Headline and Description */}
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-3 sm:mb-4">
              One Snap,
              <br />
              <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">Exact KB!</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-blue-50 mb-6 sm:mb-8 leading-relaxed">
              Crop and compress your exam photo to the exact pixel size and KB range your form asks for, and see the result before you download.
            </p>

            {/* Key Features */}
            <div className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
              <div className="flex items-start gap-3 sm:gap-4">
                <span className="text-xl sm:text-2xl flex-shrink-0">✓</span>
                <span className="text-sm sm:text-base leading-relaxed">100% Private • Processed on your device only</span>
              </div>
              <div className="flex items-start gap-3 sm:gap-4">
                <span className="text-xl sm:text-2xl flex-shrink-0">✓</span>
                <span className="text-sm sm:text-base leading-relaxed">100+ Exams • SSC, NEET, UPSC, IBPS & more</span>
              </div>
              <div className="flex items-start gap-3 sm:gap-4">
                <span className="text-xl sm:text-2xl flex-shrink-0">✓</span>
                <span className="text-sm sm:text-base leading-relaxed">Instant Results • No upload limits or delays</span>
              </div>
            </div>
          </div>

          {/* Right Column: Search Box */}
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-4 sm:p-6 md:p-8 border border-white border-opacity-20">
            <p className="text-xs sm:text-sm font-semibold text-blue-50 mb-3 sm:mb-4 uppercase tracking-wide">Find Your Exam</p>
            
            {/* Exam Search Component */}
            <div className="mb-6">
              <ExamSearch onSelect={handleExamSelect} />
            </div>

            {/* Quick Links */}
            <div className="text-center">
              <p className="text-xs text-blue-100 mb-3">Popular choices:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {['UPSC', 'SSC CGL', 'NEET', 'IBPS'].map((name) => {
                  const exam = exams.find(e => e.name.includes(name));
                  return exam ? (
                    <a
                      key={exam.id}
                      href={`/resize/${exam.id}`}
                      className="text-xs px-3 py-1 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-full transition whitespace-nowrap"
                    >
                      {name}
                    </a>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

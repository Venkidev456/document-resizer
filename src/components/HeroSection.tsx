'use client';

import { useRouter } from 'next/navigation';
import { getAllExams, type Exam } from '@/data/exams';
import ExamSearch from './ExamSearch';

const TASKS = [
  { href: '/tools/resize-image-to-kb', label: 'Resize photo to KB' },
  { href: '/tools/signature-resize', label: 'Resize signature' },
  { href: '/tools/photo-signature-joiner', label: 'Join photo + signature' },
  { href: '/tools/passport-size-photo-maker', label: 'Passport size photo' },
  { href: '/tools/compress-pdf', label: 'Compress PDF' },
  { href: '/tools/merge-pdf', label: 'Merge PDF' },
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF' },
  { href: '/tools', label: 'All tools' },
];

export default function HeroSection({ verifiedCount }: { verifiedCount: number }) {
  const router = useRouter();
  const exams = getAllExams();

  const handleExamSelect = (_exam: Exam) => {
    router.push('/tools/resize-image-to-kb');
  };

  return (
    <section className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white py-8 sm:py-12 md:py-16">
      <div className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-6">
        <p className="text-sm sm:text-base font-bold uppercase tracking-wide mb-2">
          <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">One Snap, Exact KB!</span>
        </p>
        <h1 className="text-3xl md:text-5xl font-black leading-tight mb-3 sm:mb-4">
          Resize Photos, Signatures &amp; PDFs to the Exact KB
        </h1>
        <p className="text-base sm:text-lg md:text-xl text-blue-50 mb-4 sm:mb-6 leading-relaxed max-w-3xl">
          Free tools for exam, job and application forms. Pick what you need and see the result before you download.
        </p>

        {/* Trust strip */}
        <ul className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-x-6 mb-6 sm:mb-8 text-sm sm:text-base">
          {[
            'Files stay on your device',
            `${exams.length} exam presets (${verifiedCount} verified against official notices)`,
            'Free, no sign-up',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span aria-hidden="true">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Task grid */}
        <div role="group" aria-label="Popular tasks" className="mb-6 sm:mb-8">
          <ul className="grid auto-rows-fr grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
            {TASKS.map((task, index) => (
              <li key={task.href} className="flex">
                <a
                  href={task.href}
                  className={`flex min-h-12 w-full items-center justify-center rounded-xl px-3 py-2 text-center text-sm sm:text-base font-semibold shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:opacity-90 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                    index < 2
                      ? 'bg-white text-blue-800 hover:bg-blue-50'
                      : 'border border-white border-opacity-40 bg-white bg-opacity-10 text-white hover:bg-opacity-20'
                  }`}
                >
                  {task.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Exam finder */}
        <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-4 sm:p-6 border border-white border-opacity-20 max-w-2xl mx-auto">
          <h2 className="text-xs sm:text-sm font-semibold text-blue-50 mb-3 sm:mb-4 uppercase tracking-wide">Find your exam</h2>

          <div className="mb-6">
            <ExamSearch onSelect={handleExamSelect} />
          </div>

          <div className="text-center">
            <p className="text-xs text-blue-100 mb-3">Popular choices:</p>
            <div className="flex flex-wrap gap-2 justify-center">
            {['Resize image in KB', 'Signature resize', 'Compress PDF', 'JPG to PDF'].map((label) => (
              <a
                key={label}
                href={
                  label === 'Resize image in KB'
                    ? '/tools/resize-image-to-kb'
                    : label === 'Signature resize'
                      ? '/tools/signature-resize'
                      : label === 'Compress PDF'
                        ? '/tools/compress-pdf'
                        : '/tools/jpg-to-pdf'
                }
                className="text-xs px-3 py-1 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-full transition whitespace-nowrap"
              >
                {label}
              </a>
            ))}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}

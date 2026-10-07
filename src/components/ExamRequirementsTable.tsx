'use client';

import React, { useState, useMemo } from 'react';
import { getAllExams } from '@/data/exams';
import { Search } from 'lucide-react';

export default function ExamRequirementsTable() {
  const [searchTerm, setSearchTerm] = useState('');
  const [displayCount, setDisplayCount] = useState(15);

  const exams = getAllExams();

  // Get all matching results (not just the sliced display count)
  const allFilteredExams = useMemo(() => {
    if (!searchTerm) return exams;

    return exams.filter((exam) =>
      exam.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, exams]);

  // Slice only for display
  const displayedExams = useMemo(() => {
    return allFilteredExams.slice(0, displayCount);
  }, [allFilteredExams, displayCount]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    // Reset pagination when search changes
    setDisplayCount(15);
  };

  const handleLoadMore = () => {
    console.log(`[Load More] Current: ${displayCount}, Total Available: ${allFilteredExams.length}`);
    setDisplayCount(displayCount + 15);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <h2 className="text-3xl font-bold mb-2 text-center">Exam Presets</h2>
      <p className="text-center text-gray-600 mb-6">Starting sizes for each exam. Confirm them in your notification before you upload.</p>

      {/* Search Box */}
      <div className="mb-6 relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" aria-hidden="true" />
        <input
          type="text"
          placeholder="Search exams..."
          value={searchTerm}
          onChange={handleSearch}
          className="w-full min-h-12 text-base !pl-[44px] pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          suppressHydrationWarning
        />
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg" tabIndex={0} role="region" aria-label="Exam document requirements">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-bold">Exam Name</th>
              <th className="text-left px-4 py-3 font-bold">Photo Specs</th>
              <th className="text-left px-4 py-3 font-bold">Signature Specs</th>
            </tr>
          </thead>
          <tbody>
            {displayedExams.map((exam, index) => {
              const photo = exam.documents.find((d) => d.type === 'photo');
              const signature = exam.documents.find((d) => d.type === 'signature');

              return (
                <tr
                  key={exam.id}
                  className={`border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50`}
                >
                  <td className="px-4 py-3 font-semibold text-gray-900">{exam.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {photo ? (
                      <>
                        <div>{photo.spec.w}×{photo.spec.h}px</div>
                        <div className="text-xs text-gray-500">({photo.spec.minKB}–{photo.spec.maxKB}KB)</div>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {signature ? (
                      <>
                        <div>{signature.spec.w}×{signature.spec.h}px</div>
                        <div className="text-xs text-gray-500">({signature.spec.minKB}–{signature.spec.maxKB}KB)</div>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Load More Button */}
      {displayCount < allFilteredExams.length && (
        <div className="text-center mt-6">
          <button
            onClick={handleLoadMore}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
            suppressHydrationWarning
          >
            Load More ({allFilteredExams.length - displayCount} more)
          </button>
          <p className="text-xs text-gray-500 mt-2">
            Showing {displayCount} of {allFilteredExams.length} result{allFilteredExams.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}

      {/* No Results */}
      {displayedExams.length === 0 && (
        <div className="text-center py-8 text-gray-500">No exams found matching your search</div>
      )}

      <p className="text-xs text-center text-gray-500 mt-6">* These are KbSnap presets. Only the exams listed on <a href="/spec-updates" className="underline">Spec Updates</a> have been checked against the official notification.</p>
      <p className="text-sm text-center mt-3">
        <a href="/spec-updates" className="font-semibold text-blue-700 hover:underline">See exams checked against official notices →</a>
      </p>
    </section>
  );
}

'use client';

import { ExamDocument } from '@/data/exams';

interface ExamSpecsDisplayProps {
  documents: ExamDocument[];
  notes?: string;
}

export default function ExamSpecsDisplay({ documents, notes }: ExamSpecsDisplayProps) {
  const hasMultipleDocs = documents.length > 1;

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 mb-8">
      <h2 className="font-bold text-lg text-blue-900 mb-4 flex items-center gap-2">
        <span className="text-2xl" aria-hidden="true">📋</span>
        Document Specifications
      </h2>

      <div className={`grid gap-6 ${hasMultipleDocs ? 'grid-cols-1 md:grid-cols-2' : ''}`}>
        {documents.map((doc) => (
          <div key={doc.type} className="bg-white rounded-lg p-5 border border-blue-100">
            {/* Document Type */}
            <div className="mb-4">
              <h3 className="font-bold text-blue-900 text-lg mb-1">{doc.label || doc.type}</h3>
              <p className="text-xs text-gray-500 uppercase tracking-wider">Required Document</p>
            </div>

            {/* Specs Grid */}
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Dimensions:</span>
                <span className="font-bold text-blue-600 text-lg">
                  {doc.spec.w}×{doc.spec.h} px
                </span>
              </div>

              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">File Size Range:</span>
                <span className="font-bold text-orange-800">
                  {doc.spec.minKB}–{doc.spec.maxKB} KB
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Format:</span>
                <span className="font-bold text-green-700">JPEG</span>
              </div>
            </div>

            {/* Notes */}
            {doc.notes && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-700 italic">
                  <span className="font-bold">Note:</span> {doc.notes}
                </p>
              </div>
            )}

            {/* DOP Overlay indicator */}
            {doc.dopOverlay && (
              <div className="mt-4 pt-4 border-t border-yellow-200 bg-yellow-50 rounded p-3 -mx-5 -mb-5 px-5">
                <p className="text-xs text-yellow-900 font-semibold">
                  📅 Name and date on the photo are often required — check your notification
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* General Notes */}
      {notes && (
        <div className="mt-6 pt-6 border-t-2 border-blue-200">
          <p className="text-sm text-blue-800">
            <span className="font-bold">Important:</span> {notes}
          </p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-6 pt-6 border-t-2 border-blue-200">
        <p className="text-xs text-gray-600 italic">
          ⚠️ These are KbSnap presets. Only presets marked as checked have been compared with the official notification. Always verify with the latest official notification before uploading.
        </p>
      </div>
    </div>
  );
}

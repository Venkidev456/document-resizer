'use client';

import React from 'react';
import StepCard, { type ProcessOptions, type ProcessResult } from './StepCard';
import { processImage } from '@/processing/processingEngine';
import { createProcessImageOptions } from '@/processing/processOptions';
import type { DocumentSpec, Exam } from '@/data/exams';

interface ProcessingWorkflowProps {
  exam: Exam;
}

export default function ProcessingWorkflow({ exam }: ProcessingWorkflowProps) {
  const handleProcess = async (
    file: File,
    options: ProcessOptions,
    spec: DocumentSpec
  ): Promise<ProcessResult> => {
    // Load image and get dimensions
    const imageBitmap = await createImageBitmap(file);
    const processOptions = createProcessImageOptions(spec, imageBitmap, options);

    try {
      const result = await processImage(file, processOptions);
      return result;
    } catch (error) {
      return {
        blob: new Blob(),
        width: 0,
        height: 0,
        sizeKB: 0,
        status: 'fail',
        message: error instanceof Error ? error.message : 'Processing failed',
      };
    }
  };

  return (
    <div className="space-y-8">
      {/* Processing Steps */}
      {exam.documents.map((doc, idx) => (
        <StepCard
          key={doc.type}
          stepNumber={idx + 1}
          title={doc.label || doc.type}
          spec={doc.spec}
          dopOverlay={doc.dopOverlay}
          notes={doc.notes}
          onProcess={(file, options) => handleProcess(file, options, doc.spec)}
        />
      ))}

      {/* Summary Card */}
      {exam.notes && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h3 className="font-semibold text-amber-900 mb-2">📝 Important Notes</h3>
          <p className="text-sm text-amber-800">{exam.notes}</p>
        </div>
      )}

      {/* Helpful Links */}
      <div className="bg-gray-50 rounded-lg p-6 mt-8">
        <h3 className="font-bold text-lg mb-4">Need Help?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <a href="/guides/photo-rejection-reasons" className="text-blue-600 hover:underline">
            → Common rejection reasons
          </a>
          <a href="/guides/passport-vs-exam-photo" className="text-blue-600 hover:underline">
            → Photo specification guide
          </a>
          <a href="/tools" className="text-blue-600 hover:underline">
            → Try another exam
          </a>
        </div>
      </div>
    </div>
  );
}

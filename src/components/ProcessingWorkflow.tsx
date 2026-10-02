'use client';

import SingleDocumentTool from './SingleDocumentTool';
import { EXAM_NEXT_STEPS } from './ResultNextSteps';
import type { Exam } from '@/data/exams';
import { isSpecVerified } from '@/data/specVerification';

interface ProcessingWorkflowProps {
  exam: Exam;
}

export default function ProcessingWorkflow({ exam }: ProcessingWorkflowProps) {
  const hasSignature = exam.documents.some((doc) => doc.type === 'signature');
  const nextSteps = hasSignature
    ? EXAM_NEXT_STEPS
    : EXAM_NEXT_STEPS.filter((step) => step.href !== '/tools/photo-signature-joiner');
  return (
    <div className="space-y-10">
      {exam.documents.map((doc, idx) => {
        const label = doc.label || doc.type;
        return (
          <section key={doc.type} aria-labelledby={`step-${doc.type}`} data-testid={`exam-step-${doc.type}`}>
            <h3 id={`step-${doc.type}`} className="text-xl font-bold text-gray-900">
              Step {idx + 1}: {label}
              <span className="ml-2 text-base font-normal text-gray-600">
                {doc.spec.w}×{doc.spec.h}px · {doc.spec.minKB}–{doc.spec.maxKB}KB
              </span>
            </h3>
            {doc.notes && <p className="mt-2 text-sm text-gray-600">{doc.notes}</p>}
            <div className="mt-4">
              <SingleDocumentTool
                initialTarget={{ width: doc.spec.w, height: doc.spec.h, targetKB: doc.spec.maxKB }}
                minTargetKB={doc.spec.minKB}
                enableSignatureCleanup={doc.type === 'signature' || doc.type === 'thumbImpression'}
                nameDateOverlay={Boolean(doc.dopOverlay)}
                downloadName={`${exam.id}-${doc.type}`}
                analyticsTool="exam-resizer"
                nextSteps={nextSteps}
                specCheck={{
                  rules: {
                    width: doc.spec.w,
                    height: doc.spec.h,
                    minKB: doc.spec.minKB,
                    maxKB: doc.spec.maxKB,
                    format: doc.spec.format,
                  },
                  ruleSource: `${exam.name} ${label.toLowerCase()}`,
                  verified: isSpecVerified(exam.id),
                  exam: exam.id,
                }}
              />
            </div>
          </section>
        );
      })}

      {exam.notes && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h3 className="font-semibold text-amber-900 mb-2">📝 Important Notes</h3>
          <p className="text-sm text-amber-800">{exam.notes}</p>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-6">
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

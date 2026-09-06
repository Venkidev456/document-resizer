import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { getExamById, getExamStaticParams, getExamsByCategory, type Exam } from '@/data/exams';
import { getCategoryInfo } from '@/data/categoryDescriptions';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { GUIDES } from '@/data/guides';
import ExamSpecsDisplay from '@/components/ExamSpecsDisplay';
import RelatedExams from '@/components/RelatedExams';
import Breadcrumb from '@/components/Breadcrumb';
import Link from 'next/link';

// Dynamically import ProcessingWorkflow to prevent server-side evaluation of heic2any
const ProcessingWorkflow = dynamic(() => import('@/components/ProcessingWorkflow'), {
  loading: () => <div className="text-center py-8">Loading processing engine...</div>,
});

interface ExamPageProps {
  params: Promise<{
    examId: string;
  }>;
}

export async function generateStaticParams() {
  const params = getExamStaticParams();
  return params;
}

export async function generateMetadata({ params }: ExamPageProps): Promise<Metadata> {
  const { examId } = await params;
  const exam = getExamById(examId);

  if (!exam) {
    return {
      title: 'Exam Not Found',
    };
  }

  const documentTypes = exam.documents.map((d) => d.label || d.type).join(', ');

  return {
    title: `${exam.name} Document Resizer | KbSnap`,
    description: `Resize ${documentTypes} for ${exam.name} using AI-powered compression. Automatic EXIF correction, HEIC support, and instant pass/fail validation.`,
    keywords: [`${exam.name}`, 'document resize', 'photo resize', 'signature', exam.id],
    openGraph: {
      title: `${exam.name} Document Resizer`,
      description: `Prepare perfect documents for ${exam.name} applications.`,
      type: 'website',
    },
  };
}

async function ExamPage({ params }: ExamPageProps) {
  const { examId } = await params;
  const exam = getExamById(examId);

  if (!exam) {
    notFound();
  }

  // Schema.org JSON-LD markup
  const schemaMarkup = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${exam.name} Document Resizer | KbSnap`,
    description: `Resize ${exam.documents.map((d) => d.label || d.type).join(', ')} for ${exam.name}`,
    applicationCategory: 'Productivity',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    operatingSystem: 'Web',
    featureList: [
      'EXIF orientation auto-correction',
      'HEIC/iPhone photo support',
      'AI-powered compression',
      'Pass/fail validation',
      'Client-side processing (no server upload)',
    ],
  };

  const relatedGuides = GUIDES.filter((g) =>
    g.relatedExams.includes(exam.id)
  );

  // Get category info for breadcrumb
  const categoryInfo = getCategoryInfo(exam.category);
  const examsInCategory = getExamsByCategory(exam.category);

  return (
    <>
      {/* Schema.org Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
      />

      <div className="container-max py-8">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            ...(categoryInfo ? [{ label: categoryInfo.name, href: `/exams/${categoryInfo.slug}` }] : []),
            { label: exam.name, href: `/resize/${exam.id}` },
          ]}
          className="mb-6"
        />

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{exam.name} Document Resizer</h1>
          <p className="text-gray-600">
            Prepare {exam.documents.map((d) => d.label || d.type).join(', ')} for {exam.name}
          </p>
        </div>

        {/* Exam Specifications */}
        <ExamSpecsDisplay documents={exam.documents} notes={exam.notes} />

        {/* Interactive Processing Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Process Your Documents</h2>
          <ProcessingWorkflow exam={exam} />
        </div>

        {/* Related Exams in Category */}
        <RelatedExams currentExam={exam} allExamsInCategory={examsInCategory} />

        {/* Related Guides */}
        {relatedGuides.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-6 mt-12">
            <h2 className="text-2xl font-bold mb-4">Related Guides</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedGuides.map((guide) => (
                <a
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="block p-4 bg-white border rounded-lg hover:shadow-lg hover:border-blue-400 transition"
                >
                  <h3 className="font-semibold text-blue-600">{guide.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{guide.description}</p>
                  <span className="text-blue-600 text-sm mt-2 inline-block">Read →</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* FAQ */}
        <div className="bg-blue-50 rounded-lg p-6 mt-12">
          <h2 className="text-2xl font-bold mb-4">FAQ</h2>
          <div className="space-y-4">
            <details className="bg-white rounded-lg p-4">
              <summary className="font-semibold cursor-pointer">
                Will my photos be uploaded to a server?
              </summary>
              <p className="text-sm text-gray-700 mt-2">
                No. All processing happens in your browser using the Canvas API. Your photos never leave your device.
              </p>
            </details>
            <details className="bg-white rounded-lg p-4">
              <summary className="font-semibold cursor-pointer">
                What if my file size still doesn't match?
              </summary>
              <p className="text-sm text-gray-700 mt-2">
                Our compression algorithm does 15 binary-search iterations to get as close as possible. Very rare edge cases
                may require manual crop adjustments.
              </p>
            </details>
            <details className="bg-white rounded-lg p-4">
              <summary className="font-semibold cursor-pointer">
                Does this work with iPhone photos?
              </summary>
              <p className="text-sm text-gray-700 mt-2">
                Yes! We automatically convert HEIC/HEIF to JPEG and fix EXIF orientation issues common with iPhones.
              </p>
            </details>
          </div>
        </div>
      </div>
    </>
  );
}

export default ExamPage;

import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { getExamById, getExamStaticParams, getExamsByCategory, type Exam } from '@/data/exams';
import { getCategoryInfo } from '@/data/categoryDescriptions';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { GUIDES } from '@/data/guides';
import { generateExamFAQ, universalFAQ } from '@/data/faqContent';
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
  const photoDoc = exam.documents.find((d) => d.type === 'photo');
  const signatureDoc = exam.documents.find((d) => d.type === 'signature');

  // Exams with predominantly under-18 audiences
  const teenAudienceExams = ['neet-ug', 'neet-pg', 'jee-main', 'jee-advanced', 'ctet'];
  const needsTFAT = teenAudienceExams.includes(examId);

  // Query-first title: leads with the exact exam + action searchers type into Google
  const title = signatureDoc
    ? `${exam.name} Photo & Signature Resize Online | Free Tool`
    : `${exam.name} Photo Resize Online | Free Tool`;

  const description = photoDoc
    ? `Resize your ${exam.name} photo to the exact ${photoDoc.spec.w}\u00d7${photoDoc.spec.h}px, ${photoDoc.spec.minKB}\u2013${photoDoc.spec.maxKB}KB required for ${exam.name}${signatureDoc ? ' photo and signature' : ''}. Automatic EXIF fix, HEIC support, and instant pass/fail validation \u2014 100% free.`
    : `Resize ${documentTypes} for ${exam.name} using AI-powered compression. Automatic EXIF correction, HEIC support, and instant pass/fail validation.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://www.kbsnap.in/resize/${exam.id}`,
    },
    keywords: [`${exam.name} photo resize`, `${exam.name}`, 'document resize', 'photo resize', 'signature', exam.id],
    openGraph: {
      title,
      description,
      type: 'website',
      url: `/resize/${exam.id}`,
      images: ['/kbsnap-social.png'],
    },
    // Add Tag For Age Treatment (TFAT) for exams with younger audiences
    other: needsTFAT ? {
      'google': 'tag-for-age-treatment:yes',
    } : {},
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
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            {exam.name} {exam.documents.some((d) => d.type === 'signature') ? 'Photo & Signature Resize' : 'Photo Resize'} Online
          </h1>
          <p className="text-gray-600">
            Resize your {exam.documents.map((d) => d.label || d.type).join(', ')} to the exact size and KB limit required for {exam.name}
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
          <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {/* Exam-Specific FAQ */}
            {generateExamFAQ(exam).map((faq, index) => (
              <details key={`exam-${index}`} className="bg-white rounded-lg p-4 border border-blue-200">
                <summary className="font-semibold cursor-pointer text-blue-900 hover:text-blue-700">
                  {faq.name}
                </summary>
                <p className="text-sm text-gray-700 mt-3 leading-relaxed">
                  {faq.acceptedAnswer?.text}
                </p>
              </details>
            ))}

            {/* Universal FAQ (first 2 most relevant) */}
            {universalFAQ.slice(0, 2).map((faq, index) => (
              <details key={`universal-${index}`} className="bg-white rounded-lg p-4 border border-gray-200">
                <summary className="font-semibold cursor-pointer text-gray-900 hover:text-gray-700">
                  {faq.name}
                </summary>
                <p className="text-sm text-gray-700 mt-3 leading-relaxed">
                  {faq.acceptedAnswer?.text}
                </p>
              </details>
            ))}
          </div>
          <Link href="/faq" className="inline-block mt-4 text-blue-600 hover:underline text-sm font-medium">
            View all FAQs →
          </Link>
        </div>
      </div>
    </>
  );
}

export default ExamPage;

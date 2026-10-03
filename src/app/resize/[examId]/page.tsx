import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { getAllExams, getExamById, getExamStaticParams, getExamsByCategory, type Exam } from '@/data/exams';
import { getOfficialSite } from '@/data/officialSites';
import { getExamGuide } from '@/data/examGuides';
import { getSpecVerification, isSpecVerified } from '@/data/specVerification';
import SpecVerificationNotice, { formatDate } from '@/components/SpecVerificationNotice';
import ExamQuickAnswer from '@/components/ExamQuickAnswer';
import { getExamPageContent } from '@/data/examPageContent';
import { buildExamInsights } from '@/lib/examInsights';
import { getCategoryInfo } from '@/data/categoryDescriptions';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { GUIDES } from '@/data/guides';
import { generateExamFAQ, universalFAQ } from '@/data/faqContent';
import ExamSpecsDisplay from '@/components/ExamSpecsDisplay';
import RelatedExams from '@/components/RelatedExams';
import Breadcrumb from '@/components/Breadcrumb';
import TrustBlock from '@/components/TrustBlock';
import { isExamIndexable } from '@/lib/indexing';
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

// Official SSC notices (2025) state the photograph is captured live in the application module / mySSC app.
const LIVE_PHOTO_CAPTURE: Record<string, { sourceUrl: string }> = {
  'ssc-cgl': { sourceUrl: 'https://ssc.gov.in/home/notice-board' },
  'ssc-chsl': { sourceUrl: 'https://ssc.gov.in/home/notice-board' },
  'ssc-gd': { sourceUrl: 'https://ssc.gov.in/home/notice-board' },
  'ssc-mts': { sourceUrl: 'https://ssc.gov.in/home/notice-board' },
  'ssc-steno': { sourceUrl: 'https://ssc.gov.in/home/notice-board' },
  'ssc-selection-post': { sourceUrl: 'https://ssc.gov.in/home/notice-board' },
};

function buildExamTitle(exam: Exam): string {
  const photo = exam.documents.find((d) => d.type === 'photo');
  const hasSignature = exam.documents.some((d) => d.type === 'signature');
  const kind = hasSignature ? 'Photo & Signature Resizer' : 'Photo Resizer';
  const kb = photo ? ` (${photo.spec.minKB}\u2013${photo.spec.maxKB}KB)` : '';
  const full = `${exam.name} ${kind}${kb} | KbSnap`;
  return full.length <= 65 ? full : `${exam.name} ${kind}${kb}`;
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

  // Hand-written copy (exam page model) wins over the generated title and description.
  const pageContent = isSpecVerified(exam.id) ? getExamPageContent(exam.id) : undefined;

  // Query-first title: leads with the exact exam + action searchers type into Google
  const title = pageContent?.title ?? buildExamTitle(exam);

  const description = pageContent ? pageContent.description : photoDoc
    ? `Resize your ${exam.name} photo${signatureDoc ? ' and signature' : ''} in your browser. Starts from ${photoDoc.spec.w}\u00d7${photoDoc.spec.h}px, ${photoDoc.spec.minKB}\u2013${photoDoc.spec.maxKB}KB${isSpecVerified(exam.id) ? ', checked against the official notification' : ' \u2014 confirm the size in your notification'}. HEIC support and a pass/fail check before download. Free.`
    : `Resize ${documentTypes} for ${exam.name} to the pixel size and KB limit in your notification. HEIC support and a pass/fail check before download.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://www.kbsnap.in/resize/${exam.id}`,
    },
    robots: isExamIndexable(exam) ? undefined : { index: false, follow: true },
    keywords: [`${exam.name} photo resize`, `${exam.name} signature resize`, `${exam.name} photo size`],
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

  const hasSignature = exam.documents.some((d) => d.type === 'signature');
  const signatureSpec = exam.documents.find((d) => d.type === 'signature')?.spec;
  const liveCapture = LIVE_PHOTO_CAPTURE[exam.id];
  const examFaq = generateExamFAQ(exam);
  const visibleFaq = [...examFaq, ...universalFAQ.slice(0, 2)];
  const insights = buildExamInsights(exam, getAllExams());
  const officialSite = getOfficialSite(exam.id);
  const verification = getSpecVerification(exam.id);
  const examGuide = getExamGuide(exam.id);
  const pageContent = verification.status === 'verified' ? getExamPageContent(exam.id) : undefined;

  // Schema.org JSON-LD markup
  const schemaMarkup = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${exam.name} ${hasSignature ? 'Photo & Signature Resizer' : 'Photo Resizer'}`,
    description: `Resize ${exam.documents.map((d) => d.label || d.type).join(', ')} for ${exam.name}`,
    url: `https://www.kbsnap.in/resize/${exam.id}`,
    applicationCategory: 'UtilitiesApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    operatingSystem: 'Web',
    featureList: [
      'EXIF orientation auto-correction',
      'HEIC/iPhone photo support',
      'Compression to an exact KB range',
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

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: visibleFaq.map((faq) => ({
      '@type': 'Question',
      name: faq.name,
      acceptedAnswer: { '@type': 'Answer', text: faq.acceptedAnswer?.text },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.kbsnap.in' },
      ...(categoryInfo
        ? [{ '@type': 'ListItem', position: 2, name: categoryInfo.name, item: `https://www.kbsnap.in/exams/${categoryInfo.slug}` }]
        : []),
      {
        '@type': 'ListItem',
        position: categoryInfo ? 3 : 2,
        name: exam.name,
        item: `https://www.kbsnap.in/resize/${exam.id}`,
      },
    ],
  };

  return (
    <>
      {/* Schema.org Markup */}
      {[schemaMarkup, faqSchema, breadcrumbSchema].map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <main className="container-max py-8">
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
            {pageContent?.h1 ?? `${exam.name} ${hasSignature ? 'Photo & Signature Resize' : 'Photo Resize'} Online`}
          </h1>
          <p className="text-gray-600">
            {pageContent?.intro ??
              `Resize your ${exam.documents.map((d) => d.label || d.type).join(', ')} to the pixel size and KB limit in your ${exam.name} notification`}
          </p>
        </div>

        {pageContent && verification.checkedOn && verification.sourceUrl && (
          <ExamQuickAnswer
            examName={exam.name}
            rows={pageContent.quickAnswer}
            note={pageContent.quickAnswerNote}
            checkedOn={verification.checkedOn}
            sourceUrl={verification.sourceUrl}
          />
        )}

        {/* Exam Specifications */}
        <ExamSpecsDisplay documents={exam.documents} notes={exam.notes} />

        <SpecVerificationNotice examName={exam.name} verification={verification} officialSite={officialSite} />
        <p className="-mt-5 mb-8 text-sm text-gray-600">
          Does your notification show a different size?{' '}
          <a
            href={`/contact?subject=exam-requirement-change&exam=${encodeURIComponent(exam.name)}#contact-form`}
            className="font-semibold text-blue-700 underline"
            data-testid="report-wrong-spec"
          >
            Report a wrong spec
          </a>
          .
        </p>

        {liveCapture && (
          <div className="mb-8 border-l-4 border-amber-500 bg-amber-50 p-4 sm:p-5" data-testid="live-capture-notice">
            <h2 className="text-lg font-bold text-amber-950">{exam.name} photo is captured live</h2>
            <p className="mt-2 text-sm leading-6 text-amber-900">
              SSC&apos;s recent notices say the photograph is taken live through the online application or the mySSC app,
              so you may not need to upload a photo file. The signature is still uploaded — use the Signature step below.
              If your form does ask for a photo upload, the photo specs above apply.{' '}
              <a href={liveCapture.sourceUrl} className="font-semibold underline" rel="noopener noreferrer" target="_blank">
                Check the official SSC notice board
              </a>
              .
            </p>
          </div>
        )}

        {/* Interactive Processing Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Process Your Documents</h2>
          <ProcessingWorkflow exam={exam} />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>

        <section className="mb-12" data-testid="exam-insights">
          <h2 className="text-2xl font-bold mb-4">What the {exam.name} size rules mean</h2>
          <ul className="list-disc space-y-2 pl-6 text-gray-700">
            {insights.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          {insights.tips.length > 0 && (
            <>
              <h3 className="mt-6 mb-3 text-xl font-bold">Tips for this spec</h3>
              <ul className="list-disc space-y-2 pl-6 text-gray-700">
                {insights.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </>
          )}
          {insights.sameSpecExams.length > 0 && (
            <p className="mt-6 text-gray-700">
              <strong>Same photo and signature spec:</strong>{' '}
              {insights.sameSpecExams.map((other, index) => (
                <React.Fragment key={other.id}>
                  {index > 0 && ', '}
                  <Link href={`/resize/${other.id}`} className="text-blue-700 hover:underline">{other.name}</Link>
                </React.Fragment>
              ))}
              . If you are applying to these too, files made here should also fit — but confirm each notification, since specs change between cycles.
            </p>
          )}
          <p className="mt-6 text-sm text-gray-600">
            {officialSite ? (
              <>
                Verify the current requirement on the{' '}
                <a href={officialSite} className="font-semibold text-blue-700 underline" rel="noopener noreferrer" target="_blank">
                  official {exam.name} website
                </a>{' '}
                before you upload. Sizes can change with each notification.
              </>
            ) : (
              <>Verify the current requirement in the official {exam.name} notification before you upload. Sizes can change with each notification.</>
            )}
          </p>
        </section>

        {examGuide && (
          <section className="mb-12 max-w-3xl" data-testid="exam-guide">
            {examGuide.map((section) => (
              <React.Fragment key={section.heading}>
                <h2 className="text-2xl font-bold mb-4 mt-8 first:mt-0">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} className="mb-4 leading-7 text-gray-700">{paragraph}</p>
                ))}
              </React.Fragment>
            ))}
          </section>
        )}

        {verification.status === 'verified' && verification.sourceUrl && (verification.rejectionRisks?.length ?? 0) > 0 && (
          <section className="mb-12" data-testid="rejection-risks">
            <h2 className="text-2xl font-bold mb-4">Common reasons {exam.name} uploads are rejected</h2>
            <ul className="list-disc space-y-2 pl-6 text-gray-700">
              {verification.rejectionRisks!.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-gray-600">
              Based on the{' '}
              <a href={verification.sourceUrl} className="font-semibold text-blue-700 underline" rel="noopener noreferrer" target="_blank">
                official {exam.name} notice
              </a>
              {verification.checkedOn && (
                <>
                  , last checked on <time dateTime={verification.checkedOn}>{formatDate(verification.checkedOn)}</time>
                </>
              )}
              . For more general causes, read{' '}
              <Link href="/guides/photo-rejection-reasons" className="font-semibold text-blue-700 hover:underline">
                why exam photos get rejected
              </Link>
              .
            </p>
          </section>
        )}

        <section className="mb-12 grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold mb-4">How to resize your {exam.name} documents</h2>
            <ol className="space-y-3 text-gray-700">
              <li><strong>1. Upload:</strong> choose a clear JPG, PNG, or iPhone HEIC photo or scan.</li>
              <li><strong>2. Crop:</strong> frame your face or signature inside the box shown for each document.</li>
              <li><strong>3. Process:</strong> KbSnap resizes to the exact pixels and compresses into the allowed KB range.</li>
              <li><strong>4. Check and download:</strong> confirm the pass/fail result, then upload the file to the {exam.name} portal.</li>
            </ol>
            <p className="mt-4 text-sm text-gray-600">
              Files are processed in your browser and are never uploaded to KbSnap.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-4">Related tools</h2>
            <ul className="space-y-3">
              {signatureSpec && (
                <li>
                  <Link href="/tools/signature-resize-10kb-to-20kb" className="font-semibold text-blue-700 hover:underline">
                    Signature resize 10KB–20KB →
                  </Link>
                </li>
              )}
              <li>
                <Link href="/tools/resize-image-to-20kb" className="font-semibold text-blue-700 hover:underline">
                  Resize image to 20KB →
                </Link>
              </li>
              <li>
                <Link href="/tools/compress-pdf-to-100kb" className="font-semibold text-blue-700 hover:underline">
                  Compress certificate PDF to 100KB →
                </Link>
              </li>
              <li>
                <Link href="/tools/jpg-to-pdf-under-200kb" className="font-semibold text-blue-700 hover:underline">
                  Convert marksheet JPG to PDF under 200KB →
                </Link>
              </li>
              {signatureSpec && (
                <li>
                  <Link href="/tools/photo-signature-joiner" className="font-semibold text-blue-700 hover:underline">
                    Join photo and signature in one image →
                  </Link>
                </li>
              )}
              <li>
                <Link href="/tools/add-name-date-on-photo" className="font-semibold text-blue-700 hover:underline">
                  Add name and date on photo →
                </Link>
              </li>
            </ul>
          </div>
        </section>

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
            {visibleFaq.map((faq, index) => (
              <details key={`faq-${index}`} className="bg-white rounded-lg p-4 border border-blue-200">
                <summary className="font-semibold cursor-pointer text-blue-900 hover:text-blue-700">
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
      </main>
    </>
  );
}

export default ExamPage;

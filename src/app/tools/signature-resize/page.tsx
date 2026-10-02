import type { Metadata } from 'next';
import Link from 'next/link';
import SingleDocumentTool from '@/components/SingleDocumentTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Signature Resizer for Exam Forms | Exact Pixels & KB',
  description: 'Resize, crop and clean a handwritten signature for exam and government forms. Set exact pixels and KB limits in seconds without uploading your file.',
  keywords: ['signature resize', 'resize signature', 'signature resizer', 'signature compressor', 'signature resize in kb'],
  alternates: {
    canonical: '/tools/signature-resize',
  },
  openGraph: {
    images: ['/kbsnap-social.png'],
    title: 'Signature Resizer Online | KbSnap',
    description: 'Resize and clean a handwritten signature privately in your browser.',
    type: 'website',
    url: '/tools/signature-resize',
  },
};

const faqItems = [
  {
    question: 'What size should an exam signature be?',
    answer: 'There is no universal signature size. The IBPS bank notification, for example, asks for 140×60px and 10–20KB, while other authorities use different dimensions. Always verify the current notification and edit the values before processing.',
  },
  {
    question: 'How do I resize a signature in KB?',
    answer: 'Upload a clear signature image, select or enter the required pixels and maximum KB, crop the writing closely, and process the image. The actual result is shown before download.',
  },
  {
    question: 'What does background cleanup do?',
    answer: 'Background cleanup turns light paper shadows white and darkens ink strokes. Adjust the threshold when the paper is grey or the signature is faint.',
  },
  {
    question: 'Should I use black or blue ink?',
    answer: 'Use the ink color required by the current application notice. Black ink is commonly requested, but requirements vary by authority.',
  },
];

const schemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'KbSnap Signature Resizer',
    description: metadata.description,
    url: `${SITE_URL}/tools/signature-resize`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
      { '@type': 'ListItem', position: 3, name: 'Signature Resizer', item: `${SITE_URL}/tools/signature-resize` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  },
];

export default function SignatureResizePage() {
  return (
    <main>
      {schemas.map((schema) => (
        <script key={schema['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <section className="border-b border-gray-200 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4">
          <nav className="mb-5 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/tools">Tools</Link><span aria-hidden="true" className="mx-2">/</span><span>Signature Resizer</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">
            Signature Resizer for Exams and Forms
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Crop a handwritten signature, clean the paper background, and resize it to the pixels and KB limit printed in your application instructions.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-8 sm:py-12" aria-label="Signature resizing tool">
        <div className="mx-auto max-w-5xl px-4">
          <SingleDocumentTool
            initialTarget={{ width: 140, height: 60, targetKB: 20 }}
            presets={[
              { label: 'IBPS / Banks (140×60)', width: 140, height: 60, targetKB: 20 },
              { label: 'Wide signature', width: 350, height: 150, targetKB: 50 },
              { label: 'Square signature', width: 400, height: 400, targetKB: 100 },
            ]}
            quickTargets={[20, 50, 100]}
            enableSignatureCleanup
            downloadName="kbsnap-signature"
            analyticsTool="signature-resize"
          />
          <div className="mt-6">
            <TrustBlock />
          </div>
          <p className="mt-4 text-sm text-gray-600">
            Presets are starting values drawn from common exam formats, not universal requirements. Confirm your current notification before download.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">Prepare a clear signature image</h2>
          <ul className="mt-5 space-y-3 text-gray-700">
            <li>Sign naturally on plain, unlined white paper.</li>
            <li>Use even lighting and avoid shadows across the paper.</li>
            <li>Crop closely without cutting off the first or last stroke.</li>
            <li>Verify the required ink color, pixels, and KB range in the current notice.</li>
          </ul>
        </div>
        <div className="border-l-4 border-amber-500 bg-amber-50 p-6">
          <h2 className="text-xl font-bold text-amber-950">Requirements vary by form</h2>
          <p className="mt-3 leading-7 text-amber-900">
            A signature accepted by one portal may be rejected by another. Edit the dimensions and KB target to match the form you are completing.
          </p>
          <Link href="/guides/how-to-scan-signature" className="mt-4 inline-block font-semibold">Read the signature scanning guide</Link>
        </div>
      </section>

      <section className="border-y border-gray-200 bg-gray-50 py-12">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-2xl font-bold">Signature resizing questions</h2>
          <div className="mt-6 space-y-3">
            {faqItems.map((item) => (
              <details key={item.question} className="border border-gray-200 bg-white p-5">
                <summary className="cursor-pointer font-semibold">{item.question}</summary>
                <p className="mt-3 leading-7 text-gray-700">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <ToolGuides slugs={['how-to-scan-signature', 'kb-pixels-dpi-explained', 'photo-rejection-reasons']} />
    </main>
  );
}
import type { Metadata } from 'next';
import Link from 'next/link';
import SingleDocumentTool from '@/components/SingleDocumentTool';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'JPG to PDF Converter — Compress to 200KB or Custom Size | KbSnap',
  description: 'Convert a JPG, PNG, HEIC, or WebP photo to a PDF compressed to 200KB or a custom limit for government forms and exam applications. Free, instant, no signup.',
  keywords: [
    'jpg to pdf 200kb',
    'jpg to pdf',
    'image to pdf converter',
    'photo to pdf under 200kb',
    'compress pdf to 200kb',
    'convert jpg to pdf online',
  ],
  alternates: {
    canonical: '/tools/jpg-to-pdf',
  },
  openGraph: {
    title: 'JPG to PDF Converter — Compress to 200KB or Custom Size',
    description: 'Convert and compress a photo into a PDF privately in your browser.',
    type: 'website',
    url: '/tools/jpg-to-pdf',
  },
};

const faqItems = [
  {
    question: 'How do I convert a JPG to a PDF under 200KB?',
    answer: 'Upload the image, choose 200KB or a custom limit, adjust the crop if needed, and convert. KbSnap embeds the photo in a single-page PDF and compresses it to fit your limit.',
  },
  {
    question: 'Can I use PNG, HEIC, or WebP instead of JPG?',
    answer: 'Yes. Upload any of those formats — KbSnap converts and compresses the image before embedding it in the PDF.',
  },
  {
    question: 'Will the PDF be exactly 200KB?',
    answer: 'PDF and JPEG encoders cannot always hit an exact byte size. KbSnap aims for the highest-quality result at or below your selected limit and shows the actual size before download.',
  },
  {
    question: 'Is my photo uploaded to a server?',
    answer: 'No. Cropping, compression, and PDF creation run locally in your browser, so your file does not leave your device.',
  },
];

const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'KbSnap JPG to PDF Converter',
  description: metadata.description,
  url: `${SITE_URL}/tools/jpg-to-pdf`,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript and Canvas API support',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'INR',
  },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
    { '@type': 'ListItem', position: 3, name: 'JPG to PDF', item: `${SITE_URL}/tools/jpg-to-pdf` },
  ],
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

export default function JpgToPdfPage() {
  return (
    <main>
      {[webApplicationSchema, breadcrumbSchema, faqSchema].map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <section className="border-b border-gray-200 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4">
          <nav className="mb-5 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/tools">Tools</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span>JPG to PDF</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">
            JPG to PDF Converter — Compress to 200KB or Custom Size
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Choose a maximum file size, crop the image, and download a single-page PDF prepared for government forms and exam applications. No signup or server upload.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-8 sm:py-12" aria-label="JPG to PDF conversion tool">
        <div className="mx-auto max-w-5xl px-4">
          <SingleDocumentTool
            initialTarget={{ width: 1200, height: 1600, targetKB: 200 }}
            quickTargets={[100, 200, 500]}
            preserveOriginalDimensions
            outputFormat="pdf"
            downloadName="kbsnap-converted"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">How the JPG to PDF converter works</h2>
          <ol className="mt-5 space-y-4 text-gray-700">
            <li><strong>1. Upload:</strong> choose a JPG, PNG, HEIC, or WebP image.</li>
            <li><strong>2. Set the limit:</strong> select 100KB, 200KB, 500KB, or enter a custom maximum.</li>
            <li><strong>3. Adjust:</strong> crop, rotate, or change the output dimensions when the form requires specific pixels.</li>
            <li><strong>4. Download:</strong> verify the actual PDF size before submitting.</li>
          </ol>
        </div>
        <div className="border-l-4 border-amber-500 bg-amber-50 p-6">
          <h2 className="text-xl font-bold text-amber-950">One image, one page</h2>
          <p className="mt-3 leading-7 text-amber-900">
            This tool embeds a single photo or scanned document into a single-page PDF sized to your chosen pixel dimensions. It does not merge multiple images or pages.
          </p>
        </div>
      </section>

      <section className="border-y border-gray-200 bg-gray-50 py-12">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-2xl font-bold">Frequently asked questions</h2>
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
    </main>
  );
}

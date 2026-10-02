import type { Metadata } from 'next';
import Link from 'next/link';
import PdfCompressorTool from '@/components/PdfCompressorTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import { SITE_URL } from '@/lib/site';
import { COMPRESS_PDF_GUIDE } from '@/data/compressPdfGuide';

export const metadata: Metadata = {
  title: 'Compress PDF Online Free — No Upload | KbSnap',
  description: 'Reduce PDF file size directly in your browser. Your file stays on your device. Compress a PDF to 50KB, 100KB, 200KB, 300KB, 500KB, or a custom target.',
  keywords: [
    'compress pdf',
    'compress pdf online',
    'reduce pdf size',
    'compress pdf to 100kb',
    'compress pdf to 200kb',
    'compress pdf for exam form',
    'reduce pdf size for online application',
  ],
  alternates: {
    canonical: '/tools/compress-pdf',
  },
  openGraph: {
    images: ['/kbsnap-social.png'],
    title: 'Compress PDF Online Free — No Upload | KbSnap',
    description: 'Reduce PDF file size directly in your browser. Your file stays on your device.',
    type: 'website',
    url: '/tools/compress-pdf',
  },
};

const faqItems = [
  {
    question: 'Is this PDF compressor free?',
    answer: 'Yes. Compression runs entirely in your browser and is free to use with no signup.',
  },
  {
    question: 'Are my files uploaded to a server?',
    answer: 'No. Your PDF is read, compressed, and rebuilt locally in your browser. It is never sent to KbSnap or any other server.',
  },
  {
    question: 'Can I compress a PDF to exactly 100KB?',
    answer: 'KbSnap targets your chosen size on a best-effort basis. Very text-heavy or high-page-count PDFs may not reach an exact target — the actual size is always shown before download.',
  },
  {
    question: 'Does PDF compression reduce quality?',
    answer: 'KbSnap first compresses only the images inside your PDF, so text stays sharp and selectable. If the target is still too small, pages are converted into compressed images; text then looks the same but can no longer be selected.',
  },
  {
    question: 'Does the tool work on mobile?',
    answer: 'Yes. Tap to upload works on Android and iPhone browsers without needing drag-and-drop.',
  },
];

const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'KbSnap PDF Compressor',
  description: metadata.description,
  url: `${SITE_URL}/tools/compress-pdf`,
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
    { '@type': 'ListItem', position: 3, name: 'Compress PDF', item: `${SITE_URL}/tools/compress-pdf` },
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

export default function CompressPdfPage() {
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
            <span>Compress PDF</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">
            Compress PDF Online Free
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Reduce PDF file size directly in your browser. Your file stays on your device — nothing
            is uploaded to KbSnap.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-8 sm:py-12" aria-label="PDF compression tool">
        <div className="mx-auto max-w-5xl px-4">
          <PdfCompressorTool />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">How to compress a PDF</h2>
          <ol className="mt-5 space-y-4 text-gray-700">
            <li><strong>1. Select your PDF:</strong> tap to upload or drag and drop.</li>
            <li><strong>2. Choose a target size:</strong> 100KB, 200KB, 300KB, or a custom limit.</li>
            <li><strong>3. Process the file:</strong> watch page-by-page progress in your browser.</li>
            <li><strong>4. Download:</strong> check the actual compressed size before saving.</li>
          </ol>
          <p className="mt-6 text-sm text-gray-600">
            Need to reduce a certificate PDF before uploading? This tool works well for exam and
            government application forms with strict size limits.
          </p>
        </div>
        <div className="border-l-4 border-amber-500 bg-amber-50 p-6">
          <h2 className="text-xl font-bold text-amber-950">Text stays selectable when possible</h2>
          <p className="mt-3 leading-7 text-amber-900">
            KbSnap first shrinks the photos and scans embedded in your PDF and leaves text untouched.
            Only if that cannot reach your target are pages converted into images — the result tells you
            which method was used. Check the official
            application instructions for the file size and format your portal requires.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12" data-testid="compress-pdf-guide">
        {COMPRESS_PDF_GUIDE.map((section) => (
          <div key={section.heading} className="mt-8 first:mt-0">
            <h2 className="text-2xl font-bold">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="mt-4 max-w-3xl leading-7 text-gray-700">
                {paragraph}
              </p>
            ))}
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12">
        <h2 className="text-2xl font-bold">Compress PDF to a specific size</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          {[50, 100, 200, 300, 500].map((kb) => (
            <Link
              key={kb}
              href={`/tools/compress-pdf-to-${kb}kb`}
              className="border border-gray-200 bg-white px-4 py-2 font-semibold text-blue-700 hover:border-blue-500"
            >
              Compress PDF to {kb}KB
            </Link>
          ))}
        </div>
        <h2 className="mt-10 text-2xl font-bold">Related tools</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Link href="/tools/compress-pdf-to-100kb" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Compress PDF to 100KB →</span>
            <p className="mt-2 text-sm text-gray-600">For certificates and marksheets with a strict 100KB limit.</p>
          </Link>
          <Link href="/tools/compress-pdf-to-200kb" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Compress PDF to 200KB →</span>
            <p className="mt-2 text-sm text-gray-600">For multi-page documents with a 200KB cap.</p>
          </Link>
          <Link href="/tools/jpg-to-pdf" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">JPG to PDF Converter →</span>
            <p className="mt-2 text-sm text-gray-600">Combine photos or scans into one PDF, under 100KB, 200KB, or any size.</p>
          </Link>
          <Link href="/tools/merge-pdf" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Merge PDF →</span>
            <p className="mt-2 text-sm text-gray-600">Combine several certificates into one PDF, optionally under 200KB.</p>
          </Link>
          <Link href="/tools/resize-image-to-kb" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Resize Image to KB →</span>
            <p className="mt-2 text-sm text-gray-600">Need a passport-size photo instead? Resize and compress it here.</p>
          </Link>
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
      <ToolGuides slugs={['compress-pdf-for-online-application', 'scan-documents-with-phone', 'bank-exam-document-upload']} />
    </main>
  );
}

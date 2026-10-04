import type { Metadata } from 'next';
import Link from 'next/link';
import SplitPdfTool from '@/components/SplitPdfTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';

const TITLE = 'Split PDF Online Free — Extract Pages, No Upload | KbSnap';
const DESCRIPTION =
  'Split a PDF into separate files or extract just the pages you need — by page, by range or every N pages. Lossless, runs in your browser, nothing uploaded.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['split pdf', 'extract pages from pdf', 'split pdf online', 'separate pdf pages', 'remove pages from pdf', 'split pdf into multiple files'],
  alternates: { canonical: '/tools/split-pdf' },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', url: '/tools/split-pdf', images: ['/kbsnap-social.png'] },
};

const faqItems = [
  {
    question: 'Is my PDF uploaded?',
    answer: 'No. The PDF is split by your browser on your device and never sent to KbSnap or anyone else.',
  },
  {
    question: 'How do I extract a few pages from a PDF?',
    answer: 'Choose “Extract pages”, type the pages such as 2-4, 7, and press Split. You get one PDF with only those pages.',
  },
  {
    question: 'Can I remove pages from a PDF?',
    answer: 'Yes — extract the pages you want to keep. For example, to drop page 3 of a 5-page PDF, extract 1-2, 4-5.',
  },
  {
    question: 'Does splitting reduce quality?',
    answer: 'No. Pages are copied exactly, so text, images and links stay as they were.',
  },
  {
    question: 'Can I split every page into its own file?',
    answer: 'Yes. Choose “Every page”, then download the files one by one or together as a ZIP.',
  },
  {
    question: 'Does it work with password-protected PDFs?',
    answer: 'No. Remove the password in your PDF viewer, save a copy, and add that instead.',
  },
];

const schemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'KbSnap Split PDF',
    description: DESCRIPTION,
    url: `${SITE_URL}/tools/split-pdf`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
      { '@type': 'ListItem', position: 3, name: 'Split PDF', item: `${SITE_URL}/tools/split-pdf` },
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

const related = [
  { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Put pages from several PDFs back together.' },
  { href: '/tools/compress-pdf', label: 'Compress PDF', description: 'Make the split files smaller for uploads.' },
  { href: '/tools/pdf-to-jpg', label: 'PDF to JPG', description: 'Need images instead of PDFs?' },
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Turn photos into a PDF.' },
  { href: '/tools/organize-pdf', label: 'Organize PDF', description: 'Reorder, remove or rotate pages in one PDF.' },
];

export default function SplitPdfPage() {
  return (
    <main>
      {schemas.map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <section className="border-b border-gray-200 bg-white py-8 sm:py-12">
        <div className="mx-auto max-w-5xl px-4">
          <nav className="mb-4 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/tools">Tools</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span>Split PDF</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">Split PDF &amp; Extract Pages — Free, No Upload</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Keep only the pages you need, save every page separately, or cut a long PDF into parts. Pages are copied
            without any quality loss.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label="Split PDF tool">
        <div className="mx-auto max-w-5xl px-4">
          <SplitPdfTool />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:py-14">
        <div>
          <h2 className="text-2xl font-bold">How to split a PDF</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            <li>Choose your PDF.</li>
            <li>Pick Extract pages, Every page, Custom ranges or Every N pages.</li>
            <li>Type the pages or ranges, and check how many files will be created.</li>
            <li>Press Split and download the PDFs or a ZIP.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Common uses</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            <li>Upload only the marksheet page from a combined certificate PDF.</li>
            <li>Separate Aadhaar front and back into two files for a form.</li>
            <li>Remove blank or extra pages before submitting.</li>
            <li>Break a large scan into parts that fit a portal’s size limit.</li>
          </ul>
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

      <section className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="text-2xl font-bold">Related tools</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {related.map((link) => (
            <RelatedToolLink
              key={link.href}
              href={link.href}
              from="split-pdf"
              className="block border border-gray-200 bg-white p-5 hover:border-blue-500"
            >
              <span className="font-semibold text-blue-700">{link.label} →</span>
              <p className="mt-2 text-sm text-gray-600">{link.description}</p>
            </RelatedToolLink>
          ))}
        </div>
      </section>
      <ToolGuides slugs={['compress-pdf-for-online-application', 'scan-documents-with-phone']} />
    </main>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import PdfToJpgTool from '@/components/PdfToJpgTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';

const TITLE = 'PDF to JPG Converter Online Free — High Quality, No Upload | KbSnap';
const DESCRIPTION =
  'Convert PDF pages to JPG or PNG images at 72, 150 or 300 DPI. Choose pages, set a KB limit per image, and download as ZIP. Runs in your browser — nothing uploaded.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['pdf to jpg', 'pdf to jpg converter', 'convert pdf to jpg', 'pdf to image', 'pdf to png', 'pdf to jpg high quality'],
  alternates: { canonical: '/tools/pdf-to-jpg' },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', url: '/tools/pdf-to-jpg', images: ['/kbsnap-social.png'] },
};

const faqItems = [
  {
    question: 'Is my PDF uploaded to a server?',
    answer: 'No. Pages are rendered and saved as images by your browser on your device. KbSnap never receives the file.',
  },
  {
    question: 'Which resolution (DPI) should I pick?',
    answer:
      '150 DPI suits most online forms and sharing. Choose 300 DPI for printing or very small text, and 72 DPI when you need the smallest files.',
  },
  {
    question: 'Can I convert only some pages?',
    answer: 'Yes. Choose “Choose pages” and type pages or ranges, for example 1-3, 5.',
  },
  {
    question: 'Can I make each JPG smaller than 100KB?',
    answer:
      'Yes. Pick a maximum size per image. KbSnap lowers JPEG quality first and reduces pixels only if a page still does not fit.',
  },
  {
    question: 'JPG or PNG?',
    answer: 'JPG is much smaller and accepted everywhere. PNG is lossless and best for crisp diagrams, but files are larger.',
  },
  {
    question: 'Does it work on password-protected PDFs?',
    answer: 'No. Remove the password in your PDF viewer, save a copy, then add it again.',
  },
];

const schemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'KbSnap PDF to JPG Converter',
    description: DESCRIPTION,
    url: `${SITE_URL}/tools/pdf-to-jpg`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript and Canvas API support',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
      { '@type': 'ListItem', position: 3, name: 'PDF to JPG', item: `${SITE_URL}/tools/pdf-to-jpg` },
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
  { href: '/tools/pdf-to-jpg-under-100kb', label: 'PDF to JPG under 100KB', description: 'Small JPGs for image-only upload slots.' },
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Go the other way: turn images into a PDF.' },
  { href: '/tools/compress-pdf', label: 'Compress PDF', description: 'Keep it as a PDF, just smaller.' },
  { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Combine several PDFs into one.' },
  { href: '/tools/pdf-to-png', label: 'PDF to PNG', description: 'Lossless images for diagrams and slides.' },
];

export default function PdfToJpgPage() {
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
            <span>PDF to JPG</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">PDF to JPG Converter — Free, No Upload</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Turn every page — or just the pages you pick — into a JPG or PNG image. Choose the resolution, set a KB
            limit if your form needs one, and download the images one by one or as a ZIP.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label="PDF to JPG tool">
        <div className="mx-auto max-w-5xl px-4">
          <PdfToJpgTool />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:py-14">
        <div>
          <h2 className="text-2xl font-bold">How to convert PDF to JPG</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            <li>Choose your PDF.</li>
            <li>Keep All pages, or type the pages you need.</li>
            <li>Pick the resolution, format and an optional size limit.</li>
            <li>Press Convert and download the images or the ZIP.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Common uses</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            <li>Uploading a DigiLocker certificate to a portal that only accepts JPG.</li>
            <li>Sharing one page of a PDF on WhatsApp.</li>
            <li>Adding PDF pages to slides or documents as pictures.</li>
            <li>Printing a single page as a photo at 300 DPI.</li>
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
              from="pdf-to-jpg"
              className="block border border-gray-200 bg-white p-5 hover:border-blue-500"
            >
              <span className="font-semibold text-blue-700">{link.label} →</span>
              <p className="mt-2 text-sm text-gray-600">{link.description}</p>
            </RelatedToolLink>
          ))}
        </div>
      </section>
      <ToolGuides slugs={['compress-pdf-for-online-application', 'kb-pixels-dpi-explained']} />
    </main>
  );
}

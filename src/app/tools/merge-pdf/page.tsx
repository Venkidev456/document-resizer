import type { Metadata } from 'next';
import Link from 'next/link';
import MergePdfTool from '@/components/MergePdfTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';
import { MERGE_PDF_PRESETS } from '@/lib/sizePreset';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/merge-pdf'];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['merge pdf', 'combine pdf', 'merge pdf online', 'join pdf files', 'merge pdf and jpg', 'combine certificates into one pdf'],
  alternates: { canonical: '/tools/merge-pdf' },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', url: '/tools/merge-pdf', images: ['/kbsnap-social.png'] },
};

const faqItems = [
  {
    question: 'Are my PDFs uploaded to a server?',
    answer:
      'No. Files are read and merged by your browser on your device, so certificates, bank statements and ID proofs never leave your phone or computer.',
  },
  {
    question: 'Does merging reduce quality?',
    answer:
      'PDF pages are copied exactly as they are, so text stays sharp and selectable. Photos are saved as high-quality JPEG pages. Only if you choose a size limit and the merged file is too big are pages re-rendered as compressed images.',
  },
  {
    question: 'Can I combine JPG photos and PDFs together?',
    answer: 'Yes. Each photo becomes one A4 page, placed wherever you put it in the list.',
  },
  {
    question: 'How do I change the page order?',
    answer: 'Use the up and down arrows next to each file, drag a row with the mouse, or drag the grip handle on a touch screen. Files are merged top to bottom.',
  },
  {
    question: 'Why can’t I add a password-protected PDF?',
    answer:
      'Encrypted PDFs can’t be read without the password. Open the file in your PDF viewer, save a copy without a password, then add it again.',
  },
  {
    question: 'How many files can I merge?',
    answer: 'Up to 20 files and 300 pages at a time. Size limits can be applied to merged files of up to 60 pages.',
  },
];

const schemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'KbSnap Merge PDF',
    description: DESCRIPTION,
    url: `${SITE_URL}/tools/merge-pdf`,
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
      { '@type': 'ListItem', position: 3, name: 'Merge PDF', item: `${SITE_URL}/tools/merge-pdf` },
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
  { href: '/tools/compress-pdf', label: 'Compress PDF', description: 'Shrink a single PDF to 50KB–500KB.' },
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Only photos? Turn them into a PDF with page options.' },
  { href: '/tools/image-compressor', label: 'Image Compressor', description: 'Make document photos smaller before merging.' },
  { href: '/tools/split-pdf', label: 'Split PDF', description: 'Take pages out of a PDF instead.' },
  { href: '/tools/add-page-numbers', label: 'Add Page Numbers', description: 'Number the pages of the merged PDF.' },
  { href: '/tools/organize-pdf', label: 'Organize PDF', description: 'Reorder or rotate pages before finalizing the combined file.' },
];

export default function MergePdfPage() {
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
            <Link href="/">Home</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <Link href="/tools">Tools</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span>Merge PDF</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">Merge PDF Files Online — Free, No Upload</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Combine PDFs and document photos into one PDF, in the order you choose. PDF pages are copied
            unchanged, and you can set a size limit when a portal needs one small file.
          </p>
        </div>
      </section>

      <section id="tool" className="scroll-mt-4 bg-gray-100 py-6 sm:py-10" aria-label="Merge PDF tool">
        <div className="mx-auto max-w-5xl px-4">
          <MergePdfTool urlPreset={MERGE_PDF_PRESETS} />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:py-14">
        <div>
          <h2 className="text-2xl font-bold">How to merge PDF files</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            <li>Choose two or more PDFs or images.</li>
            <li>Arrange them with the arrows — the top file comes first.</li>
            <li>Optionally pick a maximum size such as 200KB.</li>
            <li>Press Merge and download your combined PDF.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Common uses</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            <li>All 10th/12th and degree marksheets in one upload for a job application.</li>
            <li>Aadhaar front and back, or ID and address proof, as a single PDF.</li>
            <li>Salary slips or bank statements for a loan application.</li>
            <li>Assignment pages photographed on a phone, submitted as one file.</li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-10" data-testid="merge-pdf-one-or-separate">
        <h2 className="text-2xl font-bold">One combined PDF or separate files?</h2>
        <p className="mt-4 max-w-3xl leading-7 text-gray-700">
          The answer changes how much room each page gets. Five one-page documents uploaded separately can each use
          the full limit. The same five pages merged into one{' '}
          <Link href="/tools/merge-pdf?size=200#tool" className="font-semibold text-blue-700 underline">200KB PDF</Link>{' '}
          share it, about 40KB each: still readable, but with far less margin for faint stamps or handwriting.
        </p>
        <p className="mt-4 max-w-3xl leading-7 text-gray-700">
          So read the upload section of the form first. If it shows a separate slot for each document, compress each
          file on its own. If it has a single slot for several documents, merge them in the order the form lists, then
          apply the limit once. KbSnap merges without loss first and compresses only when the merged file is over the
          limit, and it shows the final size before you download.
        </p>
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
              from="merge-pdf"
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

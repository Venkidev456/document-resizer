import type { Metadata } from 'next';
import Link from 'next/link';
import SplitPdfTool from '@/components/SplitPdfTool';
import TrustBlock from '@/components/TrustBlock';
import ToolArticle, { type ArticleSection } from '@/components/ToolArticle';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/split-pdf'];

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
    '@type': 'SoftwareApplication',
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

const ARTICLE: ArticleSection[] = [
  {
    heading: 'How splitting works',
    paragraphs: [
      'KbSnap reads the page list of your PDF and copies the pages you choose into one or more new PDF files. Pages are copied exactly as they are stored, without being turned into images, so text stays sharp and selectable and links keep working. Each new file is named after the pages it contains, so a part holding pages 2 to 4 and page 7 is easy to tell apart from the others.',
      'One split can create up to 200 files. A single result downloads as a PDF; several results can be downloaded one by one or together as a ZIP. Everything happens in your browser, so the original document is never uploaded.',
    ],
  },
  {
    heading: 'Choosing a split mode',
    paragraphs: [
      'The four modes cover most jobs. Here is what each one produces from the same 30-page PDF.',
    ],
    table: {
      headers: ['Mode', 'You type', 'Result from a 30-page PDF'],
      rows: [
        ['Extract pages', '2-4, 7', '1 PDF with 4 pages (2, 3, 4 and 7)'],
        ['Every page', 'nothing', '30 PDFs of 1 page each'],
        ['Custom ranges', '1-10, 11-20, 21-30', '3 PDFs of 10 pages each'],
        ['Every N pages', '4', '8 PDFs: seven of 4 pages and a last one of 2 pages'],
      ],
      caption: 'The tool shows how many files will be created before you press Split, so you can correct a typo in the ranges first.',
    },
  },
  {
    heading: 'When splitting helps',
    paragraphs: [
      'Upload forms often ask for one specific document, such as a single marksheet, while your scanner app saved every certificate into one long PDF. Extract only the page the form wants instead of rescanning.',
      'Splitting also helps with per-file size limits. In a scanned PDF almost all of the size comes from the page images, so the size is spread roughly evenly across pages: a 12-page scan of 6MB averages about 0.5MB per page, and splitting it every 4 pages gives files of roughly 2MB each. Check the size shown for each part before uploading.',
    ],
  },
  {
    heading: 'What to watch out for',
    paragraphs: [
      'The parts do not always add up to the original size. Fonts and images shared by several pages are copied into every part that uses them, so with a text-heavy PDF even a single page can be a large share of the whole file. If a part is still too big, run it through Compress PDF afterwards; splitting itself never lowers image quality to save space.',
      'Bookmarks and fillable form fields are not carried into the new files. Password-protected PDFs need to be unlocked in your PDF viewer first. If you only want to remove a few pages and keep everything else in one file, Extract pages with the pages you want to keep is quicker than splitting and merging again.',
    ],
  },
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
            <Link href="/">Home</Link>
            <span aria-hidden="true" className="mx-2">/</span>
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

      <ToolArticle sections={ARTICLE} />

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

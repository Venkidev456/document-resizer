import type { Metadata } from 'next';
import Link from 'next/link';
import PageNumbersTool from '@/components/PageNumbersTool';
import TrustBlock from '@/components/TrustBlock';
import ToolArticle, { type ArticleSection } from '@/components/ToolArticle';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/add-page-numbers'];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['add page numbers to pdf', 'number pdf pages', 'pdf page numbering', 'insert page numbers in pdf', 'page numbers pdf online'],
  alternates: { canonical: '/tools/add-page-numbers' },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', url: '/tools/add-page-numbers', images: ['/kbsnap-social.png'] },
};

const faqItems = [
  {
    question: 'Is my PDF uploaded?',
    answer: 'No. The numbers are added by your browser on your device and the PDF is never sent to KbSnap or anyone else.',
  },
  {
    question: 'Can I skip the cover page?',
    answer: 'Yes. Tick “Don’t number the first page” and numbering starts on page 2, beginning with your chosen start number.',
  },
  {
    question: 'Can I start from a number other than 1?',
    answer: 'Yes. Set Start at to any number from 0 to 9999, for example to continue from an earlier document.',
  },
  {
    question: 'Does adding numbers change the rest of the page?',
    answer: 'No. Only the number is drawn on top; text, images and links stay as they were and text stays selectable.',
  },
  {
    question: 'Will numbers be upright on landscape or rotated pages?',
    answer: 'Yes. The position is worked out from the page as it is displayed, so numbers sit upright in the corner you chose.',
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
    name: 'KbSnap Add Page Numbers',
    description: DESCRIPTION,
    url: `${SITE_URL}/tools/add-page-numbers`,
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
      { '@type': 'ListItem', position: 3, name: 'Add Page Numbers', item: `${SITE_URL}/tools/add-page-numbers` },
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
  { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Combine files before numbering them.' },
  { href: '/tools/organize-pdf', label: 'Organize PDF', description: 'Put pages in order first.' },
  { href: '/tools/compress-pdf', label: 'Compress PDF', description: 'Make the numbered PDF smaller.' },
  { href: '/tools/split-pdf', label: 'Split PDF', description: 'Extract only the pages you need.' },
];

const ARTICLE: ArticleSection[] = [
  {
    heading: 'How page numbers are added',
    paragraphs: [
      'KbSnap opens your PDF in the browser and writes each number onto its page as real text in black Helvetica, leaving the existing content untouched. Because it is real text, the numbers stay sharp at any zoom and can be selected and searched like the rest of the document.',
      "The number sits a fixed distance from the edges: 4% of the page's shorter side, and never less than 18 points. On an A4 page that is about 8.4 mm from the edge. The position is worked out from the page as it is displayed, so landscape and rotated pages get an upright number in the corner you picked.",
    ],
  },
  {
    heading: 'Page number formats at a glance',
    paragraphs: [
      'Choose the style that suits the document. This is what the third page of a 10-page PDF shows with each one.',
    ],
    table: {
      headers: ['Style', 'Page 3 of a 10-page PDF shows'],
      rows: [
        ['1', '3'],
        ['Page 1', 'Page 3'],
        ['1 / 10', '3 / 10'],
        ['Page 1 of 10', 'Page 3 of 10'],
      ],
      caption: 'Sizes: Small is 10 pt (about 3.5 mm), Medium is 12 pt (about 4.2 mm) and Large is 16 pt (about 5.6 mm).',
    },
  },
  {
    heading: 'A worked example: cover pages and continued numbering',
    paragraphs: [
      'Say a 12-page project report has a cover. Tick “Don’t number the first page”, keep Start at 1 and pick the “Page 1 of 10” style. The cover stays blank, page 2 shows “Page 1 of 11” and the last page shows “Page 11 of 11”, because only 11 pages are numbered.',
      'If an appendix is in a separate 8-page PDF, set Start at to 12 for that file. Its pages run from “Page 12 of 19” to “Page 19 of 19”, so the two files read as one continuous document when printed together.',
    ],
  },
  {
    heading: 'When to use it, and what to watch out for',
    paragraphs: [
      'Numbers help most on documents someone else has to read or refer to: a report or thesis for submission, a set of certificates merged into one file, or a long print-out that must stay in order. Add them as the last step, after merging, organizing and rotating, so the numbering matches the final page order.',
      'Check the preview before downloading. Scans that run right to the edge, or pages that already have a footer, can put the new number on top of existing text; pick a different corner if that happens. Black numbers are hard to read on very dark pages, and pages that already carry printed numbers will end up with two. The numbers become part of the PDF, so keep your original file in case you need a version without them.',
    ],
  },
];

export default function AddPageNumbersPage() {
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
            <span>Add Page Numbers</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">Add Page Numbers to a PDF — Free, No Upload</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Number the pages of a project report, thesis or application bundle. Pick where the numbers go and how they look; the rest of each page is left untouched.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label="Add Page Numbers tool">
        <div className="mx-auto max-w-5xl px-4">
          <PageNumbersTool />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:py-14">
        <div>
          <h2 className="text-2xl font-bold">How to add page numbers</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            <li>Choose your PDF.</li>
            <li>Pick a position, a style such as “Page 1 of 10”, and the number to start from.</li>
            <li>Tick “Don’t number the first page” if your PDF has a cover.</li>
            <li>Press Add page numbers and download or share the PDF.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Common uses</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            <li>Number a project report or thesis before submission.</li>
            <li>Add “Page 1 of N” to a set of documents for an application.</li>
            <li>Number pages after merging several scans into one PDF.</li>
            <li>Continue numbering from a previous file by changing the start number.</li>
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
              from="add-page-numbers"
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

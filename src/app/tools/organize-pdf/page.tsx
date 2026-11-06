import type { Metadata } from 'next';
import Link from 'next/link';
import OrganizePdfTool from '@/components/OrganizePdfTool';
import TrustBlock from '@/components/TrustBlock';
import ToolArticle, { type ArticleSection } from '@/components/ToolArticle';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/organize-pdf'];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['organize pdf', 'reorder pdf pages', 'delete pdf pages', 'rearrange pdf pages', 'remove page from pdf', 'sort pdf pages'],
  alternates: { canonical: '/tools/organize-pdf' },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', url: '/tools/organize-pdf', images: ['/kbsnap-social.png'] },
};

const faqItems = [
  {
    question: 'Is my PDF uploaded?',
    answer: 'No. Pages are rearranged by your browser on your device and the PDF is never sent to KbSnap or anyone else.',
  },
  {
    question: 'How do I delete a page from a PDF?',
    answer: 'Press the bin under the page. It is greyed out and left out of the saved PDF; press the button again to bring it back.',
  },
  {
    question: 'How do I change the page order?',
    answer: 'Use the left and right arrows under a page to move it earlier or later. Reverse page order flips the whole document.',
  },
  {
    question: 'Does organizing reduce quality?',
    answer: 'No. Pages are copied as they are, so text, images and links stay exactly the same.',
  },
  {
    question: 'Is there a page limit?',
    answer: 'You can organize PDFs up to 50MB. Previews are shown for the first 150 pages so long files don’t slow your phone down.',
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
    name: 'KbSnap Organize PDF',
    description: DESCRIPTION,
    url: `${SITE_URL}/tools/organize-pdf`,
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
      { '@type': 'ListItem', position: 3, name: 'Organize PDF', item: `${SITE_URL}/tools/organize-pdf` },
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
  { href: '/tools/split-pdf', label: 'Split PDF', description: 'Save pages as separate files.' },
  { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Combine several PDFs first.' },
  { href: '/tools/rotate-pdf', label: 'Rotate PDF', description: 'Only need to turn pages?' },
  { href: '/tools/add-page-numbers', label: 'Add Page Numbers', description: 'Number the pages after reordering.' },
];

const ARTICLE: ArticleSection[] = [
  {
    heading: 'How organizing works',
    paragraphs: [
      'When you add a PDF, your browser draws a small preview of each page. Moving, deleting and rotating pages only changes a list of instructions on screen, so you can undo anything until you save: deleted pages stay greyed out and come back with one press.',
      'When you press Save PDF, KbSnap copies the pages you kept into a new PDF in the new order, applying any quarter turns you chose. Pages are copied as they are stored rather than redrawn, so there is no quality loss and nothing is uploaded.',
    ],
  },
  {
    heading: 'Common problems and the fix for each',
    paragraphs: [
      'Most messy scans fall into one of these patterns.',
    ],
    table: {
      headers: ['Problem', 'What you see', 'Fix', 'Result'],
      rows: [
        ['Back-to-front scan', 'Pages run 8, 7, 6 … 1', 'Reverse page order', 'Pages run 1, 2, 3 … 8'],
        ['Blank backs from double-sided scanning', '10 one-sided sheets give 20 pages; pages 2, 4, 6 … 20 are blank', 'Press the bin under each blank page', '10 pages, with no blanks'],
        ['One page out of place', 'Page 5 should come first', 'Press the left arrow under it four times', 'Page 5 moves to the front'],
        ['A sideways page', 'Page 3 reads bottom to top', 'Rotate page 3 right', 'Every page reads upright'],
      ],
      caption: 'The page number under each preview is its position in the original file, so you can always see where a page came from.',
    },
  },
  {
    heading: 'When to organize before uploading',
    paragraphs: [
      'Application portals often state the order in which documents should appear in a single PDF, for example identity proof first and address proof after it. Reordering here is much quicker than rescanning every sheet in the right order.',
      'It is also worth a quick pass whenever a scanner app or a merge has produced a long document: removing blank and duplicate pages makes the file shorter for the person reading it, and the PDF gets smaller by the size of the pages you removed.',
    ],
  },
  {
    heading: 'What to watch out for',
    paragraphs: [
      'Deleting pages reduces the file size only by what those pages held themselves. Fonts and images shared with pages you kept stay in the file, so removing two pages from a text-heavy PDF may save less than you expect. Use Compress PDF when you need a specific size.',
      'Bookmarks and fillable form fields are not carried over to the saved copy. Files up to 50MB can be organized, and previews are shown for the first 150 pages; for longer documents, split out the section you need first. Password-protected PDFs must be unlocked in your PDF viewer before you add them.',
    ],
  },
];

export default function OrganizePdfPage() {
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
            <span>Organize PDF</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">Organize PDF Pages — Reorder, Delete &amp; Rotate</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            See every page, move them into the right order, remove the ones you don&rsquo;t need and turn sideways scans. The saved PDF keeps full quality.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label="Organize PDF tool">
        <div className="mx-auto max-w-5xl px-4">
          <OrganizePdfTool />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:py-14">
        <div>
          <h2 className="text-2xl font-bold">How to organize a PDF</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            <li>Choose your PDF to see a preview of every page.</li>
            <li>Move pages earlier or later with the arrows, and press the bin to remove a page.</li>
            <li>Rotate any sideways page, or use Reverse page order for back-to-front scans.</li>
            <li>Press Save PDF and download or share the result.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Common uses</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            <li>Put certificate pages in the order a form asks for.</li>
            <li>Remove blank pages that a scanner added.</li>
            <li>Fix a document scanned back-to-front.</li>
            <li>Drop extra pages before uploading under a size limit.</li>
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
              from="organize-pdf"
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

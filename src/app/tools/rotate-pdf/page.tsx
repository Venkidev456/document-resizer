import type { Metadata } from 'next';
import Link from 'next/link';
import OrganizePdfTool from '@/components/OrganizePdfTool';
import TrustBlock from '@/components/TrustBlock';
import ToolArticle, { type ArticleSection } from '@/components/ToolArticle';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/rotate-pdf'];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['rotate pdf', 'rotate pdf pages', 'rotate pdf online', 'turn pdf page', 'fix sideways pdf', 'rotate scanned pdf'],
  alternates: { canonical: '/tools/rotate-pdf' },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', url: '/tools/rotate-pdf', images: ['/kbsnap-social.png'] },
};

const faqItems = [
  {
    question: 'Is my PDF uploaded?',
    answer: 'No. The pages are rotated by your browser on your device and the PDF is never sent to KbSnap or anyone else.',
  },
  {
    question: 'Is the rotation saved permanently?',
    answer: 'Yes. The new PDF stores the rotation, so it opens the right way up in any viewer and in exam or job portals.',
  },
  {
    question: 'Can I rotate just one page?',
    answer: 'Yes. Every page has its own rotate buttons. Pages you don’t touch stay exactly as they were.',
  },
  {
    question: 'Does rotating reduce quality?',
    answer: 'No. Pages are copied as they are and only their orientation changes, so text stays sharp and selectable.',
  },
  {
    question: 'Can I rotate a PDF on my phone?',
    answer: 'Yes. The tool works in mobile browsers on Android and iPhone, and you can share the finished PDF to Files, WhatsApp or email.',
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
    name: 'KbSnap Rotate PDF',
    description: DESCRIPTION,
    url: `${SITE_URL}/tools/rotate-pdf`,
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
      { '@type': 'ListItem', position: 3, name: 'Rotate PDF', item: `${SITE_URL}/tools/rotate-pdf` },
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
  { href: '/tools/organize-pdf', label: 'Organize PDF', description: 'Reorder or remove pages as well.' },
  { href: '/tools/compress-pdf', label: 'Compress PDF', description: 'Make the PDF smaller for uploads.' },
  { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Combine PDFs and photos into one file.' },
  { href: '/tools/split-pdf', label: 'Split PDF', description: 'Extract only the pages you need.' },
];

const ARTICLE: ArticleSection[] = [
  {
    heading: 'How rotating a PDF works',
    paragraphs: [
      'Every page in a PDF carries a rotation setting that viewers read when they draw the page. KbSnap changes only that setting on the pages you turn and then saves a fresh copy of the document. The text, images and vector drawings on the page are not redrawn or recompressed, so the quality is identical, text you could select before is still selectable, and the file size stays about the same.',
      'The previews you see are drawn by your browser from the PDF on your device. When you press Save rotated PDF, the new file is built in the page as well, so the document never leaves your phone or computer.',
    ],
  },
  {
    heading: 'When a quick rotation saves the day',
    paragraphs: [
      'Phone scanner apps often guess the orientation of a landscape certificate wrongly and save it on its side. Portal previews then show the page sideways, and the person checking your application has to tilt their head or download the file to read it.',
      'Double-sided scans are another common case: a single sheet fed the wrong way round comes out upside down in the middle of an otherwise correct document. Turn just that page and leave the rest alone. If every page came out sideways because the whole stack was fed in landscape, All left or All right fixes the document in one press.',
    ],
  },
  {
    heading: 'Which way to turn the page',
    paragraphs: [
      'Look at where the top of the text is pointing, then use this table to pick the button.',
    ],
    table: {
      headers: ['How the page looks now', 'Press', 'Turn applied'],
      rows: [
        ['Top of the text points left (reads bottom to top)', 'Rotate right', '90° clockwise'],
        ['Top of the text points right (reads top to bottom)', 'Rotate left', '90° anticlockwise'],
        ['Upside down', 'Rotate right twice (or left twice)', '180°'],
        ['Every page sideways in the same direction', 'All right or All left', '90° on every page'],
      ],
      caption: "A quarter turn swaps the displayed width and height: a portrait A4 page (210 × 297 mm) shows as landscape (297 × 210 mm). Pages you don't touch keep their own size and rotation.",
    },
  },
  {
    heading: 'What to watch out for',
    paragraphs: [
      'Rotation fixes orientation, not tilt. A page photographed at a slight angle will still lean after a quarter turn, so rescan it or straighten it in your scanner app before making the PDF.',
      'The rotated PDF is rebuilt from its pages, so bookmarks in the side panel and fillable form fields from the original file are not carried over. Fill in and save any form first, then rotate the finished copy. Password-protected PDFs cannot be opened; remove the password in your PDF viewer and add the unlocked copy. Previews are shown for the first 150 pages, so for very long documents use All left or All right, or split out the pages you need first.',
    ],
  },
];

export default function RotatePdfPage() {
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
            <span>Rotate PDF</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">Rotate PDF Pages — Free, No Upload</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Fix sideways or upside-down scans before you upload them. Turn single pages or the whole PDF and save the result permanently, without any quality loss.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label="Rotate PDF tool">
        <div className="mx-auto max-w-5xl px-4">
          <OrganizePdfTool variant="rotate" />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:py-14">
        <div>
          <h2 className="text-2xl font-bold">How to rotate a PDF</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            <li>Choose your PDF.</li>
            <li>Use the arrows under a page to turn it left or right, or press All left / All right.</li>
            <li>Check the previews, then press Save rotated PDF.</li>
            <li>Download the PDF or share it straight from your phone.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Common uses</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            <li>Fix a certificate that was scanned sideways.</li>
            <li>Turn a landscape mark sheet so it reads upright in a portal preview.</li>
            <li>Correct an upside-down page in a phone scan.</li>
            <li>Rotate a whole PDF before printing or emailing it.</li>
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
              from="rotate-pdf"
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

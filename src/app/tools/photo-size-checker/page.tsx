import type { Metadata } from 'next';
import Link from 'next/link';
import PhotoSizeCheckerTool from '@/components/PhotoSizeCheckerTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { getCheckPresets } from '@/data/uploadCheckPresets';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/photo-size-checker'];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'photo size checker',
    'check photo size in kb',
    'image size checker',
    'signature size checker',
    'check photo pixel size online',
    'exam photo checker',
  ],
  alternates: { canonical: '/tools/photo-size-checker' },
  openGraph: {
    images: ['/kbsnap-social.png'],
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: '/tools/photo-size-checker',
  },
};

const checksExplained = [
  {
    heading: 'Is it really a JPG?',
    text: 'Renaming photo.png to photo.jpg changes only the name. The checker reads the first bytes of the file, which say what it really is, the way a strict portal does. iPhone HEIC photos and WebP images saved from a browser are caught here too.',
  },
  {
    heading: 'Is the size inside the KB range?',
    text: 'Both ends of the range count: a 9KB signature fails a 10–20KB rule just like a 25KB one. Some portals treat a kilobyte as 1,000 bytes and others as 1,024, so a file that only passes one of the two readings is flagged as borderline.',
  },
  {
    heading: 'Are the pixels right?',
    text: 'If your form gives a pixel size, enter it. The checker reads the pixel size stored in the file and tells you whether it matches, has the same shape at a different size, or has a different shape that needs cropping.',
  },
  {
    heading: 'Is it stored sideways?',
    text: 'Phones often save a photo sideways and add a note telling viewers to turn it. Your gallery follows the note, but some portals ignore it and show the photo on its side. The checker spots files that depend on that note.',
  },
  {
    heading: 'Does the signature fill its box?',
    text: 'For signatures, the checker measures how much of the image the ink spans. A small signature in a wide white box becomes hard to read once the portal shrinks it, so it suggests cropping closer when the ink covers too little.',
  },
];

const faqItems = [
  {
    question: 'How do I check the size of a photo in KB?',
    answer: 'Choose the photo above. The checker shows its size in KB straight away. Enter the minimum and maximum from your form to see whether it is inside the range.',
  },
  {
    question: 'Why does my portal say "invalid format" when my file ends in .jpg?',
    answer: 'The file is probably a PNG, WebP or HEIC image that was renamed. The name says JPG but the contents do not. The checker reads the contents and links to the right converter.',
  },
  {
    question: 'Is 50KB the same as 50,000 bytes?',
    answer: 'It depends on the portal. Some count 1KB as 1,024 bytes (51,200 bytes for 50KB), others as 1,000 (50,000 bytes). Files that fall between the two are flagged so you can aim a little lower.',
  },
  {
    question: 'Which exams can I check against?',
    answer: 'The list only includes exams KbSnap has checked against the official notice, and it shows that rule and links to the notice. For any other exam, choose "The numbers on my form" and type the limits from your own notification.',
  },
  {
    question: 'Does a pass here guarantee the portal will accept my photo?',
    answer: 'No. The checker covers the file itself: format, size, pixels, rotation and signature fill. A person may still check things a tool cannot, such as background colour, whether your face is clear, or whether the photo is recent.',
  },
  {
    question: 'Is my photo uploaded anywhere?',
    answer: 'No. The file is read by your browser on your device. KbSnap never receives it.',
  },
];

const schemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'KbSnap Photo Size Checker',
    description: DESCRIPTION,
    url: `${SITE_URL}/tools/photo-size-checker`,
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
      { '@type': 'ListItem', position: 3, name: 'Photo Size Checker', item: `${SITE_URL}/tools/photo-size-checker` },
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
  { href: '/tools/resize-image-to-kb', label: 'Resize Image in KB', description: 'Fix the size: crop to exact pixels and a KB range.' },
  { href: '/tools/signature-resize', label: 'Signature Resizer', description: 'Clean the paper and crop the signature closer.' },
  { href: '/tools/heic-to-jpg', label: 'HEIC to JPG', description: 'Turn iPhone photos into real JPGs.' },
  { href: '/tools/png-to-jpg', label: 'PNG to JPG', description: 'Convert screenshots and PNG scans.' },
];

export default function PhotoSizeCheckerPage() {
  const presets = getCheckPresets();

  return (
    <main>
      {schemas.map((schema) => (
        <script key={schema['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <section className="border-b border-gray-200 bg-white py-8 sm:py-12">
        <div className="mx-auto max-w-5xl px-4">
          <nav className="mb-4 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/tools">Tools</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span>Photo Size Checker</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">Will My Photo Be Accepted? Check It Before You Upload</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Already made your photo or signature? Check it against the limits on your form before you upload: whether it
            is really a JPG, its size in KB, its pixel size, whether it is stored sideways, and whether a signature fills
            its box. Each problem links to the tool that fixes it.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label="Photo size checker">
        <div className="mx-auto max-w-5xl px-4">
          <PhotoSizeCheckerTool presets={presets} />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 md:py-14">
        <h2 className="text-2xl font-bold">What the checker looks at</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {checksExplained.map((item) => (
            <div key={item.heading}>
              <h3 className="text-lg font-semibold text-gray-900">{item.heading}</h3>
              <p className="mt-2 leading-7 text-gray-700">{item.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-3xl leading-7 text-gray-700">
          The exam list only includes exams whose limits KbSnap has checked against the official notice. See the{' '}
          <Link href="/spec-updates" className="font-semibold text-blue-700 underline">verification log</Link> for the
          documents and dates. For anything else, type the numbers from your own notification.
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
        <h2 className="text-2xl font-bold">Fix what the checker finds</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {related.map((link) => (
            <RelatedToolLink
              key={link.href}
              href={link.href}
              from="photo-size-checker"
              className="block border border-gray-200 bg-white p-5 hover:border-blue-500"
            >
              <span className="font-semibold text-blue-700">{link.label} →</span>
              <p className="mt-2 text-sm text-gray-600">{link.description}</p>
            </RelatedToolLink>
          ))}
        </div>
      </section>
      <ToolGuides slugs={['photo-rejection-reasons', 'kb-pixels-dpi-explained', 'how-to-scan-signature']} />
    </main>
  );
}

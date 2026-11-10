import type { Metadata } from 'next';
import Link from 'next/link';
import TiffConverterTool from '@/components/TiffConverterTool';
import TrustBlock from '@/components/TrustBlock';
import ToolArticle, { type ArticleSection } from '@/components/ToolArticle';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';
import { MAX_TIFF_PAGES, MAX_TIFF_SIZE_MB } from '@/processing/tiff';

const PATH = '/tools/tiff-to-jpg';
const { title: TITLE, description: DESCRIPTION } = PAGE_META[PATH];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['tiff to jpg', 'tif to jpg', 'tiff to png', 'multi-page tiff to jpg', 'convert tiff', 'open tiff file'],
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', url: PATH, images: ['/kbsnap-social.png'] },
};

const faqItems = [
  {
    question: 'Is my TIFF uploaded?',
    answer: 'No. The file is decoded and converted by your browser on your device. KbSnap never receives the TIFF or the images made from it.',
  },
  {
    question: 'Can I convert a multi-page TIFF?',
    answer: `Yes. Every page is listed with a preview, and each page you tick becomes its own image. Files with up to ${MAX_TIFF_PAGES} pages are supported; with more than one page you can download them all in a ZIP.`,
  },
  {
    question: 'Should I choose JPG or PNG?',
    answer: 'Choose JPG for photos and colour scans when a small file matters. Choose PNG for text documents, drawings and black-and-white fax pages, because PNG is lossless and keeps edges and small text crisp.',
  },
  {
    question: 'Why is my JPG bigger than the TIFF?',
    answer: 'Black-and-white TIFFs compressed with CCITT Group 4 store one bit per pixel and are extremely small. JPG has no equivalent mode, so the same page as a JPG is often larger. PNG is usually the smaller choice for these pages.',
  },
  {
    question: 'Is the DPI or EXIF data kept?',
    answer: 'No. The new images contain the pixels only. DPI, EXIF, GPS and embedded colour profiles are not copied, so check the print size in your editing app if it matters.',
  },
  {
    question: 'Which TIFF files can’t be opened?',
    answer: 'BigTIFF files (used for files over 4GB), damaged files and a few rare compression schemes cannot be read. You will see a clear message if that happens, and nothing is sent anywhere.',
  },
];

const schemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'KbSnap TIFF to JPG Converter',
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    applicationCategory: 'MultimediaApplication',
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
      { '@type': 'ListItem', position: 3, name: 'TIFF to JPG', item: `${SITE_URL}${PATH}` },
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
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Put the converted pages back into one PDF.' },
  { href: '/tools/image-compressor', label: 'Image Compressor', description: 'Shrink the JPGs further for uploads.' },
  { href: '/tools/pdf-to-jpg', label: 'PDF to JPG', description: 'Turn PDF pages into images the same way.' },
  { href: '/tools/png-to-jpg', label: 'PNG to JPG', description: 'Make PNG pages smaller as JPG.' },
];

const ARTICLE: ArticleSection[] = [
  {
    heading: 'Why TIFF files are hard to open',
    paragraphs: [
      'TIFF is a container rather than a single image format. One .tif file can hold many pages, each with its own size, colour mode and compression, which is why scanners, fax software and document archives still use it. The same flexibility is the reason most browsers, messaging apps and online forms refuse TIFF uploads: Chrome, Edge and Firefox cannot display it at all.',
      'Converting each page to JPG or PNG gives you files that open everywhere. This tool reads the TIFF structure itself, decodes each page in a background worker in your browser and redraws it as a standard image, so it works on phones and computers without installing anything.',
    ],
  },
  {
    heading: 'What is supported',
    paragraphs: [
      `Files up to ${MAX_TIFF_SIZE_MB}MB with up to ${MAX_TIFF_PAGES} pages can be opened. The compression of the first page is shown after you choose the file, so you know what you are working with.`,
    ],
    table: {
      headers: ['TIFF feature', 'Handled', 'Notes'],
      rows: [
        ['Uncompressed, LZW, Deflate (ZIP), PackBits', 'Yes', 'The usual choices in scanner and editing software.'],
        ['CCITT Group 3 / Group 4', 'Yes', 'Black-and-white fax and document scans.'],
        ['JPEG-compressed TIFF', 'Yes', 'Common in camera and scanner exports.'],
        ['Multi-page files', 'Yes', 'Each page becomes a separate image; pick the pages you need.'],
        ['Orientation tag', 'Yes', 'Pages are turned upright the way a TIFF viewer would show them.'],
        ['Transparency (alpha)', 'Yes', 'Kept in PNG; filled with your chosen colour in JPG.'],
        ['16-bit and CMYK pages', 'Converted', 'Reduced to 8-bit RGB. CMYK colours can shift slightly without the printer’s colour profile.'],
        ['BigTIFF (over 4GB)', 'No', 'Export the file as a standard TIFF or split it first.'],
      ],
      caption: 'Thumbnail images stored inside some TIFFs are skipped, so you only get the real pages.',
    },
  },
  {
    heading: 'JPG or PNG for TIFF pages',
    paragraphs: [
      'The right output depends on what is on the page. JPG discards fine detail that the eye barely notices in photographs, but the same process blurs the edges of text and adds faint grey speckles around black lines. PNG stores every pixel exactly, which keeps documents readable and lets you convert back without further loss.',
    ],
    table: {
      headers: ['Page content', 'Better choice', 'Why'],
      rows: [
        ['Colour photo or photo scan', 'JPG, High quality', 'Much smaller file with no visible loss.'],
        ['Typed document or form', 'PNG', 'Sharp text; usually small because of large white areas.'],
        ['Black-and-white fax (Group 4)', 'PNG', 'JPG of a 1-bit page is often several times larger.'],
        ['Logo or graphic with transparency', 'PNG', 'JPG cannot store transparent areas.'],
        ['Upload with a strict KB limit', 'JPG, then compress', 'Use Image Compressor afterwards to reach the exact size.'],
      ],
    },
  },
  {
    heading: 'Very large pages and what changes',
    paragraphs: [
      'High-resolution scans can be bigger than a browser is allowed to draw. Pages that your browser refuses to render at full size are saved at the largest size it accepts (about 16.7 megapixels) and labelled in the results so the change is never hidden. Desktop browsers usually keep the full size; phones are more limited.',
      'Only the pixels are converted. Resolution (DPI), EXIF, GPS details and embedded colour profiles are not written into the new images, and annotations stored by some document systems are not drawn. If you need the pages in one document again, add the converted images to JPG to PDF.',
    ],
  },
];

export default function TiffToJpgPage() {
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
            <span>TIFF to JPG</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">TIFF to JPG Converter — Multi-Page, No Upload</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Open single or multi-page TIFF scans and faxes, pick the pages you need and save them as JPG or PNG images that work in any app, browser or upload form.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label="TIFF to JPG converter">
        <div className="mx-auto max-w-5xl px-4">
          <TiffConverterTool />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:py-14">
        <div>
          <h2 className="text-2xl font-bold">How to convert TIFF to JPG</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            <li>Choose a .tif or .tiff file.</li>
            <li>Untick any pages you don’t need.</li>
            <li>Pick JPG or PNG and, for JPG, the quality.</li>
            <li>Press Convert, then download each image or all of them as a ZIP.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Common uses</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            <li>Open an office scanner’s multi-page TIFF on a phone.</li>
            <li>Turn a received fax into images you can share or print.</li>
            <li>Upload a TIFF scan to a form that only accepts JPG or PNG.</li>
            <li>Pull a single page out of a long archived document.</li>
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
              from="tiff-to-jpg"
              className="block border border-gray-200 bg-white p-5 hover:border-blue-500"
            >
              <span className="font-semibold text-blue-700">{link.label} →</span>
              <p className="mt-2 text-sm text-gray-600">{link.description}</p>
            </RelatedToolLink>
          ))}
        </div>
      </section>
      <ToolGuides slugs={['scan-documents-with-phone', 'kb-pixels-dpi-explained']} />
    </main>
  );
}

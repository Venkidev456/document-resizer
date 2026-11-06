import type { Metadata } from 'next';
import Link from 'next/link';
import ImageCompressorTool from '@/components/ImageCompressorTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/image-compressor'];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'image compressor',
    'compress image',
    'compress jpeg',
    'reduce image size',
    'compress image to 100kb',
    'compress image without losing quality',
    'bulk image compressor',
  ],
  alternates: { canonical: '/tools/image-compressor' },
  openGraph: {
    images: ['/kbsnap-social.png'],
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: '/tools/image-compressor',
  },
};

const faqItems = [
  {
    question: 'Are my images uploaded to a server?',
    answer:
      'No. Images are decoded, compressed and zipped by your browser on your own device. KbSnap never receives them, which is why it also works for ID cards and certificates you would not want to upload.',
  },
  {
    question: 'How is this different from resizing an image to a KB size?',
    answer:
      'The compressor keeps each image’s shape and works on many files at once — ideal for shrinking phone photos or website images. If a form needs exact pixel dimensions (for example 200×230px), use Resize Image in KB, which also lets you crop.',
  },
  {
    question: 'Why did my PNG barely get smaller?',
    answer:
      'PNG is lossless, so in “Same as original” mode only reducing the width/height makes it smaller. Choose JPG output for photos, or WebP if the website accepts it — both are usually far smaller than PNG for photographs.',
  },
  {
    question: 'What does “already optimized, original kept” mean?',
    answer:
      'If re-encoding would make a file larger than the one you uploaded, KbSnap keeps your original so you never download a bigger file.',
  },
  {
    question: 'Can I compress iPhone HEIC photos?',
    answer: 'Yes. HEIC photos are converted in the browser and saved as JPG, which every form and website accepts.',
  },
  {
    question: 'What if an image cannot reach my size limit?',
    answer:
      'KbSnap first lowers quality, then gradually reduces dimensions. If the limit is still too small, the result is marked as over the limit so you can choose a larger target.',
  },
];

const schemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'KbSnap Image Compressor',
    description: DESCRIPTION,
    url: `${SITE_URL}/tools/image-compressor`,
    applicationCategory: 'MultimediaApplication',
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
      { '@type': 'ListItem', position: 3, name: 'Image Compressor', item: `${SITE_URL}/tools/image-compressor` },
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
  { href: '/tools/resize-image-to-kb', label: 'Resize Image in KB', description: 'Crop to exact pixels and a KB limit for a form.' },
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Combine compressed images into one PDF.' },
  { href: '/tools/compress-pdf', label: 'Compress PDF', description: 'Shrink a scanned PDF to 100KB, 200KB or more.' },
  { href: '/tools/passport-size-photo-maker', label: 'Passport Size Photo Maker', description: 'Print-ready 35×45mm photos on A4 or 4×6.' },
  { href: '/tools/heic-to-jpg', label: 'HEIC to JPG', description: 'Convert iPhone photos to JPG.' },
  { href: '/tools/png-to-jpg', label: 'PNG to JPG', description: 'Turn large PNGs into compact JPGs.' },
];

export default function ImageCompressorPage() {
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
            <span>Image Compressor</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">Compress Images Online — Free, No Upload</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Reduce JPG, PNG, WebP and HEIC images to a maximum KB size or a chosen quality. Compress up to 20 images
            together, compare before and after, and download them one by one or as a ZIP.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label="Image compressor tool">
        <div className="mx-auto max-w-5xl px-4">
          <ImageCompressorTool />
          <div className="mt-6">
            <TrustBlock formLimits />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:py-14">
        <div>
          <h2 className="text-2xl font-bold">How to compress an image</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            <li>Choose one or more images (JPG, PNG, WebP or HEIC).</li>
            <li>Pick a maximum size such as 50KB or 100KB — or switch to Quality.</li>
            <li>Optionally convert to JPG/WebP or cap the width and height.</li>
            <li>Tap Compress, check the before/after preview, then download.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Which setting should I use?</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            <li><strong>Form upload with a KB limit:</strong> Max file size, JPG output.</li>
            <li><strong>Sharing on WhatsApp or email:</strong> Quality 75%, max 1600px.</li>
            <li><strong>Website images:</strong> WebP output, max 1200–2000px.</li>
            <li><strong>Screenshots with text:</strong> keep PNG and reduce only the width.</li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-10">
        <h2 className="text-2xl font-bold">Compress to an exact size for a form</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-700">
          Government and exam portals usually need exact pixels as well as a KB limit. Resize Image in KB crops to
          the pixels and compresses to the limit in one step. Pick the limit to start with it selected:
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {[10, 20, 30, 50, 100, 200].map((kb) => (
            <Link
              key={kb}
              href={`/tools/resize-image-to-kb?size=${kb}`}
              className="border border-gray-200 bg-white px-4 py-2 font-semibold text-blue-700 hover:border-blue-500"
            >
              {kb}KB
            </Link>
          ))}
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
              from="image-compressor"
              className="block border border-gray-200 bg-white p-5 hover:border-blue-500"
            >
              <span className="font-semibold text-blue-700">{link.label} →</span>
              <p className="mt-2 text-sm text-gray-600">{link.description}</p>
            </RelatedToolLink>
          ))}
        </div>
      </section>
      <ToolGuides slugs={['reduce-photo-size-in-kb-on-phone', 'kb-pixels-dpi-explained', 'heic-to-jpg-iphone-photo-uploads']} />
    </main>
  );
}

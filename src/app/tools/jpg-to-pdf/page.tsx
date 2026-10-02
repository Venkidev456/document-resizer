import type { Metadata } from 'next';
import Link from 'next/link';
import ImagesToPdfTool from '@/components/ImagesToPdfTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'JPG to PDF Converter — Combine Images into One PDF | KbSnap',
  description: 'Convert JPG, PNG, HEIC or WebP images to PDF free. Combine multiple photos into one PDF, reorder pages, pick A4 or Letter, and set a KB limit. No upload.',
  keywords: [
    'jpg to pdf',
    'jpg to pdf converter',
    'image to pdf',
    'multiple images to one pdf',
    'combine jpg to pdf',
    'photo to pdf',
    'png to pdf',
    'heic to pdf',
  ],
  alternates: {
    canonical: '/tools/jpg-to-pdf',
  },
  openGraph: {
    images: ['/kbsnap-social.png'],
    title: 'JPG to PDF Converter — Combine Images into One PDF | KbSnap',
    description: 'Combine photos and scans into one PDF privately in your browser.',
    type: 'website',
    url: '/tools/jpg-to-pdf',
  },
};

const SIZE_PAGES = [
  { href: '/tools/jpg-to-pdf-under-50kb', label: 'Under 50KB', description: 'One cleanly cropped page.' },
  { href: '/tools/jpg-to-pdf-under-100kb', label: 'Under 100KB', description: 'Certificates, ID front and back.' },
  { href: '/tools/jpg-to-pdf-under-200kb', label: 'Under 200KB', description: 'Marksheets, 4–6 page scans.' },
  { href: '/tools/jpg-to-pdf-under-300kb', label: 'Under 300KB', description: 'Longer document sets.' },
];

const faqItems = [
  {
    question: 'How do I convert JPG to PDF?',
    answer: 'Add one or more images, set the page order, choose a page size, and press Create PDF. Pick "No limit" for full quality, or a KB limit such as 200KB for upload forms.',
  },
  {
    question: 'Can I combine multiple images into one PDF?',
    answer: 'Yes. Add up to 30 images — each becomes one page. Use the up and down buttons (or drag on desktop) to set the page order before creating the PDF.',
  },
  {
    question: 'Can I use PNG, HEIC, or WebP instead of JPG?',
    answer: 'Yes. PNG, WebP, and iPhone HEIC images are supported. Photo orientation from your camera is corrected automatically.',
  },
  {
    question: 'Which page size should I choose?',
    answer: 'A4 suits most Indian government and exam portals. "Same as image" keeps each page exactly the size of its image. Images are always fitted without stretching.',
  },
  {
    question: 'Will the PDF be exactly 200KB?',
    answer: 'KbSnap aims for the best quality at or below your limit, lowering JPEG quality first and then image resolution if needed. The actual size is always shown before download.',
  },
  {
    question: 'Is there a watermark or page limit?',
    answer: 'No watermark and no signup. You can add up to 30 images per PDF, each up to 20MB.',
  },
  {
    question: 'Are my photos uploaded to a server?',
    answer: 'No. Conversion and compression run locally in your browser, so your files never leave your device.',
  },
];

const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'KbSnap JPG to PDF Converter',
  description: metadata.description,
  url: `${SITE_URL}/tools/jpg-to-pdf`,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript and Canvas API support',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'INR',
  },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
    { '@type': 'ListItem', position: 3, name: 'JPG to PDF', item: `${SITE_URL}/tools/jpg-to-pdf` },
  ],
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

export default function JpgToPdfPage() {
  return (
    <main>
      {[webApplicationSchema, breadcrumbSchema, faqSchema].map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <section className="border-b border-gray-200 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4">
          <nav className="mb-5 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/tools">Tools</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span>JPG to PDF</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">
            JPG to PDF Converter — Combine Multiple Images into One PDF
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Convert JPG, PNG, WebP, or iPhone HEIC photos to PDF, set the page order, and keep it under your portal&apos;s size limit if you need to. Free, no watermark, and nothing is uploaded.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-8 sm:py-12" aria-label="JPG to PDF conversion tool">
        <div className="mx-auto max-w-5xl px-4">
          <ImagesToPdfTool />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">How the JPG to PDF converter works</h2>
          <ol className="mt-5 space-y-4 text-gray-700">
            <li><strong>1. Add images:</strong> choose one or more JPG, PNG, WebP, or HEIC files.</li>
            <li><strong>2. Order pages:</strong> move images up or down — each image becomes one page.</li>
            <li><strong>3. Choose settings:</strong> page size, orientation, margin, and a maximum size such as 200KB.</li>
            <li><strong>4. Download:</strong> check the page count and actual PDF size before submitting.</li>
          </ol>
        </div>
        <div className="border-l-4 border-amber-500 bg-amber-50 p-6">
          <h2 className="text-xl font-bold text-amber-950">Combining certificates or marksheets?</h2>
          <p className="mt-3 leading-7 text-amber-900">
            Put the pages in the order the form expects and check the official application instructions for the required file size. If you already have a large PDF, use{' '}
            <Link href="/tools/compress-pdf-to-200kb" className="font-semibold underline">Compress PDF to 200KB</Link> instead.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12">
        <h2 className="text-2xl font-bold">JPG to PDF with a size limit</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-700">
          Upload forms reject files that are even 1KB over the limit. Open the page for your limit to start with it already selected.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {SIZE_PAGES.map((link) => (
            <Link key={link.href} href={link.href} className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
              <span className="font-semibold text-blue-700">JPG to PDF {link.label} →</span>
              <p className="mt-2 text-sm text-gray-600">{link.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 pb-12 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">A4 or &quot;Same as image&quot;?</h2>
          <p className="mt-4 leading-7 text-gray-700">
            <strong>A4</strong> gives every page the standard document size, which suits official uploads and printing. Orientation set to Auto turns each page to match its image.
          </p>
          <p className="mt-3 leading-7 text-gray-700">
            <strong>Same as image</strong> makes each page exactly the shape of its photo, with no white borders — good for sharing on screen.
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Tips for sharper, smaller PDFs</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-gray-700">
            <li>Shoot documents flat, from directly above, in bright even light.</li>
            <li>Crop away the desk — background pixels waste size.</li>
            <li>Fewer pages per PDF means more detail per page at the same KB limit.</li>
            <li>Black text on white paper compresses much better than coloured scans.</li>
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
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Link href="/tools/compress-pdf" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Compress PDF →</span>
            <p className="mt-2 text-sm text-gray-600">Shrink an existing PDF to 100KB, 200KB, or a custom size.</p>
          </Link>
          <Link href="/tools/resize-image-to-100kb" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Resize Image to 100KB →</span>
            <p className="mt-2 text-sm text-gray-600">When the form wants a JPG instead of a PDF.</p>
          </Link>
          <Link href="/tools/signature-resize-10kb-to-20kb" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Signature Resize 10KB–20KB →</span>
            <p className="mt-2 text-sm text-gray-600">Signatures with a minimum and maximum size.</p>
          </Link>
        </div>
      </section>
      <ToolGuides slugs={['scan-documents-with-phone', 'compress-pdf-for-online-application']} />
    </main>
  );
}

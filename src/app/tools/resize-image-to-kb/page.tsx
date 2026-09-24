import type { Metadata } from 'next';
import Link from 'next/link';
import SingleDocumentTool from '@/components/SingleDocumentTool';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Resize Image to 20KB, 50KB or 100KB Online | KbSnap',
  description: 'Compress a photo to 20KB, 50KB, 100KB, or a custom limit for forms and exam applications. Free, private browser processing with no signup.',
  keywords: [
    'resize image to 20kb',
    'compress image to 20kb',
    'resize image to 50kb',
    'resize image to 100kb',
    'photo resizer in kb',
    'image size reducer kb',
  ],
  alternates: {
    canonical: '/tools/resize-image-to-kb',
  },
  openGraph: {
    title: 'Resize Image to 20KB, 50KB or 100KB Online',
    description: 'Choose a KB limit and compress a photo privately in your browser.',
    type: 'website',
    url: '/tools/resize-image-to-kb',
  },
};

const faqItems = [
  {
    question: 'How do I resize an image to 20KB?',
    answer: 'Upload the image, choose 20KB, adjust the crop or dimensions if needed, and process it. KbSnap returns the highest-quality JPEG it can produce without exceeding 20KB.',
  },
  {
    question: 'Can I compress an image to 50KB or 100KB?',
    answer: 'Yes. Use the 50KB or 100KB quick target, or enter another maximum file size in KB.',
  },
  {
    question: 'Will the result be exactly the selected KB value?',
    answer: 'JPEG encoders cannot always create every exact byte size. KbSnap aims for the highest-quality result at or below your selected limit and shows the actual size before download.',
  },
  {
    question: 'Is my photo uploaded to a server?',
    answer: 'No. Cropping, resizing, and compression run locally in your browser, so your image does not leave your device.',
  },
];

const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'KbSnap Image Resizer in KB',
  description: metadata.description,
  url: `${SITE_URL}/tools/resize-image-to-kb`,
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
    { '@type': 'ListItem', position: 3, name: 'Resize Image to KB', item: `${SITE_URL}/tools/resize-image-to-kb` },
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

export default function ResizeImageToKBPage() {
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
            <span>Resize Image to KB</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">
            Resize or Compress Image to 20KB, 50KB, or 100KB
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Choose a maximum file size, crop the image, and download a JPEG prepared for government forms and exam applications. No signup or server upload.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-8 sm:py-12" aria-label="Image resizing tool">
        <div className="mx-auto max-w-5xl px-4">
          <SingleDocumentTool
            initialTarget={{ width: 1200, height: 1200, targetKB: 20 }}
            quickTargets={[20, 50, 100]}
            preserveOriginalDimensions
            downloadName="kbsnap-resized-image"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">How the KB image resizer works</h2>
          <ol className="mt-5 space-y-4 text-gray-700">
            <li><strong>1. Upload:</strong> choose a JPG, PNG, HEIC, or WebP image.</li>
            <li><strong>2. Set the limit:</strong> select 20KB, 50KB, 100KB, or enter a custom maximum.</li>
            <li><strong>3. Adjust:</strong> crop, rotate, or change the output dimensions when the form requires specific pixels.</li>
            <li><strong>4. Download:</strong> verify the actual dimensions and KB size before submitting the JPEG.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Choose the right target</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="py-3 pr-4">Target</th>
                  <th className="py-3">Common use</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr className="border-b border-gray-200"><td className="py-3 pr-4 font-semibold"><Link href="/tools/resize-image-to-20kb">20KB</Link></td><td className="py-3">Signatures and strict application portals</td></tr>
                <tr className="border-b border-gray-200"><td className="py-3 pr-4 font-semibold"><Link href="/tools/resize-image-to-50kb">50KB</Link></td><td className="py-3">Exam photographs and recruitment forms</td></tr>
                <tr><td className="py-3 pr-4 font-semibold"><Link href="/tools/resize-image-to-100kb">100KB</Link></td><td className="py-3">Larger photographs and identity documents</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gray-600">Always use the dimensions and KB limit printed in your current form or notification.</p>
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
    </main>
  );
}
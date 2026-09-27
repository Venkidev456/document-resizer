import type { Metadata } from 'next';
import Link from 'next/link';
import SingleDocumentTool from '@/components/SingleDocumentTool';
import TrustBlock from '@/components/TrustBlock';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'PAN Card Photo & Signature Resize Online (NSDL/UTI) | KbSnap',
  description: 'Resize your photo to 213x213px and signature for PAN card NSDL or UTIITSL applications. Free, instant, no signup — the final size is shown before you download.',
  keywords: [
    'pan card photo resize',
    'pan card resize',
    'pan card resizer',
    'photo resize for pan card',
    'resize photo for pan card',
    'pan card photo',
    'photo for pan card',
    'nsdl photo resize',
    'pan card size photo dimensions',
    'pan photo size',
    'photo size for pan card',
    'nsdl pan resize',
    'pan resize',
  ],
  alternates: {
    canonical: '/tools/pan-card-photo-resize',
  },
  openGraph: {
    title: 'PAN Card Photo & Signature Resizer — NSDL & UTI Size (Free)',
    description: 'Resize a photo or signature to NSDL/UTIITSL PAN card specifications privately in your browser.',
    type: 'website',
    url: '/tools/pan-card-photo-resize',
  },
};

const sizeTable = [
  { document: 'Photo (NSDL)', cm: '3.5cm × 2.5cm', px: '213 × 213 px', kb: 'Under 30KB' },
  { document: 'Photo (UTI)', cm: '3.5cm × 2.5cm', px: '213 × 213 px', kb: 'Under 30KB' },
  { document: 'Signature (NSDL)', cm: '4.5cm × 2cm', px: '531 × 236 px', kb: 'Under 20KB' },
  { document: 'Signature (UTI)', cm: '4.5cm × 2cm', px: '531 × 236 px', kb: 'Under 20KB' },
];

const faqItems = [
  {
    question: 'What is the PAN card photo size in cm?',
    answer: 'The commonly required photo size is 3.5cm × 2.5cm (213 × 213 px), under 30KB. Always confirm against the current NSDL or UTIITSL notification before applying, since portals occasionally revise limits.',
  },
  {
    question: 'What is the PAN card photo size in inches and mm?',
    answer: '3.5cm × 2.5cm is approximately 1.38in × 0.98in, or 35mm × 25mm. KbSnap works in pixels and KB, which is what the upload form actually validates.',
  },
  {
    question: 'What is the PAN card signature size?',
    answer: 'A commonly requested signature size is 4.5cm × 2cm (roughly 531 × 236 px), under 20KB. Verify the current NSDL/UTIITSL spec before publishing your application, as the two portals do not always state identical requirements.',
  },
  {
    question: 'Do NSDL and UTIITSL PAN applications need different photo sizes?',
    answer: 'Both issuers currently expect a similar photo and signature size, but the exact KB ceiling and upload validation can differ by portal and by the application form version. Use the NSDL or UTI preset as a starting point, then check your form before submitting.',
  },
  {
    question: 'Is my photo uploaded to a server?',
    answer: 'No. Cropping, resizing, and compression run locally in your browser, so your PAN application photo or signature does not leave your device.',
  },
];

const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'KbSnap PAN Card Photo & Signature Resizer',
  description: metadata.description,
  url: `${SITE_URL}/tools/pan-card-photo-resize`,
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
    { '@type': 'ListItem', position: 3, name: 'PAN Card Photo Resize', item: `${SITE_URL}/tools/pan-card-photo-resize` },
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

const schemas = [webApplicationSchema, breadcrumbSchema, faqSchema];

export default function PanCardPhotoResizePage() {
  return (
    <main>
      {schemas.map((schema) => (
        <script key={schema['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <section className="border-b border-gray-200 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4">
          <nav className="mb-5 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/tools">Tools</Link><span aria-hidden="true" className="mx-2">/</span><span>PAN Card Photo Resize</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">
            PAN Card Photo &amp; Signature Resizer — NSDL &amp; UTI Size
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Choose an NSDL or UTI preset, crop your photo or signature, and download a JPEG sized for your PAN card application. No signup or server upload.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-8 sm:py-12" aria-label="PAN card resizing tool">
        <div className="mx-auto max-w-5xl px-4">
          <SingleDocumentTool
            initialTarget={{ width: 213, height: 213, targetKB: 30 }}
            presets={[
              { label: 'Photo (NSDL)', width: 213, height: 213, targetKB: 30 },
              { label: 'Photo (UTI)', width: 213, height: 213, targetKB: 30 },
              { label: 'Signature (NSDL)', width: 531, height: 236, targetKB: 20 },
              { label: 'Signature (UTI)', width: 531, height: 236, targetKB: 20 },
            ]}
            quickTargets={[20, 30, 50]}
            enableSignatureCleanup
            cleanupDefaultOn={false}
            downloadName="kbsnap-pan-card"
          />
          <div className="mt-6">
            <TrustBlock />
          </div>
          <p className="mt-4 text-sm text-gray-600">
            Presets reflect commonly published NSDL/UTIITSL specifications. Confirm the current application notification before submitting.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">NSDL vs UTI: which do I need?</h2>
          <p className="mt-4 leading-7 text-gray-700">
            PAN applications are processed through two issuers, Protean (formerly NSDL) and UTIITSL. Use whichever preset matches the portal shown on your application form — both currently expect a similar photo and signature size, but always check the KB limit stated on your specific form before uploading.
          </p>
          <ol className="mt-5 space-y-4 text-gray-700">
            <li><strong>1. Upload:</strong> choose a JPG, PNG, HEIC, or WebP photo or signature image.</li>
            <li><strong>2. Pick a preset:</strong> select the NSDL or UTI photo/signature preset, or enter custom pixels and KB.</li>
            <li><strong>3. Adjust:</strong> crop, rotate, or clean the background before processing.</li>
            <li><strong>4. Download:</strong> verify the actual dimensions and KB size before submitting the JPEG.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Exact size table</h2>
          <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="PAN card photo specifications">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="py-3 pr-4">Document</th>
                  <th className="py-3 pr-4">Size (cm)</th>
                  <th className="py-3 pr-4">Pixels</th>
                  <th className="py-3">Max size</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                {sizeTable.map((row) => (
                  <tr key={row.document} className="border-b border-gray-200">
                    <td className="py-3 pr-4 font-semibold">{row.document}</td>
                    <td className="py-3 pr-4">{row.cm}</td>
                    <td className="py-3 pr-4">{row.px}</td>
                    <td className="py-3">{row.kb}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gray-600">Always use the dimensions and KB limit printed on your current NSDL or UTIITSL application form.</p>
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

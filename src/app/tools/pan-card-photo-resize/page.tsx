import type { Metadata } from 'next';
import Link from 'next/link';
import SingleDocumentTool from '@/components/SingleDocumentTool';
import TrustBlock from '@/components/TrustBlock';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'PAN Card Photo & Signature Resize Online (NSDL/UTI) | KbSnap',
  description: 'Resize a photo and signature for a PAN card application (Protean or UTIITSL). Start from the commonly published cm sizes, enter the KB limit on your form, and check the result before you download.',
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
  // Sizes are commonly published cm values converted at 200 DPI; index once checked against Protean/UTIITSL.
  robots: { index: false, follow: true },
  openGraph: {
    images: ['/kbsnap-social.png'],
    title: 'PAN Card Photo & Signature Resizer (Protean/NSDL & UTIITSL)',
    description: 'Resize a photo or signature for a PAN card application privately in your browser.',
    type: 'website',
    url: '/tools/pan-card-photo-resize',
  },
};

// Pixels are the cm size at 200 DPI (cm ÷ 2.54 × 200).
const sizeTable = [
  { document: 'Photograph', cm: '2.5cm wide × 3.5cm tall', px: '197 × 276 px' },
  { document: 'Signature', cm: '4.5cm wide × 2cm tall', px: '354 × 157 px' },
];

const faqItems = [
  {
    question: 'What is the PAN card photo size in cm?',
    answer: 'The photo size commonly published for PAN applications is 3.5cm × 2.5cm (2.5cm wide and 3.5cm tall). KbSnap has not yet checked this against the current Protean or UTIITSL instructions, so confirm the size and KB limit shown on your application form.',
  },
  {
    question: 'How are the pixel sizes calculated?',
    answer: 'Pixels = centimetres ÷ 2.54 × DPI. At 200 DPI, 2.5cm × 3.5cm becomes 197 × 276 pixels and 4.5cm × 2cm becomes 354 × 157 pixels. If your form states a different DPI or pixel size, enter that instead.',
  },
  {
    question: 'What is the PAN card signature size?',
    answer: 'The signature size commonly published for PAN applications is 4.5cm wide × 2cm tall. Confirm it, and the KB limit, on your application form before uploading.',
  },
  {
    question: 'Do Protean (NSDL) and UTIITSL need different sizes?',
    answer: 'Use the size and KB limit shown on the portal you are applying through. The tool works the same way for both — enter the numbers from your form.',
  },
  {
    question: 'Is my photo uploaded to a server?',
    answer: 'No. Cropping, resizing, and compression run locally in your browser, so your PAN application photo or signature does not leave your device.',
  },
];

const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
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
            <Link href="/">Home</Link><span aria-hidden="true" className="mx-2">/</span><Link href="/tools">Tools</Link><span aria-hidden="true" className="mx-2">/</span><span>PAN Card Photo Resize</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">
            PAN Card Photo &amp; Signature Resizer (Protean/NSDL &amp; UTIITSL)
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Choose the photo or signature preset, enter the KB limit from your application form, crop, and download a JPEG. No signup or server upload.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-8 sm:py-12" aria-label="PAN card resizing tool">
        <div className="mx-auto max-w-5xl px-4">
          <SingleDocumentTool
            initialTarget={{ width: 197, height: 276, targetKB: 50 }}
            presets={[
              { label: 'Photo 2.5×3.5cm @200 DPI', width: 197, height: 276, targetKB: 50 },
              { label: 'Signature 4.5×2cm @200 DPI', width: 354, height: 157, targetKB: 50 },
            ]}
            quickTargets={[20, 30, 50]}
            enableSignatureCleanup
            cleanupDefaultOn={false}
            downloadName="kbsnap-pan-card"
            analyticsTool="pan-card-photo-resize"
          />
          <div className="mt-6">
            <TrustBlock formLimits />
          </div>
          <p className="mt-4 text-sm text-gray-600">
            Presets convert the commonly published cm sizes to pixels at 200 DPI and start at 50KB. They have not been checked against the current Protean or UTIITSL instructions — enter the size and KB limit printed on your form.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">Protean (NSDL) or UTIITSL?</h2>
          <p className="mt-4 leading-7 text-gray-700">
            PAN applications are processed through two agencies, Protean (formerly NSDL) and UTIITSL. The tool works the same way for both: use the pixel size and KB limit shown on the portal you are applying through.
          </p>
          <ol className="mt-5 space-y-4 text-gray-700">
            <li><strong>1. Upload:</strong> choose a JPG, PNG, HEIC, or WebP photo or signature image.</li>
            <li><strong>2. Pick a preset:</strong> select the photo or signature preset, or enter the pixels and KB from your form.</li>
            <li><strong>3. Adjust:</strong> crop, rotate, or clean the background before processing.</li>
            <li><strong>4. Download:</strong> verify the actual dimensions and KB size before submitting the JPEG.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Size table</h2>
          <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="PAN card photo specifications">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="py-3 pr-4">Document</th>
                  <th className="py-3 pr-4">Commonly published size</th>
                  <th className="py-3">Pixels at 200 DPI</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                {sizeTable.map((row) => (
                  <tr key={row.document} className="border-b border-gray-200">
                    <td className="py-3 pr-4 font-semibold">{row.document}</td>
                    <td className="py-3 pr-4">{row.cm}</td>
                    <td className="py-3">{row.px}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gray-600">Always use the dimensions and KB limit printed on your current Protean or UTIITSL application form.</p>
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

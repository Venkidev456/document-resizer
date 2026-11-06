import type { Metadata } from 'next';
import Link from 'next/link';
import SingleDocumentTool from '@/components/SingleDocumentTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';
import { SIGNATURE_KB_PRESETS } from '@/lib/sizePreset';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/signature-resize'];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['signature resize', 'resize signature', 'signature resizer', 'signature compressor', 'signature resize in kb', 'signature size in pixels', 'signature 10kb to 20kb'],
  alternates: {
    canonical: '/tools/signature-resize',
  },
  openGraph: {
    images: ['/kbsnap-social.png'],
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: '/tools/signature-resize',
  },
};

const faqItems = [
  {
    question: 'What size should a signature be?',
    answer: 'There is no universal signature size. Many application forms ask for a small wide image such as 140×60px with a 10–20KB range, while others use different dimensions. Always check the current notice and edit the values before processing.',
  },
  {
    question: 'How do I resize my signature between 10KB and 20KB?',
    answer: 'Open the 10–20KB preset, set the pixel size from your form, crop close to the ink and process. The tool keeps the file above 10KB and below 20KB, and shows a pass or fail result before you download.',
  },
  {
    question: 'My signature file is only 5KB. How do I make it at least 10KB?',
    answer: 'With the 10–20KB preset the minimum is enforced by keeping a higher JPEG quality. If the file is still too small, increase the width and height slightly; a tiny image cannot hold 10KB of detail.',
  },
  {
    question: 'My form says "max width 450px and max height 200px". What size should I use?',
    answer: 'A maximum rule means each side must be that size or smaller. The safest choice is to enter exactly 450 × 200 px: it uses the whole allowed box and keeps the writing readable. A long, thin signature can also be 450 × 150 px. Width is the larger number for a normal signature.',
  },
  {
    question: 'How do I convert a signature size in cm to pixels?',
    answer: 'Pixels = cm ÷ 2.54 × DPI. At 200 DPI, 6 × 2 cm is 472 × 157 px and 3.5 × 1.5 cm is 276 × 118 px; at 300 DPI they are 709 × 236 px and 413 × 177 px. Use the DPI from your notice if it gives one.',
  },
  {
    question: 'How do I resize a signature in KB?',
    answer: 'Upload a clear signature image, select or enter the required pixels and maximum KB, crop the writing closely, and process the image. The actual result is shown before download.',
  },
  {
    question: 'What does background cleanup do?',
    answer: 'Background cleanup turns light paper shadows white and darkens ink strokes. Adjust the threshold when the paper is grey or the signature is faint.',
  },
  {
    question: 'Should I use black or blue ink?',
    answer: 'Use the ink color required by the current application notice. Black ink is commonly requested, but requirements vary by authority.',
  },
];

const schemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'KbSnap Signature Resizer',
    description: metadata.description,
    url: `${SITE_URL}/tools/signature-resize`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
      { '@type': 'ListItem', position: 3, name: 'Signature Resizer', item: `${SITE_URL}/tools/signature-resize` },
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

export default function SignatureResizePage() {
  return (
    <main>
      {schemas.map((schema) => (
        <script key={schema['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <section className="border-b border-gray-200 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4">
          <nav className="mb-5 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true" className="mx-2">/</span><Link href="/tools">Tools</Link><span aria-hidden="true" className="mx-2">/</span><span>Signature Resizer</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">
            Signature Resizer for Exams and Forms
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Crop a handwritten signature, clean the paper background, and resize it to the pixels and KB limit printed in your application instructions.
          </p>
        </div>
      </section>

      <section id="tool" className="scroll-mt-4 bg-gray-100 py-8 sm:py-12" aria-label="Signature resizing tool">
        <div className="mx-auto max-w-5xl px-4">
          <SingleDocumentTool
            initialTarget={{ width: 140, height: 60, targetKB: 20 }}
            presets={[
              { label: 'Small signature (140×60)', width: 140, height: 60, targetKB: 20 },
              { label: 'Wide signature', width: 350, height: 150, targetKB: 50 },
              { label: 'Square signature', width: 400, height: 400, targetKB: 100 },
            ]}
            quickTargets={[20, 50, 100]}
            enableSignatureCleanup
            downloadName="kbsnap-signature"
            analyticsTool="signature-resize"
            urlPreset={SIGNATURE_KB_PRESETS}
          />
          <div className="mt-6">
            <TrustBlock formLimits />
          </div>
          <p className="mt-4 text-sm text-gray-600">
            Presets are starting values for common signature boxes, not universal requirements. Confirm your current notice before download.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-12" data-testid="signature-range">
        <h2 className="text-2xl font-bold">Forms with a minimum and a maximum</h2>
        <p className="mt-4 max-w-3xl leading-7 text-gray-700">
          Many forms reject a signature under 10KB as well as one over 20KB. The maximum keeps uploads fast; the
          minimum stops a tiny, unreadable image. A signature is mostly white paper, so it compresses easily below
          10KB, which is why a plain &ldquo;compress to 20KB&rdquo; tool can produce a file that is too small.
        </p>
        <p className="mt-4 max-w-3xl leading-7 text-gray-700">
          If your form gives a range like this, open the{' '}
          <Link href="/tools/signature-resize?min=10&max=20#tool" className="font-semibold text-blue-700 underline">
            10–20KB preset
          </Link>
          . It sets 20KB as the target and keeps the file at 10KB or more, ideally landing around 12–18KB.
        </p>
        <h3 className="mt-8 text-lg font-bold">Why signatures get rejected</h3>
        <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 text-gray-700">
          <li>The signature is small inside a big white box. Crop closer so the ink fills most of the image.</li>
          <li>The file is under the minimum KB, even though it is under the maximum.</li>
          <li>It is written in capital letters when the form asks for your usual running signature.</li>
          <li>The photo is blurred or shadowed. Sign with a darker pen and photograph it in daylight.</li>
          <li>The pixel dimensions are wrong even though the KB size is correct.</li>
        </ul>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">Prepare a clear signature image</h2>
          <ul className="mt-5 space-y-3 text-gray-700">
            <li>Sign naturally on plain, unlined white paper.</li>
            <li>Use even lighting and avoid shadows across the paper.</li>
            <li>Crop closely without cutting off the first or last stroke.</li>
            <li>Verify the required ink color, pixels, and KB range in the current notice.</li>
          </ul>
        </div>
        <div className="border-l-4 border-amber-500 bg-amber-50 p-6">
          <h2 className="text-xl font-bold text-amber-950">Requirements vary by form</h2>
          <p className="mt-3 leading-7 text-amber-900">
            A signature accepted by one portal may be rejected by another. Edit the dimensions and KB target to match the form you are completing.
          </p>
          <Link href="/guides/signature-size-for-online-forms" className="mt-4 inline-block font-semibold">Signature sizes in pixels, cm and KB</Link>
          <br />
          <Link href="/guides/how-to-scan-signature" className="mt-2 inline-block font-semibold">Read the signature scanning guide</Link>
        </div>
      </section>

      <section className="border-y border-gray-200 bg-gray-50 py-12">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-2xl font-bold">Signature resizing questions</h2>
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
      <ToolGuides slugs={['signature-size-for-online-forms', 'how-to-scan-signature', 'handwritten-declaration-thumb-impression', 'kb-pixels-dpi-explained']} />
    </main>
  );
}
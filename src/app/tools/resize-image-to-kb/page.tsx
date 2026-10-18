import type { Metadata } from 'next';
import Link from 'next/link';
import SingleDocumentTool from '@/components/SingleDocumentTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import { getCheckPresets, type CheckPreset } from '@/data/uploadCheckPresets';
import { isIndexableToolPath } from '@/lib/internalLinks';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/resize-image-to-kb'];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'resize image in kb',
    'reduce image size in kb',
    'reduce photo size in kb',
    'image size reducer kb',
    'compress image to kb',
    'photo resizer in kb',
  ],
  alternates: {
    canonical: '/tools/resize-image-to-kb',
  },
  openGraph: {
    images: ['/kbsnap-social.png'],
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: '/tools/resize-image-to-kb',
  },
};

const SIZE_PAGES = [
  { kb: 10, use: 'Very strict signature and thumb impression slots' },
  { kb: 20, use: 'Signatures and strict application portals' },
  { kb: 30, use: 'Small exam photos and signatures with a 30KB cap' },
  { kb: 50, use: 'Exam photographs and recruitment forms' },
  { kb: 100, use: 'Larger photographs and identity documents' },
  { kb: 200, use: 'Certificates, scans, and university or visa portals' },
];

const faqItems = [
  {
    question: 'How do I reduce image size in KB?',
    answer: 'Upload the image, choose a maximum size such as 20KB, 50KB or 100KB, adjust the crop or pixel size if the form needs it, and process. KbSnap returns the highest-quality JPEG that stays at or below your limit.',
  },
  {
    question: 'Can I reduce a photo to any KB size, like 35KB or 150KB?',
    answer: 'Yes. Type any value into "Maximum file size (KB)". The quick buttons are only shortcuts.',
  },
  {
    question: 'Should I reduce pixels or quality to make the file smaller?',
    answer: 'For very small limits (10–30KB), reduce the pixel size first. A smaller image keeps more detail per KB than a large image compressed hard.',
  },
  {
    question: 'Will the result be exactly the selected KB value?',
    answer: 'JPEG encoders cannot always create every exact byte size. KbSnap aims for the highest-quality result at or below your selected limit and shows the actual size before download.',
  },
  {
    question: 'Is my photo uploaded to a server?',
    answer: 'No. Cropping, resizing, and compression run locally in your browser, so your image does not leave your device.',
  },
  {
    question: 'Can I increase a photo\'s size in KB?',
    answer: 'Yes, up to a point. File size grows with the pixel size, so enter a larger width and height and process again. A file that is under a form\'s minimum is usually too small in pixels, not too low in quality.',
  },
  {
    question: 'How do I get a file between 10KB and 20KB?',
    answer: 'Use the Signature resize 10KB–20KB page. It enforces the 10KB minimum as well as the 20KB maximum, so the file passes both ends of the rule.',
  },
];

function formatRange(rules: CheckPreset['rules']): string {
  if (!rules.maxKB) return '—';
  return rules.minKB ? `${rules.minKB}–${rules.maxKB}KB` : `up to ${rules.maxKB}KB`;
}

const VERIFIED_ROWS = (() => {
  const byExam = new Map<string, { examId: string; examName: string; photo?: string; signature?: string; checkedOn: string; sourceUrl: string }>();
  for (const preset of getCheckPresets()) {
    const row = byExam.get(preset.examId) ?? { examId: preset.examId, examName: preset.examName, checkedOn: preset.checkedOn, sourceUrl: preset.sourceUrl };
    row[preset.document] = formatRange(preset.rules);
    byExam.set(preset.examId, row);
  }
  return [...byExam.values()];
})();

const VISIBLE_SIZE_PAGES = SIZE_PAGES.filter((size) => isIndexableToolPath(`/tools/resize-image-to-${size.kb}kb`));

const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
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
            Resize Image in KB — Reduce Photo Size Online
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Pick a maximum file size from 10KB to 200KB (or type your own), crop the image, and download a JPEG prepared for government forms and exam applications. No signup or server upload.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-8 sm:py-12" aria-label="Image resizing tool">
        <div className="mx-auto max-w-5xl px-4">
          <SingleDocumentTool
            initialTarget={{ width: 1200, height: 1200, targetKB: 20 }}
            quickTargets={[10, 20, 30, 50, 100, 200]}
            preserveOriginalDimensions
            downloadName="kbsnap-resized-image"
            analyticsTool="resize-image-to-kb"
          />
          <div className="mt-6">
            <TrustBlock />
          </div>
          <p className="mt-4 text-sm text-gray-700" data-testid="checker-link">
            Already have a file and not sure it will pass?{' '}
            <Link href="/tools/photo-size-checker" className="font-semibold text-blue-700 underline">
              Check it with the photo size checker
            </Link>
            {' '}— format, KB range, pixels and rotation.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">How the KB image resizer works</h2>
          <ol className="mt-5 space-y-4 text-gray-700">
            <li><strong>1. Upload:</strong> choose a JPG, PNG, HEIC, or WebP image.</li>
            <li><strong>2. Set the limit:</strong> select 10KB to 200KB, or enter a custom maximum.</li>
            <li><strong>3. Adjust:</strong> crop, rotate, or change the output dimensions when the form requires specific pixels.</li>
            <li><strong>4. Download:</strong> verify the actual dimensions and KB size before submitting the JPEG.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Choose the right target</h2>
          <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="KB targets and common uses">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="py-3 pr-4">Target</th>
                  <th className="py-3">Common use</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                {VISIBLE_SIZE_PAGES.map((size) => (
                  <tr key={size.kb} className="border-b border-gray-200">
                    <td className="py-3 pr-4 font-semibold">
                      <Link href={`/tools/resize-image-to-${size.kb}kb`} className="text-blue-700 hover:underline">
                        Resize image to {size.kb}KB
                      </Link>
                    </td>
                    <td className="py-3">{size.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gray-600">Always use the dimensions and KB limit printed in your current form or notification.</p>
          <p className="mt-2 text-sm text-gray-600">
            Many images and no pixel requirement?{' '}
            <Link href="/tools/image-compressor" className="font-semibold text-blue-700 hover:underline">
              Use the bulk image compressor
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12" data-testid="verified-exam-limits">
        <h2 className="text-2xl font-bold">Exam limits checked against the official notice</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-700">
          These are the KB ranges KbSnap uses for exams it has checked against the official notification. Where a notice
          gives only a maximum, no minimum is shown; where it gives two different ranges, KbSnap uses the range that
          satisfies both. Open the exam page for the official wording.
        </p>
        <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="Verified exam photo and signature limits">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="py-3 pr-4">Exam</th>
                <th className="py-3 pr-4">Photo</th>
                <th className="py-3 pr-4">Signature</th>
                <th className="py-3">Checked</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {VERIFIED_ROWS.map((row) => (
                <tr key={row.examId} className="border-b border-gray-200">
                  <td className="py-3 pr-4 font-semibold">
                    <Link href="/tools/resize-image-to-kb" className="text-blue-700 hover:underline">{row.examName}</Link>
                  </td>
                  <td className="py-3 pr-4">{row.photo ?? 'Captured live'}</td>
                  <td className="py-3 pr-4">{row.signature ?? '—'}</td>
                  <td className="py-3">
                    <a href={row.sourceUrl} className="text-blue-700 underline" rel="noopener noreferrer" target="_blank">
                      {row.checkedOn}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-gray-600">
          Every check is listed on the <Link href="/spec-updates" className="text-blue-700 underline">spec updates page</Link>.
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
      <ToolGuides slugs={['reduce-photo-size-in-kb-on-phone', 'kb-pixels-dpi-explained', 'photo-rejection-reasons', 'passport-vs-exam-photo']} />
    </main>
  );
}
import type { Metadata } from 'next';
import Link from 'next/link';
import SingleDocumentTool from '@/components/SingleDocumentTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';
import { IMAGE_KB_PRESETS } from '@/lib/sizePreset';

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

const SIZE_TARGETS = [
  { kb: 10, use: 'Signatures, thumb impressions, very small photo boxes', pixels: 'Signature 140×60 to 300×120; thumb 200×200 to 240×240; photo 150×180 to 200×230' },
  { kb: 20, use: 'Signatures and small photo slots', pixels: 'Signature up to 350×150; photo 200×230 to 300×400' },
  { kb: 30, use: 'Small photos and signatures with a 30KB cap', pixels: 'Photo 200×230 to 300×400' },
  { kb: 50, use: 'Passport-style photos on application forms', pixels: '200×230 to 413×531' },
  { kb: 100, use: 'ID cards and certificates uploaded as images', pixels: '800 to 1200 px wide, cropped to the paper' },
  { kb: 200, use: 'Full-page scans and larger photos', pixels: 'Up to about 1600 px on the long side' },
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
    answer: 'Use the Signature Resizer with the 10–20KB preset. It enforces the 10KB minimum as well as the 20KB maximum, so the file passes both ends of the rule.',
  },
  {
    question: 'Why does my photo look blurry at 10KB or 20KB?',
    answer: 'The pixel size is too large for the limit, so the JPEG quality had to drop a long way. Enter a smaller width and height, such as 200×230 for a photo, or check whether the form allows a larger file.',
  },
];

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
            <Link href="/">Home</Link>
            <span aria-hidden="true" className="mx-2">/</span>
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

      <section id="tool" className="scroll-mt-4 bg-gray-100 py-8 sm:py-12" aria-label="Image resizing tool">
        <div className="mx-auto max-w-5xl px-4">
          <SingleDocumentTool
            initialTarget={{ width: 1200, height: 1200, targetKB: 20 }}
            quickTargets={[10, 20, 30, 50, 100, 200]}
            preserveOriginalDimensions
            downloadName="kbsnap-resized-image"
            analyticsTool="resize-image-to-kb"
            urlPreset={IMAGE_KB_PRESETS}
          />
          <div className="mt-6">
            <TrustBlock formLimits />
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

      <section className="mx-auto max-w-5xl px-4 py-12 md:py-16">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold">How the KB image resizer works</h2>
          <ol className="mt-5 space-y-4 text-gray-700">
            <li><strong>1. Upload:</strong> choose a JPG, PNG, HEIC, or WebP image.</li>
            <li><strong>2. Set the limit:</strong> select 10KB to 200KB, or enter a custom maximum.</li>
            <li><strong>3. Adjust:</strong> crop, rotate, mirror a flipped selfie, or change the output dimensions when the form requires specific pixels.</li>
            <li><strong>4. Download:</strong> verify the actual dimensions and KB size before submitting the JPEG.</li>
          </ol>
        </div>
        <h2 className="mt-12 text-2xl font-bold">What fits in each KB limit</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-700">
          A small file can only hold a small picture. These pixel sizes stay clear at each limit; choose a limit to set it in the tool.
        </p>
        <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="KB limits, common uses and suggested pixel sizes">
          <table className="w-full border-collapse text-left text-sm" data-testid="kb-size-table">
            <thead>
              <tr className="border-b border-gray-300">
                <th scope="col" className="py-3 pr-4">Limit</th>
                <th scope="col" className="py-3 pr-4">Common use</th>
                <th scope="col" className="py-3">Suggested pixel size</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {SIZE_TARGETS.map((size) => (
                <tr key={size.kb} className="border-b border-gray-200">
                  <th scope="row" className="py-3 pr-4 font-semibold">
                    <Link href={`/tools/resize-image-to-kb?size=${size.kb}#tool`} className="text-blue-700 hover:underline">
                      {size.kb}KB
                    </Link>
                  </th>
                  <td className="py-3 pr-4">{size.use}</td>
                  <td className="py-3">{size.pixels}</td>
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
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12" data-testid="kb-guide">
        <h2 className="text-2xl font-bold">Is the limit a maximum or a minimum?</h2>
        <p className="mt-4 max-w-3xl leading-7 text-gray-700">
          Read the line on the form again before you resize. &ldquo;Up to 20KB&rdquo; is only a maximum, but
          &ldquo;10KB to 20KB&rdquo; also sets a minimum, and a 9KB file is rejected just like a 25KB one. Signatures
          are mostly white paper, so they shrink below a minimum easily. For a range like that, use the{' '}
          <Link href="/tools/signature-resize?min=10&max=20" className="font-semibold text-blue-700 underline">
            signature resizer with the 10–20KB preset
          </Link>
          , which keeps the file above the minimum too.
        </p>
        <p className="mt-4 max-w-3xl leading-7 text-gray-700">
          Aim a little under a maximum rather than exactly on it. Some portals count a kilobyte as 1,000 bytes and
          others as 1,024, so a file a few KB below the limit passes either way.
        </p>
        <h2 className="mt-8 text-2xl font-bold">Fewer pixels beat lower quality</h2>
        <p className="mt-4 max-w-3xl leading-7 text-gray-700">
          There are two ways to make a JPEG smaller: lower its quality or lower its pixel size. At small limits the
          order matters. A 600×250 signature squeezed into 10KB turns blocky around every stroke, while the same
          signature at 300×120 fits at high quality and looks crisp, because the portal shows it small anyway.
        </p>
        <p className="mt-4 max-w-3xl leading-7 text-gray-700">
          So set the pixel size first. If the form lists one, type it in exactly; if not, start from the table above.
          Crop away empty background and shadows before compressing, since every background pixel costs bytes. Then
          open the downloaded file at full size and check that the face, text or ink is still sharp.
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
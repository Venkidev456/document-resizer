import type { Metadata } from 'next';
import Link from 'next/link';
import GifCompressorTool from '@/components/GifCompressorTool';
import TrustBlock from '@/components/TrustBlock';
import ToolArticle, { type ArticleSection } from '@/components/ToolArticle';
import ToolGuides from '@/components/ToolGuides';
import RelatedToolLink from '@/components/RelatedToolLink';
import { SITE_URL } from '@/lib/site';
import { PAGE_META } from '@/data/pageMeta';
import { MAX_GIF_FRAMES, MAX_GIF_SIZE_MB } from '@/processing/gif';

const PATH = '/tools/gif-compressor';
const { title: TITLE, description: DESCRIPTION } = PAGE_META[PATH];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['gif compressor', 'compress gif', 'reduce gif size', 'animated gif compressor', 'resize gif', 'gif optimizer'],
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', url: PATH, images: ['/kbsnap-social.png'] },
};

const faqItems = [
  {
    question: 'Is my GIF uploaded?',
    answer: 'No. The GIF is decoded, compressed and re-encoded by your browser on your device. KbSnap never receives the file.',
  },
  {
    question: 'Will my GIF still be animated?',
    answer: 'Yes. Every frame’s timing and the loop setting are copied to the new file. Even when you choose to drop frames, at least two frames are kept, so an animation never turns into a still image.',
  },
  {
    question: 'Why didn’t my GIF get smaller?',
    answer: 'Some GIFs are already tightly optimised by the app that made them. Re-encoding them at the Light level can’t remove much. Try the Strong level, a smaller size or keeping every 2nd frame. The tool tells you when the result isn’t smaller so you can keep your original.',
  },
  {
    question: 'Which setting saves the most?',
    answer: 'Reducing the size usually saves the most: at 50% the GIF has a quarter of the pixels. Dropping every 2nd frame roughly halves the frame data next. The Strong level helps most on video clips and screen recordings with lots of small changes.',
  },
  {
    question: 'Is transparency kept?',
    answer: 'Yes. Transparent areas stay transparent, including in animations where parts of the picture disappear between frames.',
  },
  {
    question: 'Can I convert a GIF to MP4 or WebP here?',
    answer: 'No. This tool keeps the GIF format so the file still works wherever GIFs are accepted. Sites that accept video will often play a short MP4 at a much smaller size.',
  },
];

const schemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'KbSnap GIF Compressor',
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
      { '@type': 'ListItem', position: 3, name: 'GIF Compressor', item: `${SITE_URL}${PATH}` },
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
  { href: '/tools/image-compressor', label: 'Image Compressor', description: 'Compress still JPG, PNG and WebP images.' },
  { href: '/tools/tiff-to-jpg', label: 'TIFF to JPG', description: 'Convert TIFF scans to JPG or PNG.' },
  { href: '/tools/png-to-jpg', label: 'PNG to JPG', description: 'Smaller files from screenshots.' },
  { href: '/tools/resize-image-to-kb', label: 'Resize Image to KB', description: 'Hit an exact size limit for a still image.' },
];

const ARTICLE: ArticleSection[] = [
  {
    heading: 'What makes a GIF large',
    paragraphs: [
      'A GIF stores every frame as a grid of up to 256 colours, compressed with LZW, a lossless method that works best on long runs of identical pixels. Three things drive the size: the number of pixels in each frame, the number of frames, and how “noisy” the pictures are. Flat cartoons and logos compress well; clips cut from videos, with grain, gradients and dithering, compress badly, which is why a few seconds of video can turn into a GIF of several megabytes.',
      'Good GIFs save space by storing only the part of each frame that changed. If a character waves in front of a still background, later frames only need to hold the moving arm. This compressor does that for every frame, then gives you three more controls: fewer colours, a smaller size and fewer frames.',
    ],
  },
  {
    heading: 'How this GIF compressor works',
    paragraphs: [
      'First, every frame is rebuilt exactly as a browser would show it, including frames that only update part of the picture and frames that clear or restore the area underneath. A sample of frames from across the animation is then used to build one shared colour palette.',
      'Next, each frame is matched to that palette and compared with what is already on screen. Only the rectangle that changed is written, and pixels inside it that did not change become transparent, so they cost almost nothing. At the Balanced and Strong levels, pixels whose colour barely changed are treated as unchanged too; this is the setting that shrinks noisy video clips the most. For every frame the smaller of two encodings is kept. The original frame timings and loop count are written back unchanged.',
    ],
  },
  {
    heading: 'Choosing settings',
    paragraphs: ['Start with Balanced at the original size. If the file is still too large, change one setting at a time and compare the previews.'],
    table: {
      headers: ['Setting', 'Typical saving', 'What you might notice'],
      rows: [
        ['Light (256 colours)', 'Small', 'Practically identical to the original.'],
        ['Balanced (128 colours)', 'Moderate to large on video clips', 'Very slight banding in smooth gradients.'],
        ['Strong (64 colours)', 'Largest of the three levels', 'Visible banding; fast motion can leave faint trails.'],
        ['Size 75% / 50%', 'About 44% / 75% fewer pixels', 'Smaller on screen; fine detail and small text get harder to read.'],
        ['Keep every 2nd frame', 'Up to about half the frame data', 'Same speed, less smooth motion.'],
      ],
      caption: 'Savings depend on the content. A GIF that was already optimised by the app that made it may shrink very little at the Light level.',
    },
  },
  {
    heading: 'Limits and what is not kept',
    paragraphs: [
      `GIFs up to ${MAX_GIF_SIZE_MB}MB with up to ${MAX_GIF_FRAMES} frames can be compressed. Very large animations are refused before processing starts, because rebuilding hundreds of full-size frames can run a phone out of memory. If yours is refused, cut it shorter in the app that made it first.`,
      'The new GIF keeps frames, timing, transparency and looping. Comments and other text blocks stored inside the original file are not copied. When a GIF is made smaller, edge pixels that would be partly transparent are rounded to fully visible or fully transparent, because GIF has no partial transparency.',
    ],
  },
];

export default function GifCompressorPage() {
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
            <span>GIF Compressor</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">GIF Compressor — Reduce Animated GIF Size, No Upload</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
            Make an animated GIF smaller for chats, emails and websites. Choose a level, size and frame rate, compare the result side by side, and keep the original timing and loop.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label="GIF compressor tool">
        <div className="mx-auto max-w-5xl px-4">
          <GifCompressorTool />
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-2 md:py-14">
        <div>
          <h2 className="text-2xl font-bold">How to compress a GIF</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            <li>Choose a GIF file.</li>
            <li>Pick Light, Balanced or Strong, and optionally a smaller size or fewer frames.</li>
            <li>Press Compress GIF and compare the two previews.</li>
            <li>Download the smaller GIF or share it from your phone.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Common uses</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            <li>Get a reaction GIF under a chat app’s size limit.</li>
            <li>Shrink a screen recording before adding it to documentation or an email.</li>
            <li>Make a website banner or product animation load faster.</li>
            <li>Reduce a GIF made from a video clip without losing its timing.</li>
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
              from="gif-compressor"
              className="block border border-gray-200 bg-white p-5 hover:border-blue-500"
            >
              <span className="font-semibold text-blue-700">{link.label} →</span>
              <p className="mt-2 text-sm text-gray-600">{link.description}</p>
            </RelatedToolLink>
          ))}
        </div>
      </section>
      <ToolGuides slugs={['kb-pixels-dpi-explained', 'reduce-photo-size-in-kb-on-phone']} />
    </main>
  );
}

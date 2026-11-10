import { getGuideBySlug } from '@/data/guides';
import HeroSection from '@/components/HeroSection';
import FeaturesShowcase from '@/components/FeaturesShowcase';
import ComparisonTable from '@/components/ComparisonTable';
import { CONTACT_EMAIL, OWNER_PERSON_SCHEMA } from '@/lib/site';
import { isGuideIndexable } from '@/lib/indexing';
import { isIndexableToolPath } from '@/lib/internalLinks';
import { PAGE_META } from '@/data/pageMeta';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/'];

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: '/',
  },
};

interface HomeTool {
  href: string;
  label: string;
  description: string;
  sizes?: { href: string; label: string }[];
}

// Every link is filtered through isIndexableToolPath, so noindexed variants never appear here.
const TOOL_GROUPS: { id: string; heading: string; tools: HomeTool[] }[] = [
  {
    id: 'image',
    heading: 'Image tools',
    tools: [
      { href: '/tools/resize-image-to-kb', label: 'Resize Image in KB', description: 'Crop and resize to exact pixels and a KB limit.' },
      { href: '/tools/photo-signature-joiner', label: 'Photo & Signature Joiner', description: 'Combine photo and signature into one JPG.' },
      { href: '/tools/passport-size-photo-maker', label: 'Passport Size Photo Maker', description: '35×45mm photos and printable A4 / 4×6 sheets.' },
      { href: '/tools/image-compressor', label: 'Image Compressor (Bulk)', description: 'Compress up to 20 JPG, PNG, WebP or HEIC images at once.' },
      { href: '/tools/photo-size-checker', label: 'Photo Size Checker', description: 'Check pixels, KB and the real file format before you upload.' },
      { href: '/tools/heic-to-jpg', label: 'HEIC to JPG', description: 'Convert iPhone photos to JPG.' },
      { href: '/tools/resize-image', label: 'Resize Image (px, cm, inch)', description: 'Set an exact size in pixels, cm, mm, inches or percent.' },
    ],
  },
  {
    id: 'pdf',
    heading: 'PDF tools',
    tools: [
      {
        href: '/tools/compress-pdf',
        label: 'Compress PDF',
        description: 'Reduce a PDF to 50KB–500KB or a custom size.',
        sizes: [50, 100, 200, 300, 500].map((kb) => ({ href: `/tools/compress-pdf?size=${kb}`, label: `${kb}KB` })),
      },
      { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Combine images into one PDF, optionally under a KB limit.' },
      { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Combine PDFs and photos into one file in any order.' },
      { href: '/tools/split-pdf', label: 'Split PDF', description: 'Extract pages or split a PDF into parts.' },
      { href: '/tools/organize-pdf', label: 'Organize PDF', description: 'Reorder, remove and rotate pages with previews.' },
      { href: '/tools/pdf-to-jpg', label: 'PDF to JPG', description: 'Turn PDF pages into JPG or PNG images.' },
    ],
  },
  {
    id: 'size',
    heading: 'By size',
    tools: [
      { href: '/tools/resize-image-to-kb', label: 'Resize Image in KB', description: 'Set an exact pixel size and a maximum KB.' },
      { href: '/tools/signature-resize', label: 'Signature Resizer', description: 'Crop, clean and trim signatures to the required box.' },
      { href: '/tools/photo-size-checker', label: 'Photo Size Checker', description: 'Verify the pixel and KB size before uploading.' },
      { href: '/tools/compress-pdf', label: 'Compress PDF', description: 'Shrink a PDF to a KB limit for email or upload.' },
    ],
  },
].map((group) => ({
  ...group,
  tools: group.tools.filter((tool) => isIndexableToolPath(tool.href)),
}));

const HOME_GUIDE_SLUGS = [
  'kb-pixels-dpi-explained',
  'reduce-photo-size-in-kb-on-phone',
  'compress-pdf-for-online-application',
  'heic-to-jpg-iphone-photo-uploads',
];

export default function Home() {
  const guides = HOME_GUIDE_SLUGS.map(getGuideBySlug).filter(
    (guide): guide is NonNullable<typeof guide> => !!guide && isGuideIndexable(guide)
  );

  const faqItems = [
    {
      q: 'Is my photo uploaded to a server?',
      a: 'No. Every KbSnap tool, for photos, signatures and PDFs, works in your browser. Cropping, resizing, compressing and merging all happen on your device, and your files are never uploaded.',
    },
    {
      q: 'What if a website asks for a specific size or format?',
      a: 'Enter the exact width, height and maximum KB the site states, then check the result panel before you download: it shows the final pixel size, file size and format. KbSnap does not guess requirements for you, so always use the numbers from the upload instructions you were given.',
    },
    {
      q: 'Can I adjust brightness and contrast?',
      a: 'Yes. Brightness, contrast, and signature-cleanup sliders help you fine-tune your image before download.',
    },
    {
      q: 'What file format do I get?',
      a: 'It depends on the tool. Resize Image in KB and the signature tools save a real JPEG at or below your KB limit, re-encoding PNG, HEIC or WebP input. The converters save the format in their name (for example JPG to PNG or JPG to WebP), and the PDF tools save PDF. JPG cannot store transparency, so transparent areas are filled with a solid colour, usually white.',
    },
    {
      q: 'How do I resize a photo to 20KB or 50KB?',
      a: 'Open Resize Image in KB, add your photo, type 20 or 50 as the KB limit and set the pixel size you need. The tool shows the final file size before you download. If a photo will not go that low at full size, use a smaller pixel size.',
    },
    {
      q: 'How do I compress a PDF to 100KB or 200KB?',
      a: 'Open Compress PDF, add the file and pick 100KB, 200KB or a custom limit. Compression is best effort: text-heavy and short PDFs shrink easily, while long scanned PDFs may need fewer pages or a lower scan quality to fit.',
    },
    {
      q: 'What else can KbSnap do besides resizing photos?',
      a: 'There are tools to compress images in bulk, convert between HEIC, PNG, WebP and JPG, make passport size photo sheets, add watermarks, and compress, merge, split, organize, rotate, number and convert PDFs.',
    },
    {
      q: 'Is KbSnap free?',
      a: 'Yes. All tools are free to use, with no sign-up and no watermark. The site is supported by ads.',
    },
  ];

  // Schema.org SoftwareApplication
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'KbSnap.in',
    description: DESCRIPTION,
    applicationCategory: 'Productivity',
    operatingSystem: 'Web',
    url: 'https://www.kbsnap.in',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    author: {
      '@type': 'Organization',
      name: 'KbSnap.in',
      url: 'https://www.kbsnap.in',
    },
  };

  // Schema.org Organization
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'KbSnap.in',
    url: 'https://www.kbsnap.in',
    logo: 'https://www.kbsnap.in/kbsnap-logo.svg',
    description: 'Free image, signature and PDF tools. Files are processed in your browser and are not uploaded.',
    founder: OWNER_PERSON_SCHEMA,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      email: CONTACT_EMAIL,
    },
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'KbSnap.in',
    url: 'https://www.kbsnap.in',
    description: DESCRIPTION,
  };

  // Schema.org FAQPage
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <main>
      {/* Schema.org Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Hero Section */}
      <HeroSection />

      {/* Popular Tools */}
      <section className="max-w-6xl mx-auto px-3 sm:px-4 py-12 md:py-16">
        <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Popular Tools</h2>
        <div className="space-y-8 sm:space-y-10">
          {TOOL_GROUPS.map((group) => (
            <div key={group.id}>
              <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">{group.heading}</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {group.tools.map((tool) => (
                  <li key={tool.href} className="relative flex flex-col rounded-xl border bg-white p-4 md:p-5 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                    <a href={tool.href} className="font-semibold text-base text-blue-700 after:absolute after:inset-0 after:rounded-xl after:content-['']">
                      {tool.label}
                    </a>
                    <p className="mt-1 text-sm text-gray-600">{tool.description}</p>
                    {tool.sizes && tool.sizes.length > 0 && (
                      <div className="relative z-10 mt-3 flex flex-wrap gap-2">
                        {tool.sizes.map((size) => (
                          <a
                            key={size.href}
                            href={size.href}
                            aria-label={`${tool.label} to ${size.label}`}
                            className="inline-flex min-h-10 items-center rounded-full border border-blue-200 bg-blue-50 px-3 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            {size.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <a href="/tools" className="mt-6 sm:mt-8 inline-block font-semibold text-blue-700 hover:underline">
          Browse all tools →
        </a>
      </section>

      {/* Features Showcase */}
      <FeaturesShowcase />

      {/* How It Works */}
      <section className="py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-3 sm:px-4">
          <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-center">How It Works</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              { step: '1', title: 'Choose', desc: 'Pick the right utility' },
              { step: '2', title: 'Add your file', desc: 'Upload a photo, signature or PDF' },
              { step: '3', title: 'Set & adjust', desc: 'Choose the exact size and crop' },
              { step: '4', title: 'Download', desc: 'Review and save the file' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="bg-blue-600 text-white rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center text-lg sm:text-xl font-bold mx-auto mb-3 sm:mb-4">
                  {item.step}
                </div>
                <h3 className="font-bold mb-1 sm:mb-2 text-sm sm:text-base">{item.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How files are processed */}
      <section className="bg-gray-50" aria-labelledby="how-files-are-processed">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-10 sm:py-12">
          <h2 id="how-files-are-processed" className="text-2xl sm:text-3xl font-bold mb-4">
            How your files are processed
          </h2>
          <div className="space-y-3 text-gray-700 leading-relaxed">
            <p>
              Every tool runs inside your browser tab. Photos are decoded and re-encoded with the browser&apos;s own canvas,
              and bulk compression runs in a background worker so the page stays responsive. PDF pages are rendered with
              pdf.js, and merge, split, organize and page-number jobs run with pdf-lib in a worker. The file you choose is
              never sent to KbSnap or to anyone else.
            </p>
            <p>
              What does leave your device is ordinary site traffic: Google Analytics usage events (the tool name and a rough
              output-size range, never file names or contents), technical error reports that name the tool and step but not
              your file, Google ads on content pages, and anything you choose to send through the contact form. Details are
              in the{' '}
              <a href="/privacy" className="font-semibold text-blue-700 underline">privacy policy</a>.
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Images: JPG, PNG, WebP and iPhone HEIC up to 20MB each; up to 20 at once in the Image Compressor.</li>
              <li>PDFs: one file up to 50MB; PDF to JPG or PNG converts up to 100 pages per run.</li>
              <li>Because the work happens on your device, very large files can be slow on older phones.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <ComparisonTable />

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-3 sm:px-4 py-8 sm:py-12">
        <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Frequently Asked Questions</h2>
        <div className="space-y-3 sm:space-y-6">
          {faqItems.map((faq) => (
            <div key={faq.q} className="border rounded-lg p-4 sm:p-6 hover:shadow-md transition">
              <h3 className="font-bold text-base sm:text-lg mb-2 sm:mb-3">{faq.q}</h3>
              <p className="text-gray-700 text-sm sm:text-base leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Guides Section */}
      <section className="bg-blue-50 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto px-3 sm:px-4">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Guides & Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {guides.map((guide) => (
              <a
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="border bg-white rounded-lg p-4 sm:p-6 hover:shadow-lg transition hover:border-blue-400 min-h-40 sm:min-h-44 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-bold text-base sm:text-lg mb-2">{guide.title}</h3>
                  <p className="text-sm text-gray-600">{guide.description}</p>
                </div>
                <span className="text-blue-600 font-semibold text-sm mt-3 sm:mt-4 inline-block">Read More →</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

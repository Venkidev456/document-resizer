import { getAllExams } from '@/data/exams';
import { getGuideBySlug } from '@/data/guides';
import HeroSection from '@/components/HeroSection';
import CategoryGrid from '@/components/CategoryGrid';
import FeaturesShowcase from '@/components/FeaturesShowcase';
import ExamRequirementsTable from '@/components/ExamRequirementsTable';
import ComparisonTable from '@/components/ComparisonTable';
import { CONTACT_EMAIL, OWNER_PERSON_SCHEMA } from '@/lib/site';
import { getVerifiedExamIds } from '@/data/specVerification';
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
      { href: '/tools/photo-size-checker', label: 'Photo Size Checker', description: 'Will your photo be accepted? Check it before you upload.' },
      { href: '/tools/heic-to-jpg', label: 'HEIC to JPG', description: 'Convert iPhone photos to JPG.' },
      { href: '/tools/pan-card-photo-resize', label: 'PAN Card Photo Resize', description: 'Photo and signature for PAN applications.' },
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
        sizes: [50, 100, 200, 300, 500].map((kb) => ({ href: `/tools/compress-pdf-to-${kb}kb`, label: `${kb}KB` })),
      },
      { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Combine images into one PDF, optionally under a KB limit.' },
      { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Combine PDFs and photos into one file, losslessly.' },
      { href: '/tools/split-pdf', label: 'Split PDF', description: 'Extract pages or split a PDF into parts.' },
      { href: '/tools/organize-pdf', label: 'Organize PDF', description: 'Reorder, remove and rotate pages with previews.' },
      { href: '/tools/pdf-to-jpg', label: 'PDF to JPG', description: 'Turn PDF pages into JPG or PNG images.' },
    ],
  },
  {
    id: 'size',
    heading: 'By size',
    tools: [
      { href: '/tools/resize-image-to-20kb', label: 'Resize Image to 20KB', description: 'For signatures and small photo slots.' },
      { href: '/tools/resize-image-to-50kb', label: 'Resize Image to 50KB', description: 'The most common exam photo limit.' },
      { href: '/tools/resize-image-to-100kb', label: 'Resize Image to 100KB', description: 'For certificates and larger photos.' },
      { href: '/tools/resize-image-to-200kb', label: 'Resize Image to 200KB', description: 'Scans and high-quality photos.' },
      { href: '/tools/signature-resize-10kb-to-20kb', label: 'Signature 10KB to 20KB', description: 'Hit both the minimum and maximum.' },
      { href: '/tools/merge-pdf-under-200kb', label: 'Merge PDF under 200KB', description: 'Combine documents into one PDF under 200KB.' },
    ],
  },
].map((group) => ({
  ...group,
  tools: group.tools
    .filter((tool) => isIndexableToolPath(tool.href))
    .map((tool) => ({ ...tool, sizes: tool.sizes?.filter((size) => isIndexableToolPath(size.href)) })),
}));

const HOME_GUIDE_SLUGS = [
  'passport-vs-exam-photo',
  'photo-rejection-reasons',
  'compress-pdf-for-online-application',
  'reduce-photo-size-in-kb-on-phone',
];

export default function Home() {
  const exams = getAllExams();
  const verifiedCount = getVerifiedExamIds().length;
  const featuredExams = ['upsc', 'ssc-cgl', 'neet-ug', 'ibps'].map(
    (id) => exams.find((e) => e.id === id)
  );

  const guides = HOME_GUIDE_SLUGS.map(getGuideBySlug).filter(
    (guide): guide is NonNullable<typeof guide> => !!guide && isGuideIndexable(guide)
  );

  const faqItems = [
    {
      q: 'Is my photo uploaded to a server?',
      a: 'No. Every KbSnap tool, for photos, signatures and PDFs, works in your browser. Cropping, resizing, compressing and merging all happen on your device, and your files are never uploaded.',
    },
    {
      q: 'Will this work for my exam?',
      a: `KbSnap has presets for ${exams.length} Indian exams (SSC, NEET, UPSC, IBPS, RRB, GATE, state PSCs and more); ${verifiedCount} of them are checked against the current official notification. For any other exam, enter the pixel size and KB limit from your notification. Always confirm the final rule in the official notice.`,
    },
    {
      q: 'Can I adjust brightness and contrast?',
      a: 'Yes. Brightness, contrast, and signature-cleanup sliders help you fine-tune your image before download.',
    },
    {
      q: 'What file format do I get?',
      a: 'A JPEG file compressed to your exam\'s exact KB range. If you upload PNG, HEIC, or WebP, we re-encode to real JPEG automatically.',
    },
    {
      q: 'How do I resize a photo to 20KB or 50KB?',
      a: 'Open Resize Image in KB, add your photo, type 20 or 50 as the KB limit and set the pixel size your form asks for. The tool shows the final file size before you download. If a photo will not go that low at full size, use a smaller pixel size.',
    },
    {
      q: 'How do I compress a PDF to 100KB or 200KB?',
      a: 'Open Compress PDF, add the file and pick 100KB, 200KB or a custom limit. Compression is best effort: text-heavy and short PDFs shrink easily, while long scanned PDFs may need fewer pages or a lower scan quality to fit.',
    },
    {
      q: 'Does KbSnap work for PDFs and images, not only exams?',
      a: 'Yes. Besides the exam presets, there are general tools to resize and compress images, convert HEIC, PNG and WebP to JPG, make passport size photos, and compress, merge, split, organize and convert PDFs, for any form or portal.',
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
    description: 'Free photo, signature and PDF tools for exam and application forms. Files are processed in your browser.',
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
      <HeroSection verifiedCount={verifiedCount} />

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
          Browse image tools →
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

      <div className="bg-gray-50">
        <section className="max-w-6xl mx-auto px-3 sm:px-4 py-8 sm:py-12">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Popular utility tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { href: '/tools/resize-image-to-kb', label: 'Resize Image in KB', desc: 'Exact pixels and KB target' },
              { href: '/tools/signature-resize', label: 'Signature Resizer', desc: 'Clean and resize signatures' },
              { href: '/tools/compress-pdf', label: 'Compress PDF', desc: 'Reduce PDF size for forms' },
              { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', desc: 'Turn images into a single PDF' },
            ].map((tool) => (
              <a
                key={tool.href}
                href={tool.href}
                className="border rounded-lg bg-white p-4 sm:p-6 hover:shadow-lg transition hover:border-blue-400 min-h-32 sm:min-h-36 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-bold text-base sm:text-lg mb-2">{tool.label}</h3>
                  <p className="text-sm text-gray-600 mb-3 sm:mb-4">{tool.desc}</p>
                </div>
                <span className="text-blue-600 font-semibold text-sm">Launch Tool →</span>
              </a>
            ))}
          </div>
        </section>
      </div>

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

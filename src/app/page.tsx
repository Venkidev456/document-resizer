import { getAllExams } from '@/data/exams';
import { GUIDES } from '@/data/guides';
import HeroSection from '@/components/HeroSection';
import CategoryGrid from '@/components/CategoryGrid';
import FeaturesShowcase from '@/components/FeaturesShowcase';
import ExamRequirementsTable from '@/components/ExamRequirementsTable';
import ComparisonTable from '@/components/ComparisonTable';
import { CONTACT_EMAIL, OWNER_PERSON_SCHEMA } from '@/lib/site';
import { getVerifiedExamIds } from '@/data/specVerification';
import { isLandingIndexable } from '@/lib/indexing';

export const metadata = {
  title: 'Free Exam Photo Resize Online | SSC, NEET, UPSC, IBPS | KbSnap',
  description: 'Resize exam photos and signatures for SSC, NEET, UPSC, IBPS and 100+ other Indian government exams. Free, private, and works in your browser.',
  alternates: {
    canonical: '/',
  },
};

const POPULAR_TOOLS = [
  { href: '/tools/ssc-photo-resizer', label: 'SSC Photo & Signature Resizer' },
  { href: '/tools/photo-signature-joiner', label: 'Photo & Signature Joiner' },
  { href: '/tools/add-name-date-on-photo', label: 'Add Name & Date on Photo' },
  { href: '/tools/passport-size-photo-maker', label: 'Passport Size Photo Maker' },
  { href: '/tools/resize-image-to-20kb', label: 'Resize Image to 20KB' },
  { href: '/tools/resize-image-to-50kb', label: 'Resize Image to 50KB' },
  { href: '/tools/resize-image-to-100kb', label: 'Resize Image to 100KB' },
  { href: '/tools/resize-image-to-200kb', label: 'Resize Image to 200KB' },
  { href: '/tools/image-compressor', label: 'Image Compressor (Bulk)' },
  { href: '/tools/signature-resize-10kb-to-20kb', label: 'Signature Resize 10KB–20KB' },
  { href: '/tools/compress-pdf-to-50kb', label: 'Compress PDF to 50KB' },
  { href: '/tools/compress-pdf-to-100kb', label: 'Compress PDF to 100KB' },
  { href: '/tools/compress-pdf-to-200kb', label: 'Compress PDF to 200KB' },
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF Converter' },
  { href: '/tools/merge-pdf', label: 'Merge PDF' },
  { href: '/tools/pdf-to-jpg', label: 'PDF to JPG' },
  { href: '/tools/split-pdf', label: 'Split PDF' },
  { href: '/tools/jpg-to-pdf-under-100kb', label: 'JPG to PDF Under 100KB' },
  { href: '/tools/jpg-to-pdf-under-200kb', label: 'JPG to PDF Under 200KB' },
];

export default function Home() {
  const exams = getAllExams();
  const verifiedCount = getVerifiedExamIds().length;
  const featuredExams = ['upsc', 'ssc-cgl', 'neet-ug', 'ibps'].map(
    (id) => exams.find((e) => e.id === id)
  );

  const faqItems = [
    {
      q: 'Is my photo uploaded to a server?',
      a: 'No. Every image operation (crop, resize, compress) happens in your browser using the Canvas API. Your photo never leaves your device.',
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
  ];

  // Schema.org SoftwareApplication
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'KbSnap.in',
    description: 'Free exam photo resizer for Indian government exams',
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
    description: 'Free exam photo resizer for Indian government exams - 100% private, client-side processing',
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
    description: 'Free exam photo resizer for Indian government exams',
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

      {/* Category Grid */}
      <CategoryGrid />

      {/* Featured Exams */}
      <section className="max-w-6xl mx-auto px-3 sm:px-4 py-8 sm:py-12">
        <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {featuredExams.map((exam) =>
            exam ? (
              <a
                key={exam.id}
                href={`/resize/${exam.id}`}
                className="border rounded-lg p-4 sm:p-6 hover:shadow-lg transition hover:border-blue-400 min-h-32 sm:min-h-36 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-bold text-base sm:text-lg mb-2">{exam.name}</h3>
                  <p className="text-sm text-gray-600 mb-3 sm:mb-4">{exam.documents.length} documents</p>
                </div>
                <span className="text-blue-600 font-semibold text-sm">Launch Tool →</span>
              </a>
            ) : null
          )}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-3 sm:px-4 pb-8 sm:pb-12">
        <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Popular Tools</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {POPULAR_TOOLS.filter((tool) => isLandingIndexable(tool.href.replace('/tools/', ''))).map((tool) => (
            <a
              key={tool.href}
              href={tool.href}
              className="border rounded-lg p-4 hover:shadow-lg transition hover:border-blue-400 min-h-12 font-semibold text-sm sm:text-base text-blue-700"
            >
              {tool.label}
            </a>
          ))}
        </div>
      </section>

      {/* Features Showcase */}
      <FeaturesShowcase />

      {/* Exam Requirements Table */}
      <ExamRequirementsTable />

      {/* Comparison Table */}
      <ComparisonTable />

      {/* How It Works */}
      <section className="bg-gray-50 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto px-3 sm:px-4">
          <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-center">How It Works</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {[
              { step: '1', title: 'Pick Exam', desc: 'Select your exam and document type' },
              { step: '2', title: 'Upload', desc: 'Upload your photo or signature' },
              { step: '3', title: 'Adjust', desc: 'Crop, zoom, and fine-tune brightness' },
              { step: '4', title: 'Download', desc: 'Get your exact-size, compressed image' },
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
            {GUIDES.slice(0, 4).map((guide) => (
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

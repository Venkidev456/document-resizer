import { getAllExams } from '@/data/exams';
import { GUIDES } from '@/data/guides';
import HeroSection from '@/components/HeroSection';
import CategoryGrid from '@/components/CategoryGrid';
import FeaturesShowcase from '@/components/FeaturesShowcase';
import ExamRequirementsTable from '@/components/ExamRequirementsTable';
import ComparisonTable from '@/components/ComparisonTable';

export const metadata = {
  title: 'KbSnap.in — Free Exam Photo Resizer for Indian Government Exams',
  description: 'Crop and compress photos for SSC, NEET, UPSC, IBPS, and 100+ other exams. 100% client-side, no servers.',
};

export default function Home() {
  const exams = getAllExams();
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
      a: 'We support 100+ Indian government exams (SSC, NEET, UPSC, IBPS, RRB, GATE, TNPSC, and many more). Check the full exam list.',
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
    description: 'Free AI-powered exam photo resizer for Indian government exams',
    applicationCategory: 'Productivity',
    operatingSystem: 'Web',
    url: 'https://www.kbsnap.in',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '1200',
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
    logo: 'https://www.kbsnap.in/logo.png',
    description: 'Free exam photo resizer for Indian government exams - 100% private, client-side processing',
    sameAs: [
      'https://twitter.com/kbsnapin',
      'https://www.facebook.com/kbsnapin',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      email: 'support@kbsnap.in',
    },
  };

  // Schema.org WebSite with SearchAction
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'KbSnap.in',
    url: 'https://www.kbsnap.in',
    description: 'Free AI-powered exam photo resizer for Indian government exams',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://www.kbsnap.in?search={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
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

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-3 sm:px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 mb-6 sm:mb-8">
            <div>
              <h4 className="font-bold text-white mb-2 sm:mb-4 text-sm sm:text-base">KbSnap.in</h4>
              <p className="text-xs sm:text-sm leading-relaxed">Free, client-side exam photo resizer for Indian government exams.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-2 sm:mb-4 text-sm sm:text-base">Tools</h4>
              <ul className="text-xs sm:text-sm space-y-1 sm:space-y-2">
                <li><a href="/tools" className="hover:text-white">All Exams</a></li>
                <li><a href="/resize/upsc" className="hover:text-white">UPSC</a></li>
                <li><a href="/resize/neet-ug" className="hover:text-white">NEET</a></li>
                <li><a href="/resize/ssc-cgl" className="hover:text-white">SSC</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-2 sm:mb-4 text-sm sm:text-base">Guides</h4>
              <ul className="text-xs sm:text-sm space-y-1 sm:space-y-2">
                <li><a href="/guides/passport-vs-exam-photo" className="hover:text-white">Photo Guide</a></li>
                <li><a href="/guides/photo-rejection-reasons" className="hover:text-white">Rejection Reasons</a></li>
                <li><a href="/guides/how-to-scan-signature" className="hover:text-white">Scan Signature</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-2 sm:mb-4 text-sm sm:text-base">Legal</h4>
              <ul className="text-xs sm:text-sm space-y-1 sm:space-y-2">
                <li><a href="/privacy" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="/terms" className="hover:text-white">Terms of Service</a></li>
                <li><a href="/sitemap.xml" className="hover:text-white">Sitemap</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-6 sm:pt-8 text-xs sm:text-sm text-center">
            <p>&copy; 2026 KbSnap.in. All exams processed locally. No data ever uploaded.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}

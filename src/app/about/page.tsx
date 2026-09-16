import { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About KbSnap.in | Free Exam Photo Resizer',
  description: 'Learn about KbSnap.in — the free, privacy-first exam photo resizer trusted by thousands of Indian government exam aspirants.',
  keywords: 'about kbsnap, exam resizer, photo resize, privacy',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About KbSnap.in',
    description: 'The free exam photo resizer trusted by thousands.',
    type: 'website',
  },
};

export default function AboutPage() {
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About KbSnap.in',
    description: metadata.description,
    url: `${SITE_URL}/about`,
    mainEntity: {
      '@type': 'Organization',
      name: 'KbSnap.in',
      url: SITE_URL,
      logo: `${SITE_URL}/kbsnap-logo.svg`,
    },
  };

  const stats = [
    { number: '100+', label: 'Exams Supported' },
    { number: '112K+', label: 'Photos Processed' },
    { number: '99.8%', label: 'Success Rate' },
    { number: '0', label: 'Data Breaches' },
  ];

  const values = [
    {
      icon: '🔒',
      title: 'Privacy First',
      description: 'All processing happens in your browser. We never store or upload your photos to any server.',
    },
    {
      icon: '⚡',
      title: 'Lightning Fast',
      description: 'Get results in milliseconds. No waiting, no queues, no registration needed.',
    },
    {
      icon: '💯',
      title: 'Precision Guaranteed',
      description: 'Our algorithm ensures photos match exact specifications required by exam boards.',
    },
    {
      icon: '🎁',
      title: 'Always Free',
      description: 'No hidden costs, no ads, no watermarks. Just a helpful tool for students.',
    },
  ];

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />

      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About KbSnap.in</h1>
          <p className="text-lg text-blue-100 mb-4">
            Helping thousands of Indian government exam aspirants prepare perfect application photos in seconds.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-blue-50 border-l-4 border-blue-600 rounded-lg p-8 mb-12">
          <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
          <p className="text-gray-700 text-lg leading-relaxed mb-4">
            Photo rejections shouldn't derail your career. Every year, thousands of qualified candidates face application rejections — not because of their qualifications, but because their photos don't meet technical specifications.
          </p>
          <p className="text-gray-700 text-lg leading-relaxed">
            KbSnap.in exists to solve this problem. We built a free, privacy-first tool that automatically resizes and compresses exam photos to exact board specifications, so you can focus on what matters: your preparation.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">By The Numbers</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white rounded-lg p-6 text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">{stat.number}</div>
                <div className="text-gray-600 font-semibold">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-12 text-center">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {values.map((value) => (
            <div key={value.title} className="bg-white border rounded-lg p-8 hover:shadow-lg transition">
              <div className="text-5xl mb-4">{value.icon}</div>
              <h3 className="text-xl font-bold mb-3">{value.title}</h3>
              <p className="text-gray-600">{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Technology */}
      <section className="bg-blue-50 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8">Technology Behind KbSnap</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold mb-2">Client-Side Processing</h3>
              <p className="text-gray-700">
                We use modern Web APIs (Canvas API, ImageData) to process images entirely in your browser. Your photos never leave your device.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2">Binary Search Compression</h3>
              <p className="text-gray-700">
                Our algorithm performs 15 iterations of binary search to compress your image to your exam's exact KB target — within 1-2KB precision.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2">HEIC/iPhone Support</h3>
              <p className="text-gray-700">
                Automatic detection and conversion of iPhone HEIC/HEIF photos to JPEG, with EXIF orientation correction.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2">Responsive Design</h3>
              <p className="text-gray-700">
                Works seamlessly on mobile, tablet, and desktop — upload from your phone and download ready for submission.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-8">Who We Serve</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border-l-4 border-blue-600">
            <div className="text-3xl mb-3">🎓</div>
            <h3 className="font-bold mb-2">Central Exams</h3>
            <p className="text-sm text-gray-700">UPSC, SSC, NEET, JEE, RRB, GATE, and more.</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border-l-4 border-green-600">
            <div className="text-3xl mb-3">🏦</div>
            <h3 className="font-bold mb-2">Banking & Finance</h3>
            <p className="text-sm text-gray-700">IBPS, SBI, RBI, NABARD, and other banks.</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border-l-4 border-purple-600">
            <div className="text-3xl mb-3">📍</div>
            <h3 className="font-bold mb-2">State & Local Exams</h3>
            <p className="text-sm text-gray-700">State PSCs, Police, Judiciary, and more.</p>
          </div>
        </div>
      </section>

      {/* Contact & Support */}
      <section className="bg-gray-900 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Have Questions?</h2>
          <p className="text-gray-300 mb-8">
            We're here to help! Check our guides or reach out with feedback about improving KbSnap.
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <a href="/guides/passport-vs-exam-photo" className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition">
              Read Guides
            </a>
            <a href="/" className="px-8 py-3 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 transition">
              Back to Home
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

import { Metadata } from 'next';
import { CONTACT_EMAIL, CONTENT_UPDATED, OWNER, OWNER_PERSON_SCHEMA, SITE_URL } from '@/lib/site';
import { GUIDES } from '@/data/guides';
import { TOOL_CATALOG } from '@/data/toolCatalog';
import { PAGE_META } from '@/data/pageMeta';

export const metadata: Metadata = {
  ...PAGE_META['/about'],
  keywords: 'about kbsnap, photo resizer, pdf compressor, privacy',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    images: ['/kbsnap-social.png'],
    ...PAGE_META['/about'],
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
      founder: OWNER_PERSON_SCHEMA,
      email: CONTACT_EMAIL,
    },
  };

  const toolCount = TOOL_CATALOG.reduce((total, group) => total + group.tools.length, 0);
  const reviewedOn = new Date(`${CONTENT_UPDATED}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const stats = [
    { number: String(toolCount), label: 'Free Tools' },
    { number: String(GUIDES.length), label: 'In-depth Guides' },
    { number: '0', label: 'Files Uploaded to Our Servers' },
  ];

  const values = [
    {
      icon: '🔒',
      title: 'Privacy First',
      description: 'All processing happens in your browser. We never store or upload your photos to any server.',
    },
    {
      icon: '⚡',
      title: 'No Upload Queue',
      description: 'Processing starts on your device as soon as you add a file. There is no server queue and no registration.',
    },
    {
      icon: '💯',
      title: 'Checked Before Download',
      description: 'The size tools show the final pixel size and KB of every result, with a pass/fail check against the limits you set, before you download.',
    },
    {
      icon: '🎁',
      title: 'Always Free',
      description: 'No signup, no watermarks and no daily limits. The site is supported by ads so the tools can stay free.',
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
            Free, private tools to resize, compress and convert images, signatures and PDFs, right in your browser.
          </p>
        </div>
      </section>

      {/* Owner */}
      <section className="max-w-4xl mx-auto px-4 pt-16" data-testid="site-owner">
        <h2 className="text-3xl font-bold mb-6">Who Runs KbSnap</h2>
        <div className="space-y-4 text-gray-700 text-lg leading-relaxed">
          <p>
            Hi, I&apos;m <strong>{OWNER.name}</strong>, a developer based in {OWNER.city}, {OWNER.region}. I&apos;m
            passionate about building simple tools that are genuinely useful to people in their everyday tasks.
          </p>
          <p>
            I built KbSnap after seeing how often people lose time because a photo, signature or PDF is a few pixels or
            kilobytes outside a website&apos;s upload rules, and how often the usual fix means sending personal documents
            to an unknown server. I wanted a tool that keeps documents on your own device and shows the exact pixel and
            KB size before you download, so I built one that runs entirely in your browser.
          </p>
          <p>
            I write the guides, test every tool with real photos and documents, and fix every reported problem myself.
            If something on the site is wrong or out of date, email me at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-700 underline">{CONTACT_EMAIL}</a>.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-blue-50 border-l-4 border-blue-600 rounded-lg p-8 mb-12">
          <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
          <p className="text-gray-700 text-lg leading-relaxed mb-4">
            A file that is too big, in the wrong format or the wrong shape shouldn&apos;t hold you up. Upload boxes, email attachments and websites all have limits, and a photo, signature or PDF is often a few pixels or kilobytes outside them.
          </p>
          <p className="text-gray-700 text-lg leading-relaxed">
            KbSnap.in exists to solve this problem. It is a free, privacy-first set of tools that resizes, compresses and converts images, signatures and PDFs to the exact pixel size, KB limit and format you need, without sending your files anywhere.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">By The Numbers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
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
                Images are decoded and re-encoded with the browser&apos;s Canvas API, PDF pages are rendered with pdf.js, and PDFs are assembled with pdf-lib. Heavy jobs run in Web Workers so the page stays responsive. Your files never leave your device.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2">Binary Search Compression</h3>
              <p className="text-gray-700">
                KbSnap binary-searches the JPEG quality setting to find the highest quality that still fits inside your KB range, and reduces the pixel size only when quality alone is not enough.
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
                Works on mobile, tablet and desktop. Pick a file from your phone and save the result straight back to it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial policy */}
      <section className="max-w-4xl mx-auto px-4 py-16" data-testid="editorial-policy">
        <h2 className="text-3xl font-bold mb-6">How We Build and Maintain the Tools and Guides</h2>
        <div className="space-y-4 text-gray-700 leading-relaxed">
          <p>
            Upload rules differ from site to site and change over time, so KbSnap does not tell you what a particular
            website requires. Instead, every tool lets you type the exact numbers from your own instructions and shows
            whether the finished file meets them. Here is how we keep the site useful:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Testing:</strong> every tool has automated tests that run real JPG, PNG and PDF files through it
              in desktop and mobile browser engines, and the tests run again before every change goes live.
            </li>
            <li>
              <strong>Reviews:</strong> tools and guides were last reviewed on{' '}
              <time dateTime={CONTENT_UPDATED}>{reviewedOn}</time>. Each guide shows the date it was last updated.
            </li>
            <li>
              <strong>Corrections:</strong> if a website rejects a file made with KbSnap, or a guide is wrong or out of
              date, please <a href="/contact" className="text-blue-700 underline">tell us</a>. We read every report and
              fix the tool or the guide.
            </li>
            <li>
              <strong>Independence:</strong> KbSnap is not affiliated with any website or organisation whose upload
              rules you may be following. Always confirm the final requirement in the instructions you were given.
            </li>
          </ul>
        </div>
      </section>

      {/* Testing */}
      <section className="max-w-4xl mx-auto px-4 pb-4" data-testid="how-we-test">
        <h2 className="text-3xl font-bold mb-6">How We Test Our Tools</h2>
        <div className="space-y-4 text-gray-700 leading-relaxed">
          <p>
            Before any change goes live, an automated test suite opens every tool in four browser setups and runs real
            files through it from start to download:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Browsers:</strong> Chrome on desktop and on an Android phone (Pixel 7 profile), and Safari&apos;s
              engine on desktop and on an iPhone (iPhone 12 profile).
            </li>
            <li>
              <strong>Files:</strong> JPG, PNG and WebP images, and multi-page PDFs. The suite also feeds in a corrupted PDF
              and a password-protected PDF to check that the tools explain the problem instead of failing silently.
            </li>
            <li>
              <strong>Checks:</strong> the pixel size and KB size of each result, that the download button appears only when
              a file is ready, and, for the main image and PDF tools, that no network request carries your file off the device.
            </li>
          </ul>
          <h3 className="text-lg font-bold text-gray-900 pt-2">Known limits</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>Image tools accept up to 20 images of 20MB each; PDF page tools accept one PDF of up to 50MB.</li>
            <li>Password-protected PDFs can&apos;t be opened. Remove the password in your PDF viewer first.</li>
            <li>Animated WebP and Live Photos are saved as a single still image.</li>
            <li>Very large photos and long PDFs can be slow on older phones, because all the work happens on your device.</li>
          </ul>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-8">Who Uses KbSnap</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border-l-4 border-blue-600">
            <div className="text-3xl mb-3">📤</div>
            <h3 className="font-bold mb-2">Uploads with size limits</h3>
            <p className="text-sm text-gray-700">Any upload box that asks for a set pixel size, file format or maximum KB for a photo, signature or document.</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border-l-4 border-green-600">
            <div className="text-3xl mb-3">✉️</div>
            <h3 className="font-bold mb-2">Email and sharing</h3>
            <p className="text-sm text-gray-700">Shrinking photos and scanned PDFs so they fit attachment limits and open on any device.</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border-l-4 border-purple-600">
            <div className="text-3xl mb-3">💼</div>
            <h3 className="font-bold mb-2">Everyday documents</h3>
            <p className="text-sm text-gray-700">Converting image formats and merging, splitting, rotating and numbering PDF pages.</p>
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
            <a href="/guides" className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition">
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

import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Signature Resizer Online — Exact Size & KB, Free | kbsnap.in',
  description: 'Resize your signature for exam forms and government applications with exact dimensions, custom KB targets, and instant browser-side processing. Free, no signup.',
  keywords: [
    'signature resize',
    'resize signature',
    'signature resizer',
    'signature compressor',
    'signature resize in kb',
    'size of signature',
  ],
  alternates: {
    canonical: 'https://www.kbsnap.in/tools/signature-resize',
  },
  openGraph: {
    title: 'Signature Resizer Online — Exact Size & KB, Free',
    description: 'Prepare your signature for exam and form uploads with precise resizing and compression.',
    type: 'website',
  },
};

const faq = [
  {
    q: 'What is signature resizing used for?',
    a: 'Signature resizing is commonly used for exam applications, bank forms, government portals, and other document uploads that require a clean, correctly sized signature image.',
  },
  {
    q: 'Can I resize my signature to an exact KB?',
    a: 'Yes. Use the browser-based compressor to reduce or tune the signature file size while maintaining legibility and required dimensions for the form you are uploading.',
  },
  {
    q: 'Is the processing done on my device?',
    a: 'Yes. KbSnap processes the image locally in the browser, so your signature stays on your device and is never uploaded to a server.',
  },
];

export default function SignatureResizePage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Signature Resizer',
    url: 'https://www.kbsnap.in/tools/signature-resize',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <main className="container-max py-12">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-600">Signature tools</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Signature Resizer — Resize Signature for Exams &amp; Forms (Free)
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-lg text-slate-600">
              Resize, compress, and prepare your signature for exam portals, application forms, and official uploads without leaving the browser.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900">Prepare a clean exam signature in minutes</h2>
              <div className="mt-6 space-y-4 text-slate-700">
                <p>Use the main resizer to upload your signature, adjust dimensions to your exact requirement, and compress it to a valid KB range.</p>
                <p>For most government or academic forms, the goal is a crisp black/blue signature on plain white paper with adequate margin and enough contrast for portal validation.</p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Open the main resizer
                </Link>
                <Link
                  href="/guides/how-to-scan-signature"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-600"
                >
                  Read signature guide
                </Link>
              </div>
            </section>

            <aside className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
              <h3 className="text-xl font-bold text-slate-900">Why this page ranks</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-700">
                <li>• Targets high-intent terms like “signature resize” and “resize signature”</li>
                <li>• Matches the exact form and exam use case users search for</li>
                <li>• Keeps the tool focused on a single, conversion-ready keyword cluster</li>
                <li>• Reuses the site’s browser-side processing workflow</li>
              </ul>
            </aside>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                title: 'Exact size',
                text: 'Match your form or exam-specific signature width and height to avoid rejection.',
              },
              {
                title: 'Adjust KB',
                text: 'Reduce the file size to a valid target while preserving readability and contrast.',
              },
              {
                title: 'Private processing',
                text: 'Everything is handled on-device in the browser, so no uploads are required.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-3 text-slate-600">{item.text}</p>
              </div>
            ))}
          </div>

          <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900">What to check before upload</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">Best practices</h3>
                <ul className="mt-3 space-y-2 text-slate-600">
                  <li>• Use black or blue ink on plain white paper.</li>
                  <li>• Keep the signature within the frame and leave some margin.</li>
                  <li>• Avoid shadows, speckles, and heavy background clutter.</li>
                  <li>• Keep the signature consistent with your official ID or application records.</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-800">Common form issues</h3>
                <ul className="mt-3 space-y-2 text-slate-600">
                  <li>• Too faint or low-contrast signature</li>
                  <li>• Signature fills the full frame or gets cropped</li>
                  <li>• Wrong aspect ratio for the portal</li>
                  <li>• File size or dimension exceeds the accepted limit</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-2xl font-bold text-slate-900">Signature resizing FAQs</h2>
            <div className="mt-6 space-y-4">
              {faq.map((item) => (
                <div key={item.q} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900">{item.q}</h3>
                  <p className="mt-2 text-slate-600">{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

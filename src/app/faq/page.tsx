import type { Metadata } from 'next';
import Link from 'next/link';
import { signatureFAQ, universalFAQ } from '@/data/faqContent';
import { PAGE_META } from '@/data/pageMeta';

export const metadata: Metadata = {
  ...PAGE_META['/faq'],
  alternates: {
    canonical: '/faq',
  },
  openGraph: {
    ...PAGE_META['/faq'],
    type: 'website',
    url: '/faq',
    images: ['/kbsnap-social.png'],
  },
};

const faqItems = [...universalFAQ, ...signatureFAQ];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map((item) => ({
    '@type': 'Question',
    name: item.name,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.acceptedAnswer.text,
    },
  })),
};

export default function FAQPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">Frequently Asked Questions</h1>
          <p className="text-lg text-blue-100">
            Practical answers for preparing photos, signatures and PDFs for online forms.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16">
        <h2 className="mb-6 text-3xl font-bold">Photo Resizing & Privacy</h2>
        <div className="space-y-4">
          {universalFAQ.map((item) => (
            <details key={item.name} className="rounded-lg border bg-white p-5">
              <summary className="cursor-pointer font-semibold text-gray-900">
                {item.name}
              </summary>
              <p className="mt-3 leading-relaxed text-gray-700">{item.acceptedAnswer.text}</p>
            </details>
          ))}
        </div>

        <h2 className="mb-6 mt-14 text-3xl font-bold">Signature Requirements</h2>
        <div className="space-y-4">
          {signatureFAQ.map((item) => (
            <details key={item.name} className="rounded-lg border bg-white p-5">
              <summary className="cursor-pointer font-semibold text-gray-900">
                {item.name}
              </summary>
              <p className="mt-3 leading-relaxed text-gray-700">{item.acceptedAnswer.text}</p>
            </details>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-4 border-t pt-8">
          <Link href="/" className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700">
            Resize a document
          </Link>
          <Link href="/guides" className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-800 hover:bg-gray-50">
            Browse guides
          </Link>
        </div>
      </section>
    </main>
  );
}
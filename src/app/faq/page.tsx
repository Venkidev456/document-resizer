import type { Metadata } from 'next';
import { signatureFAQ, universalFAQ } from '@/data/faqContent';

export const metadata: Metadata = {
  title: 'FAQ | KbSnap.in — Exam Photo & Signature Questions',
  description: 'Read the most common exam photo and signature resizing questions. Learn how KbSnap works, what file formats it supports, and how to pass document size checks.',
  keywords: ['exam photo FAQ', 'signature resize FAQ', 'photo size questions', 'exam document requirements'],
  alternates: {
    canonical: 'https://www.kbsnap.in/faq',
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
    <main className="container-max py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="max-w-4xl mx-auto">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Help Center</p>
          <h1 className="text-4xl md:text-5xl font-bold mt-3">Frequently Asked Questions</h1>
          <p className="mt-4 text-gray-600 text-lg">
            Everything you need to know about exam photo resizing, signature prep, and KbSnap.in.
          </p>
        </div>

        <div className="space-y-4">
          {faqItems.map((item) => (
            <div key={item.name} className="border border-gray-200 rounded-xl bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">{item.name}</h2>
              <p className="text-gray-700 leading-relaxed">{item.acceptedAnswer.text}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

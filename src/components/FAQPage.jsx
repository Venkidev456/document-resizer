import React from "react";

export default function FAQPage({ content }) {
  const faqItems = content?.schema?.mainEntity || [];

  return (
    <div className="min-h-screen bg-background text-text">
      <main className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary-900">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-textSecondary">
            Find answers to common questions about KbSnap.in and exam photo preparation.
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-8">
          {faqItems.map((faq, index) => (
            <details
              key={index}
              className="group border-l-4 border-primary-500 pl-6 py-4 rounded-lg bg-backgroundSecondary hover:bg-backgroundTertiary transition-colors cursor-pointer"
            >
              <summary className="font-semibold text-lg text-primary-900 hover:text-primary-700 list-none">
                <span className="flex items-center justify-between">
                  {faq.name}
                  <span className="ml-2 text-primary-500 group-open:rotate-180 transition-transform">
                    ↓
                  </span>
                </span>
              </summary>
              <p className="mt-4 text-textSecondary leading-relaxed">
                {faq.acceptedAnswer?.text}
              </p>
            </details>
          ))}
        </div>

        {/* Additional FAQ Sections */}
        <div className="mt-16 grid md:grid-cols-2 gap-8">
          {/* Exam-Related */}
          <div className="bg-backgroundSecondary p-6 rounded-lg">
            <h3 className="text-xl font-bold text-primary-900 mb-4">
              📚 Exam Specifications
            </h3>
            <ul className="space-y-2 text-textSecondary">
              <li>✓ 85+ Indian government exams</li>
              <li>✓ Exact pixel dimensions</li>
              <li>✓ Correct KB ranges</li>
              <li>✓ Photo & signature support</li>
            </ul>
          </div>

          {/* Privacy & Security */}
          <div className="bg-backgroundSecondary p-6 rounded-lg">
            <h3 className="text-xl font-bold text-primary-900 mb-4">
              🔒 Privacy & Security
            </h3>
            <ul className="space-y-2 text-textSecondary">
              <li>✓ 100% browser processing</li>
              <li>✓ No server uploads</li>
              <li>✓ No personal data tracking</li>
              <li>✓ Works offline</li>
            </ul>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center bg-primary-50 p-8 rounded-lg">
          <h3 className="text-2xl font-bold text-primary-900 mb-3">
            Still have questions?
          </h3>
          <p className="text-textSecondary mb-6">
            Check our guides section for detailed tutorials and best practices.
          </p>
          <a
            href="/guides/"
            className="inline-block px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
          >
            Browse Guides
          </a>
        </div>
      </main>
    </div>
  );
}

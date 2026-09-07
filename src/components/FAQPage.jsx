import React from "react";
import { universalFAQ, signatureFAQ } from "@/data/faqContent";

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

        {/* Universal FAQ Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-primary-900">General Questions</h2>
          <div className="space-y-4">
            {universalFAQ.map((faq, index) => (
              <details
                key={`universal-${index}`}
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
        </div>

        {/* Signature-Specific FAQ Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-primary-900">Signature Questions</h2>
          <div className="space-y-4">
            {signatureFAQ.map((faq, index) => (
              <details
                key={`signature-${index}`}
                className="group border-l-4 border-amber-500 pl-6 py-4 rounded-lg bg-amber-50 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <summary className="font-semibold text-lg text-amber-900 hover:text-amber-700 list-none">
                  <span className="flex items-center justify-between">
                    {faq.name}
                    <span className="ml-2 text-amber-500 group-open:rotate-180 transition-transform">
                      ↓
                    </span>
                  </span>
                </summary>
                <p className="mt-4 text-amber-800 leading-relaxed">
                  {faq.acceptedAnswer?.text}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* Schema FAQ Items (from content prop) */}
        {faqItems.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-primary-900">Additional Questions</h2>
            <div className="space-y-4">
              {faqItems.map((faq, index) => (
                <details
                  key={`schema-${index}`}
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
          </div>
        )}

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
            Check our guides section for detailed tutorials and best practices, or contact us directly.
          </p>
          <div className="flex gap-4 justify-center">
            <a
              href="/guides/"
              className="inline-block px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
            >
              Browse Guides
            </a>
            <a
              href="/contact"
              className="inline-block px-6 py-3 bg-white text-primary-600 border border-primary-500 rounded-lg hover:bg-primary-50 transition-colors font-medium"
            >
              Contact Us
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
          >
            Browse Guides
          </a>
        </div>
      </main>
    </div>
  );
}

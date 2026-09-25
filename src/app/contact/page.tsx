import React from 'react';
import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact KbSnap | Exam Updates, Support & Feedback',
  description: 'Contact KbSnap to report changed exam photo requirements, request a document preset, share feedback, or get help with the resizer.',
  alternates: {
    canonical: '/contact',
  },
};

export default function ContactPage() {
  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact KbSnap',
    description: metadata.description,
    url: `${SITE_URL}/contact`,
    mainEntity: {
      '@type': 'Organization',
      name: 'KbSnap.in',
      url: SITE_URL,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'support@kbsnap.in',
        availableLanguage: ['English', 'Hindi'],
      },
    },
  };

  return (
    <main className="container-max py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Get in Touch
          </h1>
          <p className="text-lg text-gray-600">
            Have a question, bug report, or exam requirement to share? We'd love to hear from you.
          </p>
        </div>

        {/* Contact Categories */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <h3 className="font-bold text-lg mb-2 text-gray-900">📋 Exam Changes</h3>
            <p className="text-sm text-gray-700">
              Report when an exam's photo/signature requirements change.
            </p>
          </div>
          <div className="bg-amber-50 p-6 rounded-lg border border-amber-200">
            <h3 className="font-bold text-lg mb-2 text-gray-900">🐛 Technical Issues</h3>
            <p className="text-sm text-gray-700">
              Share processing problems or browser compatibility issues.
            </p>
          </div>
          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h3 className="font-bold text-lg mb-2 text-gray-900">✨ Feedback</h3>
            <p className="text-sm text-gray-700">
              Suggest features or share how KbSnap has helped you.
            </p>
          </div>
        </div>

        {/* What We Can Help With */}
        <section className="mb-12 rounded-lg border border-gray-200 bg-gray-50 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">What We Can Help With</h2>
          <p className="text-gray-700 mb-3">
            Contact us about technical problems, incorrect document specifications, suggested exams, and improvements to KbSnap. Include the exam name, browser or device, and any error message so we can understand the issue.
          </p>
          <p className="text-gray-700">
            For photo preparation advice, browse our <a href="/guides" className="text-blue-600 hover:underline">exam photo and signature guides</a> first. They cover common rejection reasons, signature scanning, and exam-specific requirements.
          </p>
        </section>

        {/* Contact Form */}
        <ContactForm />

        {/* Alternative Contact Methods */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Other Ways to Reach Us</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Email</h3>
              <p className="text-gray-600">
                <a href="mailto:support@kbsnap.in" className="text-blue-600 hover:underline">
                  support@kbsnap.in
                </a>
              </p>
              <p className="text-sm text-gray-500 mt-1">For general inquiries and feedback</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Privacy & Policy</h3>
              <p className="text-gray-600">
                <a href="mailto:privacy@kbsnap.in" className="text-blue-600 hover:underline">
                  privacy@kbsnap.in
                </a>
              </p>
              <p className="text-sm text-gray-500 mt-1">For data and privacy concerns</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

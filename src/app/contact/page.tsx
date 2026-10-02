import React from 'react';
import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import { CONTACT_EMAIL, OWNER, OWNER_PERSON_SCHEMA, SITE_URL } from '@/lib/site';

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
      founder: OWNER_PERSON_SCHEMA,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: CONTACT_EMAIL,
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

        {/* Request an exam / report a wrong spec */}
        <section className="mb-12 rounded-lg border border-blue-200 bg-white p-6" data-testid="request-exam">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Request an exam or report a wrong spec</h2>
          <p className="text-gray-700 mb-4">
            Can&apos;t find your exam, or does a size on KbSnap not match your notification? Tell us the exam name and,
            if you can, a link to the official notice or the page number that shows the photo and signature rules.
            We check every report against the official source before changing a preset.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="/contact?subject=missing-exam#contact-form"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
            >
              Request an exam
            </a>
            <a
              href="/contact?subject=exam-requirement-change#contact-form"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-blue-600 px-5 py-2 font-semibold text-blue-700 hover:bg-blue-50"
            >
              Report a wrong spec
            </a>
          </div>
        </section>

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
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-600 hover:underline">
                  {CONTACT_EMAIL}
                </a>
              </p>
              <p className="text-sm text-gray-500 mt-1">Support, spec corrections, privacy and legal requests</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Who reads your message</h3>
              <p className="text-gray-600">
                {OWNER.name}, who builds and maintains KbSnap from {OWNER.city}, {OWNER.region}.
              </p>
              <p className="text-sm text-gray-500 mt-1">Replies usually within 2–3 working days</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import { CONTACT_EMAIL, LEGAL_PAGES_UPDATED, OWNER } from '@/lib/site';
import { formatLongDate, getBreadcrumbSchema, getWebPageSchema } from '@/lib/structuredData';
import { PAGE_META } from '@/data/pageMeta';

const DESCRIPTION = PAGE_META['/terms'].description;

const SCHEMAS = [
  getWebPageSchema({ name: 'Terms of Service', description: DESCRIPTION, path: '/terms', dateModified: LEGAL_PAGES_UPDATED }),
  getBreadcrumbSchema([{ name: 'Terms of Service', path: '/terms' }]),
];

export const metadata: Metadata = {
  title: PAGE_META['/terms'].title,
  description: DESCRIPTION,
  alternates: {
    canonical: '/terms',
  },
};

export default function TermsPage() {
  return (
    <main className="container-max py-12">
      {SCHEMAS.map((schema) => (
        <script key={schema['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}
      <div className="max-w-3xl">
        <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>

        <div className="prose prose-sm max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-bold mb-3">1. Agreement to Terms</h2>
            <p className="text-gray-700">
              By accessing and using KbSnap.in ("Service," "we," "us," "our"), you accept and agree to be bound by these
              Terms of Service. If you do not agree to abide by any part of these terms, you are not authorized to use the
              Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">2. Use License</h2>
            <p className="text-gray-700">
              We grant you a limited, non-exclusive, non-transferable license to use KbSnap.in for personal, non-commercial
              use. You may not:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mt-2">
              <li>Reverse-engineer or decompile the software</li>
              <li>Sell, rent, or lease access to the Service</li>
              <li>Use the Service for commercial purposes without written permission</li>
              <li>Transmit viruses or malicious code</li>
              <li>Violate any laws or regulations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">3. Disclaimer of Warranties</h2>
            <p className="text-gray-700">
              KbSnap.in is provided "AS IS" and "AS AVAILABLE." We make no representations or warranties of any kind,
              express or implied, as to the operation of the Service or the information, content, or materials included on
              the Service.
            </p>
            <p className="text-gray-700 mt-2">
              <strong>No Guarantee of Acceptance:</strong> While we strive for accuracy, KbSnap.in does not guarantee that
              processed files will be accepted by any website, form or recipient. Upload requirements differ between sites
              and may change, so check the requirements you were given before submitting a file.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">4. Limitations of Liability</h2>
            <p className="text-gray-700">
              In no case shall KbSnap.in, our owners, employees, or agents be liable for any damages (direct, indirect,
              special, or consequential) arising from your use or inability to use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">5. Accuracy of Materials</h2>
            <p className="text-gray-700">
              We strive to keep our tool descriptions and guides accurate, but we do not guarantee the completeness or
              accuracy of all information. KbSnap does not publish the requirements of any particular website or
              organisation; always confirm sizes and formats in the official instructions you were given before submitting
              documents.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">6. Modifications to Service</h2>
            <p className="text-gray-700">
              We reserve the right to modify or discontinue the Service at any time, with or without notice. We will not be
              liable to you for any modification, suspension, or discontinuance of the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">7. User Conduct</h2>
            <p className="text-gray-700">
              You agree not to use KbSnap.in to:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mt-2">
              <li>Upload documents containing fraudulent or forged information</li>
              <li>Violate anyone's intellectual property or privacy rights</li>
              <li>Harass, abuse, or harm others</li>
              <li>Attempt to gain unauthorized access to the Service</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">8. Intellectual Property</h2>
            <p className="text-gray-700">
              The Service and all contents, including but not limited to text, graphics, logos, images, audio clips, and
              software, are owned by KbSnap.in or our content suppliers and are protected by international copyright laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">9. Termination</h2>
            <p className="text-gray-700">
              We reserve the right to terminate your access to the Service if you violate these Terms of Service. All
              provisions of these Terms of Service shall survive any termination.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">10. Governing Law</h2>
            <p className="text-gray-700">
              These Terms of Service are governed by and construed in accordance with the laws of India, and you
              irrevocably submit to the exclusive jurisdiction of the courts in India.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">11. Contact Us</h2>
            <p className="text-gray-700">
              For questions about these Terms, email{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-700 underline">{CONTACT_EMAIL}</a>. KbSnap.in is
              operated by {OWNER.name}, {OWNER.city}, {OWNER.region}, {OWNER.country}.
            </p>
          </section>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-8">
            <p className="text-sm text-blue-900">
              <strong>Last Updated:</strong> {formatLongDate(LEGAL_PAGES_UPDATED)}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

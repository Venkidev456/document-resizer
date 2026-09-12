import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | KbSnap',
  description: 'KbSnap Privacy Policy - Learn how we protect your data',
  alternates: {
    canonical: 'https://www.kbsnap.in/privacy',
  },
};

export default function PrivacyPage() {
  return (
    <div className="container-max py-12">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>

        <div className="prose prose-sm max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-bold mb-3">1. Overview</h2>
            <p className="text-gray-700">
              KbSnap.in ("we," "us," "our") is committed to protecting your privacy. This Privacy Policy explains how we
              handle your data when you use our document resizer tool.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">2. Data Processing</h2>
            <p className="text-gray-700">
              <strong>100% Client-Side Processing:</strong> All image processing happens in your browser using the Canvas
              API and JavaScript. Your photos, signatures, and other documents are <strong>never uploaded to our servers</strong>.
              They never leave your device.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">3. What Data We Collect</h2>
            <p className="text-gray-700">We may collect the following non-personal information:</p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mt-2">
              <li>Page views and referrer URLs (via analytics)</li>
              <li>Browser type and OS version</li>
              <li>Which exams users access (aggregated)</li>
              <li>Error logs to improve the tool</li>
            </ul>
            <p className="text-gray-700 mt-2">
              We <strong>do NOT</strong> collect, store, or have access to any of your images, documents, or personal
              information contained in them.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">4. Cookies</h2>
            <p className="text-gray-700">
              KbSnap uses minimal cookies. We may set cookies for:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mt-2">
              <li>Session tracking (analytics)</li>
              <li>User preferences (if you create an account in future versions)</li>
              <li>Security purposes</li>
              <li><strong>Google AdSense ads</strong> (if enabled) — Google and advertising partners use cookies and similar technologies to serve ads and measure performance</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">5. Third-Party Services</h2>
            <p className="text-gray-700">
              We may use third-party services for analytics and error tracking (e.g., Google Analytics, Sentry). These
              services do not have access to your images or personal data.
            </p>
            <p className="text-gray-700 mt-2">
              <strong>Contact Form:</strong> Contact form submissions are processed through Web3Forms and sent to our support email.
              We retain contact form data only as long as necessary to respond to your message (typically 30 days) and comply 
              with applicable data protection laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">6. Your Rights</h2>
            <p className="text-gray-700">
              You have the right to access, correct, or delete any personal data we hold about you. Contact us at{' '}
              <strong>privacy@kbsnap.in</strong> to exercise these rights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">7. Changes to This Policy</h2>
            <p className="text-gray-700">
              We may update this Privacy Policy from time to time. The latest version will always be available on this page.
              Continued use of KbSnap means you accept our Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">8. Contact Us</h2>
            <p className="text-gray-700">
              For privacy questions, email us at <strong>privacy@kbsnap.in</strong>
            </p>
          </section>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-8">
            <p className="text-sm text-blue-900">
              <strong>Last Updated:</strong> September 5, 2026
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

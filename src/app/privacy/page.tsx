import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTACT_EMAIL, LEGAL_PAGES_UPDATED, OWNER } from '@/lib/site';
import { formatLongDate, getBreadcrumbSchema, getWebPageSchema } from '@/lib/structuredData';
import { PAGE_META } from '@/data/pageMeta';

const DESCRIPTION = PAGE_META['/privacy'].description;

export const metadata: Metadata = {
  title: PAGE_META['/privacy'].title,
  description: DESCRIPTION,
  alternates: {
    canonical: '/privacy',
  },
};

const SCHEMAS = [
  getWebPageSchema({ name: 'Privacy Policy', description: DESCRIPTION, path: '/privacy', dateModified: LEGAL_PAGES_UPDATED }),
  getBreadcrumbSchema([{ name: 'Privacy Policy', path: '/privacy' }]),
];

export default function PrivacyPage() {
  return (
    <main className="container-max py-12">
      {SCHEMAS.map((schema) => (
        <script key={schema['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}
      <article className="max-w-3xl space-y-8 text-gray-700 leading-7">
        <header>
          <h1 className="text-4xl font-bold text-gray-900">Privacy Policy</h1>
          <p className="mt-2 text-sm text-gray-600">Last updated: {formatLongDate(LEGAL_PAGES_UPDATED)}</p>
        </header>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">1. Who we are</h2>
          <p>
            KbSnap.in (&quot;KbSnap&quot;, &quot;we&quot;, &quot;us&quot;) provides free browser-based tools to resize photos
            and signatures, compress images and PDFs, and convert and organize image and PDF files. This policy explains
            what information is handled when you use{' '}
            <Link href="/" className="text-blue-700 underline">www.kbsnap.in</Link> and the choices you have. KbSnap is
            run by {OWNER.name}, based in {OWNER.city}, {OWNER.region}, {OWNER.country}, who is responsible for this
            website and the personal data described below.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">2. Your files never leave your device</h2>
          <p>
            Photos, signatures, PDFs and other files you open in our tools are processed entirely inside your web browser
            using standard browser features (Canvas, Web Workers and WebAssembly). They are{' '}
            <strong>not uploaded to our servers or to any third party</strong>, and we cannot see, store or recover them.
            Processed files exist only in your browser&apos;s memory until you download them or close the page. Names and
            dates you type into the photo tools are handled the same way.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">3. Information collected automatically</h2>
          <p>
            We use <strong>Google Analytics 4</strong> to understand how the site is used so we can improve it. Google
            Analytics may collect:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>pages you visit, how you arrived (for example from a search engine) and time spent on the site;</li>
            <li>device type, browser, operating system, screen size and approximate location (city or region);</li>
            <li>
              tool events such as &quot;processing started&quot; or &quot;download completed&quot;, with the tool name and a
              rough output-size range — never file contents, file names or anything you type.
            </li>
          </ul>
          <p className="mt-2">
            IP anonymisation is enabled. Google processes this data under the{' '}
            <a href="https://policies.google.com/privacy" className="text-blue-700 underline" rel="noopener noreferrer" target="_blank">
              Google Privacy Policy
            </a>
            . You can opt out of Google Analytics with the{' '}
            <a href="https://tools.google.com/dlpage/gaoptout" className="text-blue-700 underline" rel="noopener noreferrer" target="_blank">
              Google Analytics opt-out browser add-on
            </a>
            .
          </p>
          <p className="mt-2">
            When a page or tool fails, we may send a technical error report to <strong>Sentry</strong>, our error-monitoring
            service, so we can fix the problem. A report contains the error message and code location, the page address,
            the tool and processing step that failed, browser and device type, and approximate device memory. It never
            contains your files or their contents; error messages that mention a file name are replaced before sending,
            and cookies, form data and user identifiers are removed. Sentry processes this data under the{' '}
            <a href="https://sentry.io/privacy/" className="text-blue-700 underline" rel="noopener noreferrer" target="_blank">
              Sentry Privacy Policy
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">4. Advertising (Google AdSense)</h2>
          <p>
            KbSnap is free because it shows advertising served by <strong>Google AdSense</strong>. In connection with
            advertising:
          </p>
          <ul className="mt-2 list-disc space-y-2 pl-6">
            <li>
              Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or
              other websites.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visit to
              this site and/or other sites on the Internet.
            </li>
            <li>
              You may opt out of personalised advertising by visiting{' '}
              <a href="https://adssettings.google.com" className="text-blue-700 underline" rel="noopener noreferrer" target="_blank">
                Google Ads Settings
              </a>
              . You can also opt out of some third-party vendors&apos; use of cookies for personalised advertising at{' '}
              <a href="https://www.aboutads.info/choices" className="text-blue-700 underline" rel="noopener noreferrer" target="_blank">
                www.aboutads.info
              </a>
              .
            </li>
            <li>
              Learn more about{' '}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                className="text-blue-700 underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                how Google uses information from sites that use its services
              </a>
              .
            </li>
          </ul>
          <p className="mt-2">
            If you opt out, you will still see ads, but they will not be personalised. Ads never have access to the
            files you process with our tools.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">5. Cookies and similar technologies</h2>
          <ul className="list-disc space-y-1 pl-6">
            <li>
              <strong>Analytics cookies</strong> (for example <code>_ga</code>) set by Google Analytics to distinguish visits.
            </li>
            <li>
              <strong>Advertising cookies</strong> set by Google and its partners to deliver, limit and measure ads, as
              described above.
            </li>
          </ul>
          <p className="mt-2">
            KbSnap itself does not use cookies to identify you. You can block or delete cookies in your browser settings;
            the tools keep working without them.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">6. Contact form and email</h2>
          <p>
            If you use the <Link href="/contact" className="text-blue-700 underline">contact form</Link>, the name, email
            address and message you enter are sent to us through the Web3Forms email service so we can reply. If you email
            us directly, we receive your email address and message. We keep these messages only as long as needed to answer
            you (normally up to 90 days) and do not add you to any mailing list.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">7. Children</h2>
          <p>
            Our tools are general-audience utilities. We do not knowingly collect personal information from children.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">8. Your rights</h2>
          <p>
            Depending on where you live, including under India&apos;s Digital Personal Data Protection Act, 2023, you may have
            the right to access, correct or delete personal data we hold about you (for example a contact-form message) and
            to withdraw consent. Email <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-700 underline">{CONTACT_EMAIL}</a>{' '}
            and we will respond within 30 days.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">9. Changes to this policy</h2>
          <p>
            We will update this page if our practices change and change the &quot;Last updated&quot; date above.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">10. Contact</h2>
          <p>
            Questions about this policy or your data:{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-700 underline">{CONTACT_EMAIL}</a>.
          </p>
        </section>
      </article>
    </main>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import PdfCompressorTool from '@/components/PdfCompressorTool';
import TrustBlock from '@/components/TrustBlock';
import ToolGuides from '@/components/ToolGuides';
import { SITE_URL } from '@/lib/site';
import { COMPRESS_PDF_FAQ as faqItems, COMPRESS_PDF_GUIDE, COMPRESS_PDF_PAGE_BUDGET, COMPRESS_PDF_QUICK_ANSWER, COMPRESS_PDF_TOO_BIG } from '@/data/compressPdfGuide';
import { PAGE_META } from '@/data/pageMeta';
import { COMPRESS_PDF_PRESETS } from '@/lib/sizePreset';

const { title: TITLE, description: DESCRIPTION } = PAGE_META['/tools/compress-pdf'];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'compress pdf',
    'compress pdf online',
    'reduce pdf size',
    'compress pdf to 100kb',
    'compress pdf to 200kb',
    'compress pdf for exam form',
    'reduce pdf size for online application',
  ],
  alternates: {
    canonical: '/tools/compress-pdf',
  },
  openGraph: {
    images: ['/kbsnap-social.png'],
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: '/tools/compress-pdf',
  },
};

const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'KbSnap PDF Compressor',
  description: metadata.description,
  url: `${SITE_URL}/tools/compress-pdf`,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript and Canvas API support',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'INR',
  },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
    { '@type': 'ListItem', position: 3, name: 'Compress PDF', item: `${SITE_URL}/tools/compress-pdf` },
  ],
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

export default function CompressPdfPage() {
  return (
    <main>
      {[webApplicationSchema, breadcrumbSchema, faqSchema].map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      {/* Phones: the tool comes straight after the heading; the size table follows it (source order is unchanged for desktop and crawlers). */}
      <div className="flex flex-col md:block">
        <section className="-order-2 bg-white pb-6 pt-6 sm:pt-14 md:order-none md:pb-0">
          <div className="mx-auto max-w-5xl px-4">
            <nav className="mb-5 text-sm text-gray-600" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true" className="mx-2">/</span>
              <Link href="/tools">Tools</Link>
              <span aria-hidden="true" className="mx-2">/</span>
              <span>Compress PDF</span>
            </nav>
            <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">
              Compress PDF Online Free
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">
              Reduce PDF file size directly in your browser. Your file stays on your device — nothing
              is uploaded to KbSnap.
            </p>
          </div>
        </section>

        <section className="border-b border-gray-200 bg-white pb-10 sm:pb-14">
          <div className="mx-auto max-w-5xl px-4">
            <div className="mt-6 max-w-3xl rounded-lg border border-blue-200 bg-blue-50/40 p-4 sm:p-5" data-testid="compress-pdf-quick-answer">
              <h2 className="text-lg font-bold text-blue-950">Which size should you pick?</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse sm:min-w-[28rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-blue-200 text-blue-900">
                      <th scope="col" className="py-2 pr-4 font-semibold">Your form&apos;s limit</th>
                      <th scope="col" className="py-2 font-semibold">What usually fits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPRESS_PDF_QUICK_ANSWER.map((row) => (
                      <tr key={row.limit} className="border-b border-gray-100 last:border-0 text-gray-800">
                        <th scope="row" className="py-2 pr-4 font-semibold">
                          {row.href ? (
                            <Link href={`${row.href}#tool`} className="text-blue-700 hover:underline">{row.limit}</Link>
                          ) : (
                            row.limit
                          )}
                        </th>
                        <td className="py-2">{row.fits}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-sm leading-6 text-gray-700">{COMPRESS_PDF_TOO_BIG}</p>
            </div>
          </div>
        </section>

        <section id="tool" className="-order-1 scroll-mt-4 bg-gray-100 py-6 sm:py-12 md:order-none" aria-label="PDF compression tool">
          <div className="mx-auto max-w-5xl px-4">
            <PdfCompressorTool urlPreset={COMPRESS_PDF_PRESETS} />
            <div className="mt-6">
              <TrustBlock formLimits />
            </div>
          </div>
        </section>
      </div>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h2 className="text-2xl font-bold">How to compress a PDF</h2>
          <ol className="mt-5 space-y-4 text-gray-700">
            <li><strong>1. Select your PDF:</strong> tap to upload or drag and drop.</li>
            <li><strong>2. Choose a target size:</strong> 100KB, 200KB, 300KB, or a custom limit.</li>
            <li><strong>3. Process the file:</strong> watch page-by-page progress in your browser.</li>
            <li><strong>4. Download:</strong> check the actual compressed size before saving.</li>
          </ol>
          <p className="mt-6 text-sm text-gray-600">
            Need to reduce a certificate PDF before uploading? This tool works well for exam and
            government application forms with strict size limits.
          </p>
        </div>
        <div className="border-l-4 border-amber-500 bg-amber-50 p-6">
          <h2 className="text-xl font-bold text-amber-950">Text stays selectable when possible</h2>
          <p className="mt-3 leading-7 text-amber-900">
            KbSnap first shrinks the photos and scans embedded in your PDF and leaves text untouched.
            Only if that cannot reach your target are pages converted into images — the result tells you
            which method was used. Check the official
            application instructions for the file size and format your portal requires.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12" data-testid="compress-pdf-guide">
        {COMPRESS_PDF_GUIDE.map((section) => (
          <div key={section.heading} className="mt-8 first:mt-0">
            <h2 className="text-2xl font-bold">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="mt-4 max-w-3xl leading-7 text-gray-700">
                {paragraph}
              </p>
            ))}
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12">
        <h2 className="text-2xl font-bold">How many pages fit at each limit?</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-700">
          The limit is shared by every page, so divide it by the page count. Scanned pages stay easy to read at about
          40KB each; below about 25KB, stamps, signatures and small print blur first. Choose a limit to set it in the tool.
        </p>
        <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="Pages that fit at each PDF size limit">
          <table className="w-full border-collapse text-left text-sm" data-testid="compress-pdf-page-budget">
            <thead>
              <tr className="border-b border-gray-300">
                <th scope="col" className="py-3 pr-4">Form limit</th>
                <th scope="col" className="py-3 pr-4">Comfortably readable</th>
                <th scope="col" className="py-3">Possible, check small print</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {COMPRESS_PDF_PAGE_BUDGET.map((row) => (
                <tr key={row.kb} className="border-b border-gray-200">
                  <th scope="row" className="py-3 pr-4 font-semibold">
                    <Link href={`/tools/compress-pdf?size=${row.kb}#tool`} className="text-blue-700 hover:underline">
                      {row.kb}KB
                    </Link>
                  </th>
                  <td className="py-3 pr-4">{row.comfortable}</td>
                  <td className="py-3">{row.tight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-gray-600">
          Typed or digitally issued PDFs are mostly text and fit far more pages. For any other limit, type a custom target in the tool.
        </p>
        <h2 className="mt-10 text-2xl font-bold">Related tools</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Link href="/tools/split-pdf" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Split PDF →</span>
            <p className="mt-2 text-sm text-gray-600">Keep only the pages the form asks for, so each page gets more of the size limit.</p>
          </Link>
          <Link href="/tools/jpg-to-pdf" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">JPG to PDF Converter →</span>
            <p className="mt-2 text-sm text-gray-600">Combine photos or scans into one PDF, under 100KB, 200KB, or any size.</p>
          </Link>
          <Link href="/tools/merge-pdf" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Merge PDF →</span>
            <p className="mt-2 text-sm text-gray-600">Combine several certificates into one PDF, optionally under 200KB.</p>
          </Link>
          <Link href="/tools/resize-image-to-kb" className="block border border-gray-200 bg-white p-5 hover:border-blue-500">
            <span className="font-semibold text-blue-700">Resize Image to KB →</span>
            <p className="mt-2 text-sm text-gray-600">Need a passport-size photo instead? Resize and compress it here.</p>
          </Link>
        </div>
      </section>

      <section className="border-y border-gray-200 bg-gray-50 py-12">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-2xl font-bold">Frequently asked questions</h2>
          <div className="mt-6 space-y-3">
            {faqItems.map((item) => (
              <details key={item.question} className="border border-gray-200 bg-white p-5">
                <summary className="cursor-pointer font-semibold">{item.question}</summary>
                <p className="mt-3 leading-7 text-gray-700">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <ToolGuides slugs={['compress-pdf-for-online-application', 'scan-documents-with-phone']} />
    </main>
  );
}

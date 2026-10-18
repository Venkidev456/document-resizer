import Link from 'next/link';
import SingleDocumentTool from '@/components/SingleDocumentTool';
import PdfCompressorTool from '@/components/PdfCompressorTool';
import ImagesToPdfTool from '@/components/ImagesToPdfTool';
import PhotoSignatureJoinerTool from '@/components/PhotoSignatureJoinerTool';
import PassportPhotoTool from '@/components/PassportPhotoTool';
import MergePdfTool from '@/components/MergePdfTool';
import PdfToJpgTool from '@/components/PdfToJpgTool';
import ImageCompressorTool from '@/components/ImageCompressorTool';
import ResizeImageTool from '@/components/ResizeImageTool';
import WatermarkTool from '@/components/WatermarkTool';
import TrustBlock from '@/components/TrustBlock';
import RelatedToolLink from '@/components/RelatedToolLink';
import { getExamById, type Exam } from '@/data/exams';
import type { LandingPage } from '@/data/landingPages';
import { SITE_URL } from '@/lib/site';
import { getGuideBySlug } from '@/data/guides';

const TOOL_GUIDES: Partial<Record<LandingPage['tool']['kind'], string[]>> = {
  image: ['reduce-photo-size-in-kb-on-phone', 'kb-pixels-dpi-explained', 'photo-rejection-reasons'],
  pdf: ['compress-pdf-for-online-application', 'scan-documents-with-phone'],
  'images-to-pdf': ['scan-documents-with-phone', 'compress-pdf-for-online-application'],
  'merge-pdf': ['compress-pdf-for-online-application', 'scan-documents-with-phone'],
  'pdf-to-jpg': ['compress-pdf-for-online-application', 'kb-pixels-dpi-explained'],
  'image-convert': ['heic-to-jpg-iphone-photo-uploads', 'reduce-photo-size-in-kb-on-phone'],
  'resize-image': ['kb-pixels-dpi-explained', 'reduce-photo-size-in-kb-on-phone'],
  watermark: ['compress-pdf-for-online-application', 'scan-documents-with-phone'],
  'photo-signature-joiner': ['how-to-scan-signature', 'kb-pixels-dpi-explained'],
  'passport-photo': ['passport-vs-exam-photo', 'kb-pixels-dpi-explained'],
};

function formatSpec(exam: Exam, type: 'photo' | 'signature'): string {
  const spec = exam.documents.find((d) => d.type === type)?.spec;
  return spec ? `${spec.w}\u00d7${spec.h} px \u00b7 ${spec.minKB}\u2013${spec.maxKB}KB` : '\u2014';
}

export default function ToolLandingPage({ page }: { page: LandingPage }) {
  const url = `${SITE_URL}/tools/${page.slug}`;
  const exams = (page.examIds ?? []).map((id) => getExamById(id)).filter((e): e is Exam => Boolean(e));

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `KbSnap ${page.breadcrumb}`,
      description: page.description,
      url,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript and Canvas API support',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: page.breadcrumb, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ];

  const tool = page.tool;
  const guides = (TOOL_GUIDES[tool.kind] ?? [])
    .map((slug) => getGuideBySlug(slug))
    .filter((guide): guide is NonNullable<typeof guide> => Boolean(guide));
  const imagePresets =
    tool.kind === 'image'
      ? tool.presets ??
        (tool.presetsFromExams
          ? exams.flatMap((exam) => {
              const spec = exam.documents.find((d) => d.type === tool.presetsFromExams)?.spec;
              return spec ? [{ label: exam.name, width: spec.w, height: spec.h, targetKB: spec.maxKB }] : [];
            })
          : [])
      : [];

  const tableRows =
    page.table?.examColumns && exams.length > 0
      ? exams.map((exam) => [exam, ...page.table!.examColumns!.map((col) => formatSpec(exam, col))] as const)
      : null;

  return (
    <main>
      {schemas.map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <section className="border-b border-gray-200 bg-white py-8 sm:py-12">
        <div className="mx-auto max-w-5xl px-4">
          <nav className="mb-4 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/tools">Tools</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span>{page.breadcrumb}</span>
          </nav>
          <h1 className="max-w-4xl text-3xl font-bold text-gray-950 sm:text-5xl">{page.h1}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-700 sm:text-lg">{page.intro}</p>
        </div>
      </section>

      <section className="bg-gray-100 py-6 sm:py-10" aria-label={`${page.breadcrumb} tool`}>
        <div className="mx-auto max-w-5xl px-4">
          {tool.kind === 'pdf' ? (
            <PdfCompressorTool initialTargetKB={tool.initialTargetKB} />
          ) : tool.kind === 'images-to-pdf' ? (
            <ImagesToPdfTool initialMaxKB={tool.initialMaxKB} />
          ) : tool.kind === 'photo-signature-joiner' ? (
            <PhotoSignatureJoinerTool />
          ) : tool.kind === 'passport-photo' ? (
            <PassportPhotoTool />
          ) : tool.kind === 'merge-pdf' ? (
            <MergePdfTool initialMaxKB={tool.initialMaxKB} />
          ) : tool.kind === 'pdf-to-jpg' ? (
            <PdfToJpgTool initialMaxKB={tool.initialMaxKB} initialFormat={tool.format} />
          ) : tool.kind === 'resize-image' ? (
            <ResizeImageTool />
          ) : tool.kind === 'watermark' ? (
            <WatermarkTool />
          ) : tool.kind === 'image-convert' ? (
            <ImageCompressorTool
              converter={{ toolId: page.slug, output: tool.output, inputLabel: tool.inputLabel }}
              initialMode={tool.initialMaxKB ? 'target' : 'quality'}
              initialTargetKB={tool.initialMaxKB}
            />
          ) : (
            <SingleDocumentTool
              initialTarget={tool.initialTarget}
              quickTargets={tool.quickTargets}
              presets={imagePresets}
              preserveOriginalDimensions={tool.preserveOriginalDimensions}
              enableSignatureCleanup={tool.enableSignatureCleanup}
              minTargetKB={tool.minTargetKB}
              nameDateOverlay={tool.nameDateOverlay}
              overlayDefaultOn={tool.nameDateOverlay}
              downloadName={tool.downloadName}
              analyticsTool={page.slug}
            />
          )}
          {page.toolNote && <p className="mt-4 text-sm text-gray-600">{page.toolNote}</p>}
          <div className="mt-6">
            <TrustBlock />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 md:py-14">
        <h2 className="text-2xl font-bold">{page.why.heading}</h2>
        {page.why.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="mt-4 max-w-3xl leading-7 text-gray-700">
            {paragraph}
          </p>
        ))}
      </section>

      {page.guide && (
        <section className="mx-auto max-w-5xl px-4 pb-10" data-testid="landing-guide">
          {page.guide.map((section) => (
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
      )}

      {page.table && (
        <section className="mx-auto max-w-5xl px-4 pb-10">
          <h2 className="text-2xl font-bold">{page.table.heading}</h2>
          <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label={page.table.heading}>
            <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  {page.table.headers.map((header) => (
                    <th key={header} scope="col" className="px-3 py-2 font-semibold text-gray-900">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows
                  ? tableRows.map(([exam, ...cells]) => (
                      <tr key={exam.id} className="border-b border-gray-200">
                        <th scope="row" className="px-3 py-2 font-medium">
                          <Link href="/tools/resize-image-to-kb" className="text-blue-700 hover:underline">
                            {exam.name}
                          </Link>
                        </th>
                        {cells.map((cell, i) => (
                          <td key={i} className="px-3 py-2 text-gray-700">{cell}</td>
                        ))}
                      </tr>
                    ))
                  : page.table.rows.map((row) => (
                      <tr key={row[0]} className="border-b border-gray-200">
                        <th scope="row" className="px-3 py-2 font-medium text-gray-900">{row[0]}</th>
                        {row.slice(1).map((cell, i) => (
                          <td key={i} className="px-3 py-2 text-gray-700">{cell}</td>
                        ))}
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
          {page.table.caption && <p className="mt-3 text-sm text-gray-600">{page.table.caption}</p>}
        </section>
      )}

      {page.fixes && (
        <section className="mx-auto max-w-5xl px-4 pb-10" data-testid="landing-fixes">
          <h2 className="text-2xl font-bold">{page.fixes.heading}</h2>
          <ol className="mt-5 list-decimal space-y-4 pl-5 text-gray-700">
            {page.fixes.items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="font-semibold text-blue-700 hover:underline">
                  {item.label}
                </Link>
                <span>: {item.description}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="mx-auto grid max-w-5xl gap-10 px-4 pb-12 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">How to use it</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-gray-700">
            {page.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">{page.tips.heading}</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-gray-700">
            {page.tips.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-gray-200 bg-gray-50 py-12">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-2xl font-bold">Frequently asked questions</h2>
          <div className="mt-6 space-y-3">
            {page.faq.map((item) => (
              <details key={item.q} className="border border-gray-200 bg-white p-5">
                <summary className="cursor-pointer font-semibold">{item.q}</summary>
                <p className="mt-3 leading-7 text-gray-700">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="text-2xl font-bold">Related tools</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {page.related.map((link) => (
            <RelatedToolLink
              key={link.href}
              href={link.href}
              from={page.slug}
              className="block border border-gray-200 bg-white p-5 hover:border-blue-500"
            >
              <span className="font-semibold text-blue-700">{link.label} →</span>
              <p className="mt-2 text-sm text-gray-600">{link.description}</p>
            </RelatedToolLink>
          ))}
        </div>
        {guides.length > 0 && (
          <>
            <h2 className="mt-10 text-2xl font-bold">Helpful guides</h2>
            <ul className="mt-4 space-y-2">
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <Link href={`/guides/${guide.slug}`} className="font-semibold text-blue-700 hover:underline">
                    {guide.title}
                  </Link>
                  <span className="text-sm text-gray-600"> — {guide.description}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}

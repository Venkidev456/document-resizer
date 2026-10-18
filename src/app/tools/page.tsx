import Link from 'next/link';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';
import { LANDING_PAGES } from '@/data/landingPages';
import { TOOL_CATALOG } from '@/data/toolCatalog';
import { PAGE_META } from '@/data/pageMeta';

export const metadata: Metadata = {
  ...PAGE_META['/tools'],
  keywords: ['image resize tool', 'signature resize', 'document resizer', 'pdf compressor'],
  alternates: {
    canonical: 'https://www.kbsnap.in/tools',
  },
};

export default function ToolsPage() {
  const toolsSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'KbSnap Document Tool Directory',
    description: metadata.description,
    url: `${SITE_URL}/tools`,
  };

  return (
    <main className="container-max py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolsSchema) }}
      />
      <div className="mb-10 text-center">
        <h1 className="mb-4 text-3xl font-bold sm:text-4xl">Free Image, PDF &amp; Utility Tools</h1>
        <p className="text-lg text-gray-600">
          Resize, compress and convert files for online forms, job portals and government applications. Everything runs in your browser.
        </p>
      </div>

      {TOOL_CATALOG.map((group) => (
        <section key={group.id} className="mb-10" aria-labelledby={`tools-${group.id}`}>
          <h2 id={`tools-${group.id}`} className="mb-4 text-2xl font-bold">{group.label.replace(/^./, (c) => c.toUpperCase())}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.tools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="border border-gray-200 bg-white p-5 hover:border-blue-500 hover:shadow-md"
              >
                <h3 className="font-bold text-gray-900">{tool.label}</h3>
                <p className="mt-2 text-sm text-gray-600">{tool.description}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="mb-12 border-y border-gray-200 py-8" aria-labelledby="tools-by-size">
        <h2 id="tools-by-size" className="mb-4 text-2xl font-bold">Tools by file size</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LANDING_PAGES.map((page) => (
            <Link
              key={page.slug}
              href={`/tools/${page.slug}`}
              className="border border-gray-200 bg-white px-4 py-3 hover:border-blue-500"
            >
              <h3 className="font-semibold text-gray-900">{page.breadcrumb}</h3>
              <p className="mt-1 text-sm text-gray-600">{page.description.split('. ')[0]}.</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-12 text-center">
        <div className="rounded-lg bg-gray-50 p-8">
          <h3 className="mb-2 text-xl font-bold">Need a custom size?</h3>
          <p className="mb-4 text-gray-600">
            Use the resize tool with your exact width, height and KB target.
          </p>
          <Link
            href="/tools/resize-image-to-kb"
            className="inline-block rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Custom Size
          </Link>
        </div>
      </div>
    </main>
  );
}

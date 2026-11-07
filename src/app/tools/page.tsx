import Link from 'next/link';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';
import { TOOL_CATALOG } from '@/data/toolCatalog';
import { PAGE_META } from '@/data/pageMeta';

const SIZE_SHORTCUTS = [
  { tool: 'Resize image', href: '/tools/resize-image-to-kb', sizes: [10, 20, 30, 50, 100, 200] },
  { tool: 'Compress PDF', href: '/tools/compress-pdf', sizes: [50, 100, 200, 300, 500] },
  { tool: 'JPG to PDF', href: '/tools/jpg-to-pdf', sizes: [50, 100, 200, 300] },
];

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
          Resize, compress, convert and organize images, signatures and PDFs. Every tool runs in your browser, so your files stay on your device.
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
        <h2 id="tools-by-size" className="mb-4 text-2xl font-bold">Start with a size limit</h2>
        <p className="mb-5 text-gray-600">Already know the maximum file size you need? Pick it and the tool opens with that limit selected.</p>
        <div className="space-y-4">
          {SIZE_SHORTCUTS.map((group) => (
            <div key={group.href} className="flex flex-wrap items-center gap-2">
              <span className="mr-2 w-32 font-semibold text-gray-900">{group.tool}</span>
              {group.sizes.map((kb) => (
                <Link
                  key={kb}
                  href={`${group.href}?size=${kb}`}
                  aria-label={`${group.tool} to ${kb}KB`}
                  className="inline-flex min-h-11 items-center border border-gray-200 bg-white px-4 font-semibold text-blue-700 hover:border-blue-500"
                >
                  {kb}KB
                </Link>
              ))}
            </div>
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

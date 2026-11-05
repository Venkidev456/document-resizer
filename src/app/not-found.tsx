import type { Metadata } from 'next';
import Link from 'next/link';
import { TOOL_CATALOG } from '@/data/toolCatalog';

// Rendered inside the root layout (full navbar and footer). Unknown URLs are never in getAdEligiblePaths, so no ads load here.
export const metadata: Metadata = {
  title: 'Page not found | KbSnap',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:py-16" data-testid="not-found">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Error 404</p>
      <h1 className="mt-2 text-3xl font-bold text-gray-950 sm:text-4xl">This page doesn&apos;t exist</h1>
      <p className="mt-4 max-w-2xl leading-7 text-gray-700">
        The link may be old or mistyped. Every KbSnap tool is listed below, or start from the{' '}
        <Link href="/" className="font-semibold text-blue-700 hover:underline">home page</Link>, the{' '}
        <Link href="/guides" className="font-semibold text-blue-700 hover:underline">guides</Link> or the{' '}
        <Link href="/faq" className="font-semibold text-blue-700 hover:underline">FAQ</Link>.
      </p>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {TOOL_CATALOG.map((group) => (
          <section key={group.id} aria-labelledby={`not-found-${group.id}`}>
            <h2 id={`not-found-${group.id}`} className="text-xl font-bold text-gray-950">{group.label}</h2>
            <ul className="mt-4 space-y-2">
              {group.tools.map((tool) => (
                <li key={tool.href}>
                  <Link href={tool.href} className="font-semibold text-blue-700 hover:underline">{tool.label}</Link>
                  <span className="text-sm text-gray-600"> — {tool.description}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-10 text-sm text-gray-600">
        Followed a broken link on KbSnap? Please <Link href="/contact" className="text-blue-700 underline">tell us</Link> so we can fix it.
      </p>
    </main>
  );
}

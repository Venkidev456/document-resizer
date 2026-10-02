import Link from 'next/link';
import { getGuideBySlug } from '@/data/guides';
import { isGuideIndexable } from '@/lib/indexing';

/** Links a tool page to the guides that explain how to use its output. */
export default function ToolGuides({ slugs }: { slugs: string[] }) {
  const guides = slugs
    .map((slug) => getGuideBySlug(slug))
    .filter((guide): guide is NonNullable<typeof guide> => Boolean(guide) && isGuideIndexable(guide!));
  if (guides.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12" data-testid="tool-guides">
      <h2 className="text-2xl font-bold">Helpful guides</h2>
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
    </section>
  );
}

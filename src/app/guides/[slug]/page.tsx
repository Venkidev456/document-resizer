import React from 'react';
import { GUIDES, getGuideBySlug, getGuideStaticParams, getGuidesByExam, type Guide } from '@/data/guides';
import { CONTENT_UPDATED, OWNER, OWNER_PERSON_SCHEMA } from '@/lib/site';
import { isGuideIndexable } from '@/lib/indexing';
import { getAllExams } from '@/data/exams';
import { notFound } from 'next/navigation';
import Breadcrumb from '@/components/Breadcrumb';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getGuideRelatedTools } from '@/lib/internalLinks';
import { getHowToSchema, TUTORIAL_GUIDES } from '@/lib/schema-helpers';
import { withBrand } from '@/lib/titles';

// Markdown parser for guide content
function parseMarkdown(content: string) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('# ')) {
      // The guide title is already the page H1.
    } else if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="text-2xl font-bold mt-6 mb-3">{line.slice(3)}</h2>);
    } else if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="text-xl font-bold mt-5 mb-2">{line.slice(4)}</h3>);
    } else if (/^\d+\. /.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        listItems.push(lines[i].replace(/^\d+\. /, ''));
        i++;
      }
      elements.push(
        <ol key={`olist-${i}`} className="list-decimal space-y-2 my-3 ml-6">
          {listItems.map((item, idx) => (
            <li key={idx} className="text-gray-700 pl-1">{formatInlineMarkdown(item)}</li>
          ))}
        </ol>
      );
      i--;
    } else if (line.startsWith('- ')) {
      const listItems: string[] = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        listItems.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={`list-${i}`} className="list-disc list-inside space-y-1 my-3 ml-4">
          {listItems.map((item, idx) => (
            <li key={idx} className="text-gray-700">{formatInlineMarkdown(item)}</li>
          ))}
        </ul>
      );
      i--;
    } else if (line.startsWith('| ')) {
      const tableRows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('| ')) {
        if (!lines[i].includes('---|')) {
          tableRows.push(lines[i].split('|').map(c => c.trim()).filter(Boolean));
        }
        i++;
      }
      elements.push(
        <table key={`t-${i}`} className="w-full border-collapse my-4 border border-gray-300">
          <tbody>
            {tableRows.map((row, ridx) => (
              <tr key={ridx}>
                {row.map((cell, cidx) => (
                  <td key={cidx} className="border border-gray-300 p-2 text-sm">{formatInlineMarkdown(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
      i--;
    } else if (line.trim().length > 0) {
      elements.push(<p key={i} className="text-gray-700 text-base leading-relaxed my-3">{formatInlineMarkdown(line)}</p>);
    }
    i++;
  }
  return elements;
}

function formatInlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  const regex = /\*\*(.*?)\*\*|`(.*?)`|\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.substring(lastIndex, match.index));
    if (match[1]) {
      parts.push(<strong key={`b-${match.index}`} className="font-bold">{match[1]}</strong>);
    } else if (match[2]) {
      parts.push(<code key={`c-${match.index}`} className="bg-gray-100 px-1 rounded font-mono text-sm">{match[2]}</code>);
    } else if (match[3]) {
      const href = match[4];
      parts.push(
        href.startsWith('/') ? (
          <Link key={`l-${match.index}`} href={href} className="font-medium text-blue-700 underline">
            {match[3]}
          </Link>
        ) : (
          <a key={`l-${match.index}`} href={href} className="font-medium text-blue-700 underline" rel="noopener noreferrer" target="_blank">
            {match[3]}
          </a>
        )
      );
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.substring(lastIndex));
  return parts.length === 0 ? text : parts;
}

interface GuidePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const params = getGuideStaticParams();
  return params;
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return {
      title: 'Guide Not Found',
    };
  }

  const keywords = [guide.title, ...(guide.shortTitle ? [guide.shortTitle] : [])];

  return {
    title: withBrand(guide.title),
    description: guide.description,
    keywords,
    authors: [{ name: OWNER.name, url: '/about' }],
    openGraph: {
      title: guide.title,
      description: guide.description,
      type: 'article',
      url: `https://www.kbsnap.in/guides/${slug}`,
      images: [
        {
          url: 'https://www.kbsnap.in/kbsnap-social.png',
          width: 1200,
          height: 630,
          alt: guide.title,
          type: 'image/jpeg',
        },
      ],
      siteName: 'KbSnap.in',
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.title,
      description: guide.description,
      images: ['https://www.kbsnap.in/kbsnap-social.png'],
    },
    alternates: {
      canonical: `https://www.kbsnap.in/guides/${slug}`,
    },
    robots: isGuideIndexable(guide)
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        }
      : { index: false, follow: true },
  };
}

async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const allExams = getAllExams();
  const relatedExams = allExams.filter((e) =>
    guide.relatedExams.includes(e.id)
  );

  const relatedTools = getGuideRelatedTools(guide);
  const allGuides = GUIDES.map((g) => ({ slug: g.slug, title: g.shortTitle ?? g.title }));
  const updated = guide.updated ?? CONTENT_UPDATED;
  const updatedLabel = new Date(`${updated}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  // Article Schema
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    image: 'https://www.kbsnap.in/kbsnap-social.png',
    datePublished: guide.published ?? updated,
    dateModified: updated,
    author: OWNER_PERSON_SCHEMA,
    publisher: {
      '@type': 'Organization',
      name: 'KbSnap.in',
      url: 'https://www.kbsnap.in',
    },
    ...(guide.sources?.length ? { citation: guide.sources.map((source) => source.url) } : {}),
  };

  // HowTo Schema for tutorial guides
  const howToSchema = TUTORIAL_GUIDES[slug]
    ? getHowToSchema(guide.title, guide.description, TUTORIAL_GUIDES[slug])
    : null;

  return (
    <main className="bg-white">
      {/* Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {howToSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
        />
      )}
      {/* Breadcrumb */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <Breadcrumb
          items={[
            { label: 'Guides', href: '/guides' },
            { label: guide.title, href: `/guides/${guide.slug}` },
          ]}
        />
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <article>
              <h1 className="text-4xl font-bold mb-4 text-gray-900">{guide.title}</h1>
              <p className="text-lg text-gray-600 mb-3 leading-relaxed">{guide.description}</p>
              <p className="mb-8 text-sm text-gray-500" data-testid="guide-updated">
                By <Link href="/about" className="underline">{OWNER.name}</Link> · Updated{' '}
                <time dateTime={updated}>{updatedLabel}</time>
              </p>

              {!isGuideIndexable(guide) && (
                <p className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900" data-testid="guide-unverified">
                  This guide has not yet been re-checked against the current official notification. Rules change between
                  recruitment cycles, so confirm every size and rule in your notification before you upload.
                </p>
              )}

              {/* Render formatted markdown content */}
              <div className="text-base leading-relaxed text-gray-700">
                {guide.content ? parseMarkdown(guide.content) : <p>No content available</p>}
              </div>

              {guide.sources && guide.sources.length > 0 && (
                <section className="mt-10 border-t pt-6" data-testid="guide-sources">
                  <h2 className="text-xl font-bold mb-3">Sources</h2>
                  <ul className="list-disc space-y-2 pl-6 text-sm text-gray-700">
                    {guide.sources.map((source) => (
                      <li key={source.url}>
                        <a href={source.url} className="text-blue-700 underline" rel="noopener noreferrer" target="_blank">
                          {source.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </article>

            {relatedTools.length > 0 && (
              <div className="mt-12 pt-8 border-t" data-testid="guide-related-tools">
                <h2 className="text-2xl font-bold mb-4">Tools for this guide</h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {relatedTools.map((tool) => (
                    <li key={tool.href}>
                      <Link
                        href={tool.href}
                        className="block p-3 border rounded-lg font-semibold text-blue-700 hover:bg-blue-50 hover:border-blue-400 transition"
                      >
                        {tool.label} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Related Exams */}
            {relatedExams.length > 0 && (
              <div className="mt-12 pt-8 border-t">
                <h2 className="text-2xl font-bold mb-4">Exams This Guide Applies To</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {relatedExams.map((exam) => (
                    <Link
                      key={exam.id}
                      href="/tools/resize-image-to-kb"
                      className="block p-3 border rounded-lg hover:bg-blue-50 hover:border-blue-400 transition"
                    >
                      <div className="font-semibold text-sm">{exam.name}</div>
                      <div className="text-xs text-gray-500">{exam.documents.length} docs</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside>
            {/* Guide Navigation */}
            <div className="bg-gray-50 rounded-lg p-6 sticky top-4">
              <h3 className="font-bold text-lg mb-4">All Guides</h3>
              <nav className="space-y-2 text-sm">
                {allGuides.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/guides/${g.slug}`}
                    className={`block p-2 rounded ${
                      g.slug === slug
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {g.title}
                  </Link>
                ))}
              </nav>
            </div>

            {/* CTA Card */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
              <h3 className="font-bold mb-2">Ready to resize?</h3>
              <p className="text-sm text-gray-700 mb-4">
                Use KbSnap&apos;s free, in-browser resizer to prepare your photos instantly.
              </p>
              <Link
                href="/tools"
                className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 text-sm"
              >
                Go to Tools
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default GuidePage;

import React from 'react';
import { getGuideBySlug, getGuideStaticParams, getGuidesByExam, type Guide } from '@/data/guides';
import { getAllExams } from '@/data/exams';
import { notFound } from 'next/navigation';
import Breadcrumb from '@/components/Breadcrumb';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getHowToSchema, TUTORIAL_GUIDES } from '@/lib/schema-helpers';

// Markdown parser for guide content
function parseMarkdown(content: string) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('# ')) {
      elements.push(<h2 key={i} className="text-3xl font-bold mt-8 mb-4">{line.slice(2)}</h2>);
    } else if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="text-2xl font-bold mt-6 mb-3">{line.slice(3)}</h2>);
    } else if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="text-xl font-bold mt-5 mb-2">{line.slice(4)}</h3>);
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
  const regex = /\*\*(.*?)\*\*|`(.*?)`/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.substring(lastIndex, match.index));
    if (match[1]) {
      parts.push(<strong key={`b-${match.index}`} className="font-bold">{match[1]}</strong>);
    } else if (match[2]) {
      parts.push(<code key={`c-${match.index}`} className="bg-gray-100 px-1 rounded font-mono text-sm">{match[2]}</code>);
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

  const exams = getAllExams();
  const relatedExamNames = guide.relatedExams
    .map(id => exams.find(e => e.id === id)?.name || '')
    .filter(Boolean);

  const keywords = [
    guide.title,
    'exam photo',
    'document resize',
    'exam photo guidelines',
    'exam photo preparation',
    guide.category.replace('-', ' '),
    ...relatedExamNames,
  ];

  return {
    title: guide.title.length > 48 ? guide.title : `${guide.title} | KbSnap.in`,
    description: guide.description,
    keywords,
    authors: [{ name: 'KbSnap.in' }],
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
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    },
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

  const allGuides = [
    { slug: 'passport-vs-exam-photo', title: 'Passport vs Exam Photo' },
    { slug: 'photo-rejection-reasons', title: 'Photo Rejection Reasons' },
    { slug: 'ssc-signature-guidelines', title: 'SSC Signature Guidelines' },
    { slug: 'upsc-photo-resize', title: 'UPSC Photo Resize' },
    { slug: 'rrb-photo-resize', title: 'RRB Photo Resize' },
    { slug: 'neet-jee-photo-guidelines', title: 'NEET/JEE Photo Guidelines' },
    { slug: 'how-to-scan-signature', title: 'How to Scan Signature' },
    { slug: 'live-photo-capture-guide', title: 'Live Photo Capture Guide' },
  ];

  const otherGuides = allGuides.filter((g) => g.slug !== slug);

  // FAQ Schema for guide
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `What is ${guide.title}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.description,
        },
      },
      {
        '@type': 'Question',
        name: `How do I apply ${guide.title}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Follow the detailed steps in the guide above. Use KbSnap.in to implement the recommendations for your specific exam.',
        },
      },
      {
        '@type': 'Question',
        name: `Which exams does ${guide.title} apply to?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `This guide applies to: ${relatedExams.map((e) => e.name).join(', ')}.`,
        },
      },
    ],
  };

  // Article Schema
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    image: 'https://www.kbsnap.in/kbsnap-social.png',
    datePublished: '2026-01-01',
    author: {
      '@type': 'Organization',
      name: 'KbSnap.in',
      url: 'https://www.kbsnap.in',
    },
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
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
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">{guide.description}</p>

              {/* Render formatted markdown content */}
              <div className="text-base leading-relaxed text-gray-700">
                {guide.content ? parseMarkdown(guide.content) : <p>No content available</p>}
              </div>
            </article>

            {/* Related Exams */}
            {relatedExams.length > 0 && (
              <div className="mt-12 pt-8 border-t">
                <h2 className="text-2xl font-bold mb-4">Exams This Guide Applies To</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {relatedExams.map((exam) => (
                    <Link
                      key={exam.id}
                      href={`/resize/${exam.id}`}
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

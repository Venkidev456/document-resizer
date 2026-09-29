import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllExams, getExamById } from '@/data/exams';
import { SPEC_VERIFICATION, isSpecVerified } from '@/data/specVerification';
import { CONTACT_EMAIL, OWNER, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Exam Spec Updates & Verification Log | KbSnap',
  description:
    'Which KbSnap exam photo and signature presets have been checked against the official notification, when, and against which document.',
  alternates: { canonical: '/spec-updates' },
};

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const byNewest = (a: { checkedOn?: string }, b: { checkedOn?: string }) =>
  (b.checkedOn ?? '').localeCompare(a.checkedOn ?? '');

export default function SpecUpdatesPage() {
  const entries = Object.entries(SPEC_VERIFICATION).map(([examId, record]) => ({
    examId,
    examName: getExamById(examId)?.name ?? examId,
    ...record,
  }));
  const verified = entries.filter((entry) => isSpecVerified(entry.examId)).sort(byNewest);
  const totalExams = getAllExams().length;
  const uncheckedCount = totalExams - verified.length;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Exam Spec Updates & Verification Log',
    url: `${SITE_URL}/spec-updates`,
    author: { '@type': 'Person', name: OWNER.name, url: `${SITE_URL}/about` },
  };

  return (
    <main className="container-max py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <article className="max-w-4xl space-y-10 text-gray-700 leading-7">
        <header>
          <h1 className="text-4xl font-bold text-gray-900">Exam Spec Updates</h1>
          <p className="mt-4 text-lg">
            Photo and signature rules change from one recruitment cycle to the next. This page records which KbSnap
            presets have been checked against the official notification, when, and against which document.
          </p>
          <p className="mt-3 text-sm text-gray-600">
            {verified.length} of {totalExams} presets verified. Checked by {OWNER.name}.
          </p>
        </header>

        <section data-testid="verified-specs">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">Verified against the official notification</h2>
          {verified.length === 0 ? (
            <p>No presets have been verified yet.</p>
          ) : (
            <ul className="space-y-6">
              {verified.map((entry) => (
                <li key={entry.examId} className="rounded-lg border border-green-200 bg-white p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      <Link href={`/resize/${entry.examId}`} className="hover:underline">{entry.examName}</Link>
                    </h3>
                    {entry.checkedOn && (
                      <p className="text-sm text-gray-600">
                        Checked <time dateTime={entry.checkedOn}>{formatDate(entry.checkedOn)}</time>
                      </p>
                    )}
                  </div>
                  {entry.officialSummary && <p className="mt-2">{entry.officialSummary}</p>}
                  {entry.sourceUrl && (
                    <p className="mt-2 text-sm">
                      <a href={entry.sourceUrl} className="text-blue-700 underline" rel="noopener noreferrer" target="_blank">
                        Official source
                      </a>
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-bold text-gray-900">Everything else</h2>
          <p>
            The remaining {uncheckedCount} presets have not been checked against an official notification yet. They still
            work as a starting point, and their exam pages say so. Always confirm the pixel size, KB range and background
            rules in your own notification before you upload.
          </p>
          <p className="mt-3">
            Spotted a change in a new notification? Email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-700 underline">{CONTACT_EMAIL}</a> with a link to the
            official document and it will be checked and added here.
          </p>
        </section>
      </article>
    </main>
  );
}

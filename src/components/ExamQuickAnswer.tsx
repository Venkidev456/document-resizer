import type { QuickAnswerRow } from '@/data/examPageContent';
import { formatDate } from '@/components/SpecVerificationNotice';

interface ExamQuickAnswerProps {
  examName: string;
  rows: QuickAnswerRow[];
  note?: string;
  checkedOn: string;
  sourceUrl: string;
}

/** Short answer box at the top of an exam page: size limits for each document, plus when they were last checked. */
export default function ExamQuickAnswer({ examName, rows, note, checkedOn, sourceUrl }: ExamQuickAnswerProps) {
  return (
    <section className="mb-8 rounded-lg border border-blue-200 bg-white p-4 sm:p-5" data-testid="exam-quick-answer" aria-labelledby="quick-answer-heading">
      <h2 id="quick-answer-heading" className="mb-3 text-lg font-bold text-blue-950">
        {examName} size at a glance
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-blue-200 text-blue-900">
              <th scope="col" className="py-2 pr-4 font-semibold">Document</th>
              <th scope="col" className="py-2 pr-4 font-semibold">File size</th>
              <th scope="col" className="py-2 pr-4 font-semibold">Dimensions</th>
              <th scope="col" className="py-2 font-semibold">Format</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.document} className="border-b border-gray-100 last:border-0 text-gray-800">
                <th scope="row" className="py-2 pr-4 font-semibold">{row.document}</th>
                <td className="py-2 pr-4">{row.size}</td>
                <td className="py-2 pr-4">{row.dimensions}</td>
                <td className="py-2">{row.format}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <p className="mt-3 text-sm leading-6 text-gray-700">{note}</p>}
      <p className="mt-3 text-xs text-gray-600" data-testid="quick-answer-verified">
        Last verified: <time dateTime={checkedOn}>{formatDate(checkedOn)}</time>, against the{' '}
        <a href={sourceUrl} className="font-semibold text-blue-700 underline" rel="noopener noreferrer" target="_blank">
          {examName} notice
        </a>
        . Sizes can change with a new notification.
      </p>
    </section>
  );
}

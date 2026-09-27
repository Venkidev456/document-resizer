import type { SpecVerification } from '@/data/specVerification';

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

interface SpecVerificationNoticeProps {
  examName: string;
  verification: SpecVerification;
  officialSite?: string;
}

/** Tells candidates honestly whether a preset has been checked against the official notification. */
export default function SpecVerificationNotice({ examName, verification, officialSite }: SpecVerificationNoticeProps) {
  if (verification.status === 'verified' && verification.sourceUrl && verification.checkedOn) {
    return (
      <div className="mb-8 border-l-4 border-green-600 bg-green-50 p-4 text-sm text-green-900" data-testid="spec-verification" data-status="verified">
        <p>
          <strong>Checked against the official source</strong> on{' '}
          <time dateTime={verification.checkedOn}>{formatDate(verification.checkedOn)}</time>.{' '}
          <a href={verification.sourceUrl} className="font-semibold underline" rel="noopener noreferrer" target="_blank">
            View the official page
          </a>
          . Sizes can still change in a new notification.
        </p>
        {verification.officialSummary && (
          <p className="mt-2 leading-6" data-testid="official-summary">
            <strong>Official requirement:</strong> {verification.officialSummary}
          </p>
        )}
      </div>
    );
  }

  if (verification.status === 'conflict' && verification.publicNote) {
    return (
      <div className="mb-8 border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-950" data-testid="spec-verification" data-status="conflict">
        <p className="font-bold">Check the {examName} size before you upload</p>
        <p className="mt-1 leading-6">{verification.publicNote}</p>
      </div>
    );
  }

  return (
    <p className="mb-8 border-l-4 border-gray-400 bg-gray-50 p-4 text-sm text-gray-700" data-testid="spec-verification" data-status="unverified">
      <strong>Not yet checked against the latest official notification.</strong> These sizes come from published
      requirements for recent cycles. Please confirm them{' '}
      {officialSite ? (
        <>
          on the{' '}
          <a href={officialSite} className="font-semibold underline" rel="noopener noreferrer" target="_blank">
            official {examName} website
          </a>
        </>
      ) : (
        <>in your official notification</>
      )}{' '}
      before you upload.
    </p>
  );
}

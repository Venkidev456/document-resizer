'use client';

import { progressPercent } from './mobileTools';

/** Progress bar for tool processing: fills to the real step count when known, pulses when it isn't. */
export default function ToolProgress({
  label,
  done,
  total,
  className = 'mt-6 border-t border-gray-200 pt-6',
}: {
  label: string;
  done?: number;
  total?: number;
  className?: string;
}) {
  const percent = progressPercent(done, total);
  return (
    <div data-testid="tool-progress" role="status" className={className}>
      <div
        className="h-2 w-full overflow-hidden bg-gray-200"
        role="progressbar"
        aria-label="Processing progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent ?? undefined}
      >
        {percent === null ? (
          <div className="h-full w-1/2 animate-pulse bg-blue-700" />
        ) : (
          <div className="h-full bg-blue-700 transition-all" style={{ width: `${percent}%` }} />
        )}
      </div>
      <p className="mt-3 text-sm font-medium text-gray-700">{label}</p>
    </div>
  );
}

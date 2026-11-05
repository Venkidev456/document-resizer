'use client';

import { X } from 'lucide-react';
import { progressPercent } from './mobileTools';

/** Progress bar for tool processing: fills to the real step count when known, pulses when it isn't. */
export default function ToolProgress({
  label,
  done,
  total,
  className = 'mt-6 border-t border-gray-200 pt-6',
  onCancel,
  cancelLabel = 'Cancel',
}: {
  label: string;
  done?: number;
  total?: number;
  className?: string;
  /** Shows a Cancel button; the job stops at its next page or file. */
  onCancel?: () => void;
  cancelLabel?: string;
}) {
  const percent = progressPercent(done, total);
  return (
    <div data-testid="tool-progress" className={className}>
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
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm font-medium text-gray-700">{label}</p>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            data-testid="cancel-job"
            className="inline-flex min-h-11 items-center gap-1 border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-800 hover:border-red-500 hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <X size={16} aria-hidden="true" />
            {cancelLabel}
          </button>
        )}
      </div>
    </div>
  );
}

'use client';

import { useEffect } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { explainError, type ErrorContext } from '@/lib/errorMessages';
import { trackEvent } from '@/lib/analytics';

interface ProcessingErrorNoticeProps {
  /** Error type from `errorTypeOf`, or target_too_large / target_too_small. */
  reason: string;
  context?: ErrorContext;
  /** GA4 `tool` parameter. */
  tool: string;
  fileType?: string;
  /** Runs the same job again with the user's current settings. Shown only when a retry can help. */
  onRetry?: () => void;
}

/**
 * Failure message with the reason, a fix and a Retry button. Never scrolls or moves focus.
 * Sends `processing_error` alongside the existing `processing_failed` event.
 */
export default function ProcessingErrorNotice({ reason, context, tool, fileType, onRetry }: ProcessingErrorNoticeProps) {
  const { message, fix, retryable } = explainError(reason, context);

  useEffect(() => {
    trackEvent('processing_error', {
      tool,
      processing_error_reason: reason,
      ...(fileType ? { file_type: fileType } : {}),
    });
  }, [reason, tool, fileType]);

  return (
    <div role="alert" data-testid="processing-error" data-reason={reason} className="mt-4 border border-red-200 bg-red-50 p-4 text-sm">
      <p className="flex items-start gap-2 font-semibold text-red-800">
        <AlertTriangle size={18} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </p>
      <p className="mt-2 text-gray-800">
        <span className="font-semibold">How to fix: </span>
        {fix}
      </p>
      {retryable && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex min-h-10 items-center gap-2 border border-red-300 bg-white px-4 py-2 font-semibold text-red-800 hover:bg-red-100"
        >
          <RotateCcw size={16} aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}

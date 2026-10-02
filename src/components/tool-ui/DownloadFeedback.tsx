'use client';

import { useEffect, useState } from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { FEEDBACK_NOTE_MAX, scrubFeedbackNote } from '@/lib/feedback';

const SESSION_KEY_PREFIX = 'kbsnap-feedback-asked:';

interface DownloadFeedbackProps {
  /** True once the user has downloaded the current result. */
  visible: boolean;
  /** GA4 parameters. */
  tool: string;
  exam?: string;
}

type Step = 'idle' | 'ask' | 'note' | 'done';

/** One ask per tool per tab session, so each tool (images, PDF, passport...) gets its own feedback. */
function claimSessionSlot(tool: string): boolean {
  try {
    const key = SESSION_KEY_PREFIX + tool;
    if (window.sessionStorage.getItem(key)) return false;
    window.sessionStorage.setItem(key, '1');
    return true;
  } catch {
    return false;
  }
}

/** "Did it work for you?" with icon-only thumbs up/down buttons, shown right below the download button, asked once per tool per session after a download. Never blocks the download. */
export default function DownloadFeedback({ visible, tool, exam }: DownloadFeedbackProps) {
  const [step, setStep] = useState<Step>('idle');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (visible && step === 'idle' && claimSessionSlot(tool)) {
      setStep('ask');
      trackEvent('feedback_shown', { tool, ...(exam ? { exam } : {}) });
    }
  }, [visible, step, tool, exam]);

  if (!visible || step === 'idle') return null;

  const params = { tool, ...(exam ? { exam } : {}) };

  function answer(result: 'up' | 'down') {
    trackEvent('feedback_submitted', { ...params, result });
    setStep(result === 'up' ? 'done' : 'note');
  }

  function sendNote() {
    const cleaned = scrubFeedbackNote(note);
    if (cleaned) trackEvent('feedback_note_submitted', { ...params, result: 'down', note: cleaned });
    setStep('done');
  }

  return (
    <section data-testid="download-feedback" aria-label="Feedback" className="mt-3 border border-gray-200 bg-gray-50 p-4 text-sm">
      {step === 'ask' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold text-gray-900">Did it work for you?</p>
          <div className="flex flex-none items-center gap-2">
            <button
              type="button"
              onClick={() => answer('up')}
              className="inline-flex h-10 w-10 items-center justify-center border border-gray-300 bg-white text-gray-800 hover:border-green-600 hover:text-green-700"
              aria-label="Yes, it worked"
              title="Yes, it worked"
            >
              <ThumbsUp size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => answer('down')}
              className="inline-flex h-10 w-10 items-center justify-center border border-gray-300 bg-white text-gray-800 hover:border-red-600 hover:text-red-700"
              aria-label="No, it didn't work"
              title="No, it didn't work"
            >
              <ThumbsDown size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      {step === 'note' && (
        <div>
          <label htmlFor="download-feedback-note" className="font-semibold text-gray-900">
            Sorry about that. What went wrong? (optional)
          </label>
          <textarea
            id="download-feedback-note"
            value={note}
            maxLength={FEEDBACK_NOTE_MAX}
            rows={2}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. the form says the photo is too small"
            className="mt-2 w-full border border-gray-300 bg-white p-2"
          />
          <p className="mt-1 text-xs text-gray-600">Please don&apos;t include your name, phone number, email or roll number.</p>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={sendNote} className="min-h-10 bg-blue-700 px-4 font-semibold text-white hover:bg-blue-800">
              Send
            </button>
            <button type="button" onClick={() => setStep('done')} className="min-h-10 border border-gray-300 bg-white px-4 font-semibold">
              Skip
            </button>
          </div>
        </div>
      )}
      {step === 'done' && (
        <p role="status" className="font-medium text-gray-800">
          Thanks for the feedback.
        </p>
      )}
    </section>
  );
}

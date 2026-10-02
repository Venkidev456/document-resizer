'use client';

import { useEffect, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { FEEDBACK_NOTE_MAX, scrubFeedbackNote } from '@/lib/feedback';

const SESSION_KEY = 'kbsnap-feedback-asked';

interface DownloadFeedbackProps {
  /** True once the user has downloaded the current result. */
  visible: boolean;
  /** GA4 parameters. */
  tool: string;
  exam?: string;
}

type Step = 'idle' | 'ask' | 'note' | 'done';

function claimSessionSlot(): boolean {
  try {
    if (window.sessionStorage.getItem(SESSION_KEY)) return false;
    window.sessionStorage.setItem(SESSION_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

/** "Did it work for you? 👍 / 👎", asked once per session after a download. Never blocks the download. */
export default function DownloadFeedback({ visible, tool, exam }: DownloadFeedbackProps) {
  const [step, setStep] = useState<Step>('idle');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (visible && step === 'idle' && claimSessionSlot()) setStep('ask');
  }, [visible, step]);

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
    <section data-testid="download-feedback" aria-label="Feedback" className="mt-8 border border-gray-200 bg-gray-50 p-4 text-sm">
      {step === 'ask' && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-semibold text-gray-900">Did it work for you?</p>
          <button
            type="button"
            onClick={() => answer('up')}
            className="min-h-10 border border-gray-300 bg-white px-4 font-semibold hover:border-green-600"
            aria-label="Yes, it worked"
          >
            👍 Yes
          </button>
          <button
            type="button"
            onClick={() => answer('down')}
            className="min-h-10 border border-gray-300 bg-white px-4 font-semibold hover:border-red-600"
            aria-label="No, it didn't work"
          >
            👎 No
          </button>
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

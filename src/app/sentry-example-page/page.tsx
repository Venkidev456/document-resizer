'use client';

import * as Sentry from '@sentry/nextjs';
import { useState } from 'react';

export default function SentryExamplePage() {
  const [status, setStatus] = useState('Ready to send a test error.');

  const triggerTestError = () => {
    setStatus('Sending test error...');

    Sentry.captureException(new Error('Sentry test error from /sentry-example-page'), {
      tags: {
        page: 'sentry-example-page',
      },
      extra: {
        route: '/sentry-example-page',
        triggeredAt: new Date().toISOString(),
      },
    });

    setStatus('Test error sent. Check your Sentry Issues dashboard.');
  };

  return (
    <main className="mx-auto max-w-2xl p-8 text-slate-900">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
          Sentry verification
        </p>
        <h1 className="mb-4 text-3xl font-bold tracking-tight">Sentry example page</h1>
        <p className="mb-6 text-base text-slate-600">
          This page lets you trigger a test exception so you can confirm Sentry is receiving
          events from the app.
        </p>

        <button
          type="button"
          onClick={triggerTestError}
          className="inline-flex items-center justify-center rounded-md bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
        >
          Trigger test error
        </button>

        <p aria-live="polite" className="mt-5 text-sm text-slate-600">
          {status}
        </p>
      </div>
    </main>
  );
}

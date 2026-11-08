import { Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import { CONTENT_UPDATED } from '@/lib/site';

function formatMonthYear(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/**
 * Privacy and independence notes shown under every tool. `formLimits` adds the freshness + "check the upload
 * instructions" note, which only belongs on tools used to meet a form's size rules (not on converters or PDF page tools).
 */
export default function TrustBlock({ updated = CONTENT_UPDATED, formLimits = false }: { updated?: string; formLimits?: boolean }) {
  return (
    <aside
      aria-label="About this tool"
      data-testid="trust-block"
      className={`grid gap-4 border border-gray-200 bg-white p-5 text-sm text-gray-700 ${formLimits ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}
    >
      <div className="flex gap-3">
        <Lock className="mt-0.5 h-5 w-5 flex-none text-green-700" aria-hidden="true" />
        <p>
          <strong className="block text-gray-900">Files stay on your device</strong>
          Processing runs in your browser. Nothing is uploaded to a server.
        </p>
      </div>
      {formLimits && (
        <div className="flex gap-3">
          <RefreshCw className="mt-0.5 h-5 w-5 flex-none text-blue-700" aria-hidden="true" />
          <p>
            <strong className="block text-gray-900">
              Updated <time dateTime={updated}>{formatMonthYear(updated)}</time>
            </strong>
            Always check the size limit in the latest upload instructions you were given.
          </p>
        </div>
      )}
      <div className="flex gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-gray-700" aria-hidden="true" />
        <p>
          <strong className="block text-gray-900">Independent tool</strong>
          KbSnap is not affiliated with any website or organisation that asks you to upload files.
        </p>
      </div>
    </aside>
  );
}

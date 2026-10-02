'use client';

import { usePathname } from 'next/navigation';
import { ArrowRight, Share2 } from 'lucide-react';
import RelatedToolLink from './RelatedToolLink';
import { trackEvent } from '@/lib/analytics';

export interface NextStep {
  href: string;
  label: string;
}

export const EXAM_NEXT_STEPS: NextStep[] = [
  { href: '/tools/photo-signature-joiner', label: 'Join photo + signature in one image' },
  { href: '/tools/compress-pdf', label: 'Compress a certificate PDF' },
  { href: '/tools/jpg-to-pdf', label: 'Convert a marksheet JPG to PDF' },
];

const DEFAULT_SHARE_TEXT = 'Resize exam photos, signatures and PDFs to the exact KB size. Free, and files stay on your phone:';

/**
 * Shown on a successful result: "next step" links to the tool usually needed after this one,
 * plus a WhatsApp share of the page link (never the file — files stay on the device).
 */
export default function ResultNextSteps({
  from,
  steps,
  shareText = DEFAULT_SHARE_TEXT,
}: {
  from: string;
  steps: NextStep[];
  shareText?: string;
}) {
  const pathname = usePathname();
  const visibleSteps = steps.filter((step) => step.href !== pathname).slice(0, 3);
  const pageUrl = typeof window === 'undefined' ? '' : `${window.location.origin}${pathname ?? ''}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${pageUrl}`.trim())}`;

  return (
    <div className="mt-5 border border-gray-200 bg-gray-50 p-4" data-testid="result-next-steps">
      {visibleSteps.length > 0 && (
        <>
          <p className="text-sm font-semibold text-gray-900">Next step</p>
          <ul className="mt-2 space-y-2">
            {visibleSteps.map((step) => (
              <li key={step.href}>
                <RelatedToolLink
                  href={step.href}
                  from={from}
                  className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"
                >
                  {step.label}
                  <ArrowRight size={15} aria-hidden="true" />
                </RelatedToolLink>
              </li>
            ))}
          </ul>
        </>
      )}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('share_clicked', { method: 'whatsapp', from })}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 border border-green-700 bg-white px-4 py-2 text-sm font-semibold text-green-800 hover:bg-green-50"
        data-testid="share-whatsapp"
      >
        <Share2 size={16} aria-hidden="true" />
        Share on WhatsApp
      </a>
      <p className="mt-2 text-xs text-gray-500">Shares a link to this tool, not your file.</p>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import { Share2 } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { canShareFiles } from './mobileTools';

/**
 * "Share / Save to Files" via the Web Share API. Renders nothing on browsers that can't share
 * files (most desktops), so they keep the plain download button. On iOS this is the reliable way
 * to save a generated PDF to Files or send it to another app.
 */
export default function ShareFileButton({
  blob,
  fileName,
  tool,
  onShared,
}: {
  blob: Blob;
  fileName: string;
  tool: string;
  onShared?: () => void;
}) {
  const file = useMemo(() => new File([blob], fileName, { type: blob.type || 'application/octet-stream' }), [blob, fileName]);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(canShareFiles(typeof navigator === 'undefined' ? undefined : navigator, [file]));
  }, [file]);

  if (!supported) return null;

  async function handleShare() {
    try {
      await navigator.share({ files: [file], title: fileName });
      trackEvent('share_completed', { tool });
      onShared?.();
    } catch (error) {
      // Closing the share sheet rejects with AbortError; that's not a failure worth reporting.
      if (!(error instanceof Error && error.name === 'AbortError')) trackEvent('share_failed', { tool });
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      data-testid="share-file"
      className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-800 hover:border-blue-500 hover:bg-gray-50"
    >
      <Share2 size={18} aria-hidden="true" />
      Share / Save to Files
    </button>
  );
}

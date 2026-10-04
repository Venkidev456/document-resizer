'use client';

import { useEffect, useMemo, useState } from 'react';
import { Share2 } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { canShareFiles } from './mobileTools';

export interface ShareableFile {
  blob: Blob;
  fileName: string;
}

/**
 * "Share / Save to Files" via the Web Share API. Renders nothing on browsers that can't share
 * these files (most desktops), so they keep the plain download button. On iOS this is the reliable
 * way to save a generated file to Files/Photos or send it to another app. Several files are shared
 * as-is (not zipped), which phones handle better than a ZIP.
 */
export default function ShareFileButton({
  files,
  tool,
  onShared,
}: {
  files: ShareableFile[];
  tool: string;
  onShared?: () => void;
}) {
  const shareFiles = useMemo(
    () => files.map(({ blob, fileName }) => new File([blob], fileName, { type: blob.type || 'application/octet-stream' })),
    [files]
  );
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(canShareFiles(typeof navigator === 'undefined' ? undefined : navigator, shareFiles));
  }, [shareFiles]);

  if (!supported) return null;

  async function handleShare() {
    try {
      await navigator.share({ files: shareFiles, ...(shareFiles.length === 1 ? { title: shareFiles[0].name } : {}) });
      trackEvent('share_completed', { tool, file_count: shareFiles.length });
      onShared?.();
    } catch (error) {
      // Closing the share sheet rejects with AbortError; that's not a failure worth reporting.
      if (!(error instanceof Error && error.name === 'AbortError')) trackEvent('share_failed', { tool, file_count: shareFiles.length });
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
      {shareFiles.length === 1 ? 'Share / Save to Files' : `Share all (${shareFiles.length}) / Save to Files`}
    </button>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { formatBytes } from '@/lib/download';

interface ResultPreviewProps {
  /** Combined size of the uploaded file(s). */
  originalSize: number;
  output: Blob;
  /** Shows a thumbnail of the output. Leave off for PDFs. */
  showImage?: boolean;
  alt?: string;
}

/** "Original 1.2MB → 28KB" next to a thumbnail of the finished file, shown above the Download button. */
export default function ResultPreview({ originalSize, output, showImage = true, alt = 'Preview of your resized file' }: ResultPreviewProps) {
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (!showImage || output.size === 0) return undefined;
    const nextUrl = URL.createObjectURL(output);
    setUrl(nextUrl);
    return () => {
      URL.revokeObjectURL(nextUrl);
      setUrl('');
    };
  }, [output, showImage]);

  return (
    <div data-testid="result-preview" className="mt-5 flex items-center gap-4 border border-gray-200 bg-gray-50 p-3">
      {showImage && url && (
        // eslint-disable-next-line @next/next/no-img-element -- local object URL, not an optimisable asset
        <img
          src={url}
          alt={alt}
          className="h-24 w-24 flex-shrink-0 border border-gray-200 bg-white object-contain"
        />
      )}
      <p className="text-sm text-gray-700">
        <span className="block text-xs font-medium uppercase tracking-wide text-gray-500">File size</span>
        <span data-testid="result-preview-sizes" className="mt-1 block text-base font-semibold text-gray-900">
          Original {formatBytes(originalSize)} → {formatBytes(output.size)}
        </span>
        {showImage && <span className="mt-1 block text-xs text-gray-600">Check the photo before you download it.</span>}
      </p>
    </div>
  );
}

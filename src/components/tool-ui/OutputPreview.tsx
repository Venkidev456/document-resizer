'use client';

import { useEffect, useState } from 'react';
import PdfPagePreview from './PdfPagePreview';
import EnlargeableImage from './ZoomableImage';

/** Preview of any finished file: page 1 + "All pages" for PDFs, a tap-to-enlarge image otherwise. */
export default function OutputPreview({ blob, caption = 'Preview of your file' }: { blob: Blob; caption?: string }) {
  const [url, setUrl] = useState('');
  const isImage = blob.type.startsWith('image/');

  useEffect(() => {
    if (!isImage || blob.size === 0) return undefined;
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl('');
    };
  }, [blob, isImage]);

  if (blob.type === 'application/pdf') return <PdfPagePreview blob={blob} caption={caption} />;
  if (!isImage || !url) return null;
  return (
    <div className="mt-5 flex items-center gap-3 border border-gray-200 bg-gray-50 p-3" data-testid="output-preview">
      <EnlargeableImage src={url} alt={caption} title={caption} className="h-24 w-24 border border-gray-200 bg-white object-contain" />
      <p className="text-xs text-gray-600">Tap the preview to enlarge it.</p>
    </div>
  );
}

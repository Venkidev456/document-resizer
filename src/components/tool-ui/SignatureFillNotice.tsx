'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { isSignatureTooSmall, measureInkFillFromBlob, type InkFill } from '@/processing/signatureFill';

/** Warns when the finished signature sits small in its box; shows nothing when it fills the box well. */
export default function SignatureFillNotice({ output }: { output: Blob }) {
  const [fill, setFill] = useState<InkFill | null>(null);

  useEffect(() => {
    let cancelled = false;
    setFill(null);
    measureInkFillFromBlob(output)
      .then((measured) => {
        if (!cancelled) setFill(measured);
      })
      .catch(() => {
        // Measurement is advice only; skip it if the browser can't decode the output.
      });
    return () => {
      cancelled = true;
    };
  }, [output]);

  if (!fill || !isSignatureTooSmall(fill)) return null;

  return (
    <div data-testid="signature-fill-warning" className="mt-5 flex items-start gap-2 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <AlertTriangle size={18} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
      <p>
        The signature spans only about {Math.round(fill.width * 100)}% of the image width. A small signature in a wide
        white box is hard to read at upload size. Zoom in on the crop so the ink fills most of the frame, then resize again.
      </p>
    </div>
  );
}

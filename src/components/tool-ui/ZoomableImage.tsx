'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import PreviewDialog from './PreviewDialog';

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const clampZoom = (value: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100));

export function ZoomControls({ zoom, onChange }: { zoom: number; onChange: (zoom: number) => void }) {
  const btn = 'inline-flex min-h-11 min-w-11 items-center justify-center border border-gray-300 bg-white hover:border-blue-500 disabled:opacity-40';
  return (
    <div className="flex flex-none items-center gap-1" role="group" aria-label="Zoom">
      <button type="button" className={btn} aria-label="Zoom out" disabled={zoom <= MIN_ZOOM} onClick={() => onChange(clampZoom(zoom - 0.5))}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <span className="w-12 text-center text-xs tabular-nums text-gray-700" aria-live="polite">{Math.round(zoom * 100)}%</span>
      <button type="button" className={btn} aria-label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => onChange(clampZoom(zoom + 0.5))}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

/** Image shown fit-to-screen; zoom with +/- (or the browser pinch), then pan by scrolling/dragging. */
export function ZoomableImage({ src, alt, zoom }: { src: string; alt: string; zoom: number }) {
  return (
    <div className="h-full overflow-auto bg-gray-100" style={{ touchAction: 'pan-x pan-y pinch-zoom' }}>
      <div className="flex min-h-full min-w-full items-center justify-center" style={{ width: `${zoom * 100}%` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
        <img src={src} alt={alt} className="max-h-full w-full object-contain" style={{ maxHeight: zoom === 1 ? '100%' : 'none' }} />
      </div>
    </div>
  );
}

/** Thumbnail button that opens the image large in a dialog. */
export default function EnlargeableImage({
  src,
  alt,
  title = 'Preview',
  className = '',
}: {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setZoom(1);
          setOpen(true);
        }}
        aria-label={`Enlarge: ${alt}`}
        className="flex-shrink-0 cursor-zoom-in"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
        <img src={src} alt={alt} className={className} />
      </button>
      <PreviewDialog open={open} onClose={() => setOpen(false)} title={title} toolbar={<ZoomControls zoom={zoom} onChange={setZoom} />}>
        <ZoomableImage src={src} alt={alt} zoom={zoom} />
      </PreviewDialog>
    </>
  );
}

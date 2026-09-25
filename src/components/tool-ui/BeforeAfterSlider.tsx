'use client';

import { useState } from 'react';

/** Drag-to-compare preview of the original and processed image, both drawn in the same box. */
export default function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  label,
}: {
  beforeUrl: string;
  afterUrl: string;
  label: string;
}) {
  const [position, setPosition] = useState(50);

  return (
    <div data-testid="before-after">
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-gray-200 bg-[repeating-conic-gradient(#f3f4f6_0%_25%,#fff_0%_50%)] bg-[length:16px_16px]">
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
        <img src={afterUrl} alt={`${label} after compression`} className="absolute inset-0 h-full w-full object-contain" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
          <img src={beforeUrl} alt={`${label} original`} className="h-full w-full object-contain" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-blue-700" style={{ left: `${position}%` }} aria-hidden="true" />
        <span className="absolute left-2 top-2 bg-gray-900/75 px-2 py-0.5 text-xs font-semibold text-white">Original</span>
        <span className="absolute right-2 top-2 bg-blue-700/90 px-2 py-0.5 text-xs font-semibold text-white">Compressed</span>
      </div>
      <label className="mt-2 block text-xs font-medium text-gray-600">
        <span className="sr-only">Compare original and compressed</span>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          className="w-full"
        />
      </label>
    </div>
  );
}

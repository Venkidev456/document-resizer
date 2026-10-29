'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { parseSizePreset, type SizePreset, type SizePresetConfig } from '@/lib/sizePreset';

interface SizePresetSyncProps {
  config: SizePresetConfig;
  onPreset: (preset: SizePreset) => void;
}

function Reader({ config, onPreset }: SizePresetSyncProps) {
  const params = useSearchParams();
  const { size, min } = parseSizePreset(params, config);
  const onPresetRef = useRef(onPreset);

  useEffect(() => {
    onPresetRef.current = onPreset;
  });

  useEffect(() => {
    if (size !== null || min !== null) onPresetRef.current({ size, min });
  }, [size, min]);

  return null;
}

// Renders nothing. The Suspense boundary keeps useSearchParams from turning the whole tool into client-only HTML.
export default function SizePresetSync(props: SizePresetSyncProps) {
  return (
    <Suspense fallback={null}>
      <Reader {...props} />
    </Suspense>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { heavyJobWarning, reportedDeviceMemory, type HeavyJob } from '@/lib/deviceLimits';

/** Warns before a job that may be too big for this device's memory. Advisory only: the user can still go ahead. */
export default function HeavyJobNotice({ job, className = 'mt-4' }: { job: HeavyJob | null; className?: string }) {
  // Read after hydration so the server HTML doesn't depend on the device.
  const [memory, setMemory] = useState<number | undefined>(undefined);
  useEffect(() => setMemory(reportedDeviceMemory()), []);

  const warning = job ? heavyJobWarning(job, memory) : '';
  if (!warning) return null;
  return (
    <p data-testid="heavy-job-warning" className={`border-l-4 border-amber-500 bg-amber-50 p-3 text-sm text-amber-900 ${className}`}>
      {warning}
    </p>
  );
}

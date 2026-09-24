// GA4 event helper for tool interactions. Never pass file contents or file names.
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === 'function') gtag('event', name, params);
}

export function sizeBucket(bytes: number): string {
  const kb = bytes / 1024;
  if (kb < 500) return 'under_500kb';
  if (kb < 2048) return '500kb_2mb';
  if (kb < 10240) return '2mb_10mb';
  return 'over_10mb';
}

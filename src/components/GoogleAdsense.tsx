'use client';

import Script from 'next/script';

// Public AdSense client ID — safe to expose, it's meant to appear in page HTML.
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-4205397750873413';

/** Loads the AdSense library only (no ad units placed here, so it can't overlap page content). */
export default function GoogleAdsense() {
  if (!ADSENSE_CLIENT) return null;

  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}

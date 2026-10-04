'use client';

import { usePathname } from 'next/navigation';

// Public AdSense client ID — safe to expose, it's meant to appear in page HTML.
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-4205397750873413';

/**
 * Renders the raw AdSense <script> tag as plain JSX (not next/script) so it is prerendered into
 * the initial HTML — required for Google's site-verification crawler, which doesn't wait for
 * hydration. Only rendered on `allowedPaths` (indexable content pages), so ads never sit on 404/error
 * screens, noindexed pages, forms or legal notices.
 */
export default function GoogleAdsense({ allowedPaths }: { allowedPaths: string[] }) {
  const pathname = usePathname();
  if (!ADSENSE_CLIENT || !allowedPaths.includes(pathname)) return null;

  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
    />
  );
}

// Public AdSense client ID — safe to expose, it's meant to appear in page HTML.
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-4205397750873413';

/**
 * Renders the raw AdSense <script> tag as plain server-rendered JSX (not next/script) so it
 * appears literally in the initial HTML response — required for Google's site-verification
 * crawler, which checks raw HTML and doesn't wait for client hydration. No ad units are placed
 * here, so this can't overlap or shift page content.
 */
export default function GoogleAdsense() {
  if (!ADSENSE_CLIENT) return null;

  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
    />
  );
}

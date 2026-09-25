'use client';

import { Suspense, useEffect, useState } from 'react';
import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

const CRAWLER_USER_AGENT_PATTERNS = [
  /bot/i,
  /crawl/i,
  /spider/i,
  /slurp/i,
  /bingpreview/i,
  /duckduckbot/i,
  /googlebot/i,
  /yandex/i,
  /baiduspider/i,
  /facebot/i,
  /twitterbot/i,
  /semrushbot/i,
  /petalbot/i,
  /ahrefsbot/i,
  /mj12bot/i,
  /linkedinbot/i,
  /ia_archiver/i,
  /applebot/i,
  /headless/i,
  /playwright/i,
  /puppeteer/i,
];

export function shouldTrackAnalytics(userAgent: string | null | undefined, isBotLikeEnvironment: boolean) {
  if (isBotLikeEnvironment) return false;
  if (!userAgent) return true;

  const normalizedUserAgent = userAgent.toLowerCase();
  return !CRAWLER_USER_AGENT_PATTERNS.some((pattern) => pattern.test(normalizedUserAgent));
}

/** Fires a GA4 page_view on every App Router client-side navigation (gtag's own load-time page_view misses these). */
function GAPageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!GA_MEASUREMENT_ID || typeof window.gtag !== 'function') return;

    const isBotLikeEnvironment =
      typeof navigator === 'undefined' ||
      !navigator.userAgent ||
      navigator.webdriver ||
      /bot|crawl|spider|slurp|preview|headless|playwright|puppeteer/i.test(navigator.userAgent);

    if (!shouldTrackAnalytics(navigator?.userAgent, isBotLikeEnvironment)) return;

    const query = searchParams.toString();
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_path: query ? `${pathname}?${query}` : pathname,
    });
  }, [pathname, searchParams]);

  return null;
}

export default function GoogleAnalytics() {
  // Decided after hydration: `navigator` doesn't exist on the server, so checking it during render caused a mismatch.
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    const isBotLikeEnvironment =
      !navigator.userAgent ||
      navigator.webdriver ||
      /bot|crawl|spider|slurp|preview|headless|playwright|puppeteer/i.test(navigator.userAgent);
    setEnabled(shouldTrackAnalytics(navigator.userAgent, isBotLikeEnvironment));
  }, []);

  if (!GA_MEASUREMENT_ID || !enabled) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });
        `}
      </Script>
      <Suspense fallback={null}>
        <GAPageViewTracker />
      </Suspense>
    </>
  );
}

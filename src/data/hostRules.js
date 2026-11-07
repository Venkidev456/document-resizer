// Host-level rules applied by next.config.js. They live in the app (not in netlify.toml/_headers or the
// Vercel dashboard) so they move with the code whichever host serves it.

const CANONICAL_ORIGIN = 'https://www.kbsnap.in';
const APEX_HOST = 'kbsnap.in';

// One 301 from the apex host to the canonical www origin, keeping the path and query string.
// Legacy path redirects get an apex copy that points straight at their final www URL, so an apex
// legacy link is a single hop too. These must run before the www-only path redirects.
export function getHostRedirects(pathRedirects = []) {
  const apex = [{ type: 'host', value: APEX_HOST }];
  return [
    ...pathRedirects.map(({ source, destination }) => ({
      source,
      has: apex,
      destination: `${CANONICAL_ORIGIN}${destination}`,
      statusCode: 301,
    })),
    {
      source: '/:path*',
      has: apex,
      destination: `${CANONICAL_ORIGIN}/:path*`,
      statusCode: 301,
    },
  ];
}

// Report-only until a deploy shows zero console violations for GA, JSON-LD, AdSense, and the contact form,
// then switch the key to Content-Security-Policy (enforcing). *.adtrafficquality.google is AdSense's
// invalid-traffic check; fundingchoicesmessages.google.com serves Google's consent message (EEA/UK/CH).
export const CSP_REPORT_PATH = '/api/csp-report';
const CSP_REPORT_GROUP = 'csp-endpoint';

const CSP_REPORT_ONLY = [
  "default-src 'self'",
  // 'wasm-unsafe-eval' lets the MozJPEG encoder compile its WebAssembly; it doesn't allow eval().
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://www.googletagservices.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com",
  "worker-src 'self'",
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://api.web3forms.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://*.adtrafficquality.google https://fundingchoicesmessages.google.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io",
  "frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com",
  // blob: covers previews of the user's own files (URL.createObjectURL); nothing is fetched remotely.
  "img-src 'self' data: blob: https:",
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  // Violations go to /api/csp-report. report-uri for Safari and Firefox, report-to for Chromium.
  `report-uri ${CSP_REPORT_PATH}`,
  `report-to ${CSP_REPORT_GROUP}`,
].join('; ');

// Next.js sets Cache-Control for hashed /_next/static assets itself, so only the files that must
// revalidate get an explicit cache policy here.
export function getSecurityHeaders() {
  return [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(self), microphone=()' },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Reporting-Endpoints', value: `${CSP_REPORT_GROUP}="${CSP_REPORT_PATH}"` },
        { key: 'Content-Security-Policy-Report-Only', value: CSP_REPORT_ONLY },
      ],
    },
    {
      source: '/sw.js',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }],
    },
    {
      source: '/manifest.webmanifest',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, must-revalidate' }],
    },
  ];
}

import { withSentryConfig } from '@sentry/nextjs/config';
import { getLegacyRedirects } from './src/data/legacyRedirects.js';
import { getHostRedirects, getSecurityHeaders } from './src/data/hostRules.js';

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  trailingSlash: false,
  typescript: {
    tsconfigPath: './tsconfig.json',
  },
  async redirects() {
    const legacy = getLegacyRedirects();
    return [...getHostRedirects(legacy), ...legacy];
  },
  async headers() {
    return getSecurityHeaders();
  },
  // Generate static pages for all exams at build time
  experimental: {
    staticGenerationRetryCount: 1,
  },
};

export default withSentryConfig(nextConfig, {
  org: 'kbsnap',
  project: 'javascript-nextjs',
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
});

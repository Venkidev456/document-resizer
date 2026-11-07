import * as Sentry from '@sentry/nextjs';
import { SENTRY_PRIVACY_OPTIONS } from './src/lib/sentryPrivacy';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  ...SENTRY_PRIVACY_OPTIONS,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

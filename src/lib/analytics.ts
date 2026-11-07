import * as Sentry from '@sentry/nextjs';

declare global {
  interface Navigator {
    deviceMemory?: number;
  }

  interface Window {
    dataLayer: unknown[];
  }
}

export type FailureReport = {
  tool?: string;
  stage?: string;
  code?: string;
  err?: unknown;
  meta?: Record<string, unknown>;
};

const ERROR_TRACKING_DISABLED = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_ERROR_TRACKING === 'off';

function sanitizeMeta(meta: Record<string, unknown> = {}) {
  const safe: Record<string, unknown> = {};
  Object.entries(meta).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (typeof value === 'string' && value.length > 300) {
      safe[key] = `${value.slice(0, 297)}...`;
      return;
    }
    safe[key] = value;
  });
  if (typeof navigator !== 'undefined') {
    safe.browser = /android|iphone|ipad|mobile/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
    if (typeof navigator.deviceMemory === 'number') safe.deviceMemory = `${navigator.deviceMemory}GB`;
  }
  return safe;
}

export function reportFailure({ tool, stage, code, err, meta }: FailureReport) {
  if (ERROR_TRACKING_DISABLED || typeof window === 'undefined') return;

  try {
    const toolName = tool || 'unknown';
    const stageName = stage || 'unknown';
    const codeName = code || 'unknown';
    const safeMeta = sanitizeMeta(meta ?? {});
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtag === 'function') {
      gtag('event', 'processing_error', {
        tool: toolName,
        stage: stageName,
        code: codeName,
        ...safeMeta,
      });
    }

    const captureError = err instanceof Error ? err : new Error(codeName);

    Sentry.withScope((scope) => {
      scope.setTag('tool', toolName);
      scope.setTag('stage', stageName);
      scope.setTag('code', codeName);
      scope.setExtra('meta', safeMeta);
      scope.setFingerprint([toolName, stageName, codeName]);
      Sentry.captureException(captureError);
    });
  } catch {
    // Never let reporting break a tool result or user message.
  }
}

/**
 * Tool funnel events (names kept stable so GA4 history stays comparable):
 * tool_view → upload_started (files chosen) → processing_started → processing_completed |
 * processing_failed | processing_cancelled → download_completed (download clicked); workflow_reset.
 */
const FUNNEL_EVENTS = new Set([
  'tool_view',
  'upload_started',
  'processing_started',
  'processing_completed',
  'processing_failed',
  'processing_cancelled',
  'download_completed',
  'workflow_reset',
]);
const JOB_END_EVENTS = new Set(['processing_completed', 'processing_failed', 'processing_cancelled']);
const jobStarts = new Map<string, number>();

export function durationBucket(ms: number): string {
  if (ms < 2000) return 'under_2s';
  if (ms < 10_000) return '2s_10s';
  if (ms < 30_000) return '10s_30s';
  if (ms < 60_000) return '30s_60s';
  return 'over_60s';
}

/** Adds the shared, privacy-safe funnel parameters: tool_name, duration_bucket, error_category, batch_or_single. */
export function enrichEventParams(name: string, params: Record<string, unknown>, now = Date.now()): Record<string, unknown> {
  if (!FUNNEL_EVENTS.has(name)) return params;
  const tool = typeof params.tool === 'string' ? params.tool : undefined;
  const enriched: Record<string, unknown> = { ...params };
  if (tool && enriched.tool_name === undefined) enriched.tool_name = tool;
  if (name === 'processing_started' && tool) jobStarts.set(tool, now);
  if (JOB_END_EVENTS.has(name) && tool && jobStarts.has(tool)) {
    if (enriched.duration_bucket === undefined) enriched.duration_bucket = durationBucket(now - jobStarts.get(tool)!);
    jobStarts.delete(tool);
  }
  if (name === 'processing_failed' && enriched.error_category === undefined) enriched.error_category = enriched.error_type ?? 'unknown';
  if (name === 'download_completed' && enriched.batch_or_single === undefined) {
    const count = typeof enriched.file_count === 'number' ? enriched.file_count : 1;
    enriched.batch_or_single = enriched.zip === true || count > 1 ? 'batch' : 'single';
  }
  return enriched;
}

// GA4 event helper for tool interactions. Never pass file contents or file names.
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  const enriched = enrichEventParams(name, params);
  if (name === 'processing_failed') {
    const errorType = typeof enriched.error_type === 'string' ? enriched.error_type : 'unknown';
    const tool = typeof enriched.tool === 'string' ? enriched.tool : 'unknown';
    reportFailure({ tool, stage: 'unknown', code: errorType, meta: enriched });
  }
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === 'function') gtag('event', name, enriched);
}

export function sizeBucket(bytes: number): string {
  const kb = bytes / 1024;
  if (kb < 500) return 'under_500kb';
  if (kb < 2048) return '500kb_2mb';
  if (kb < 10240) return '2mb_10mb';
  return 'over_10mb';
}

/** File type for failure logging: MIME type, or the extension when the browser reports none. Never the file name. */
export function fileTypeOf(file: { type?: string; name?: string } | null | undefined): string {
  if (!file) return 'none';
  if (file.type) return file.type.toLowerCase();
  const dot = file.name?.lastIndexOf('.') ?? -1;
  const ext = dot >= 0 ? file.name!.slice(dot + 1).toLowerCase() : '';
  return /^[a-z0-9]{1,5}$/.test(ext) ? `ext:${ext}` : 'unknown';
}

/** Coarse error category for GA4 `processing_failed`. Never sends the raw message (it can contain file names). */
export function errorTypeOf(error: unknown): string {
  const name = error instanceof Error ? error.name : '';
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  if (name === 'PasswordException' || /password|encrypted/i.test(message)) return 'password_protected';
  if (name === 'RangeError' || /out of memory|memory|allocation/i.test(message)) return 'out_of_memory';
  if (/is empty|empty file/i.test(message)) return 'empty_file';
  if (/larger than|too large/i.test(message)) return 'file_too_large';
  if (/no pages/i.test(message)) return 'no_pages';
  if (/heic|heif/i.test(message)) return 'heic_decode_failed';
  if (/canvas|context|render/i.test(message)) return 'canvas_unavailable';
  if (name === 'InvalidPDFException' || /valid pdf|not a pdf|corrupt|damaged|parse/i.test(message)) return 'invalid_pdf';
  if (name === 'InvalidStateError' || name === 'EncodingError' || /decode|could not be (opened|read|previewed)|source image|unsupported/i.test(message)) {
    return 'image_decode_failed';
  }
  if (name === 'AbortError') return 'aborted';
  if (/timeout|timed out/i.test(message)) return 'timeout';
  return name ? `other_${name.toLowerCase().slice(0, 30)}` : 'unknown';
}

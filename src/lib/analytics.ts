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

// GA4 event helper for tool interactions. Never pass file contents or file names.
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  if (name === 'processing_failed') {
    const errorType = typeof params.error_type === 'string' ? params.error_type : 'unknown';
    const tool = typeof params.tool === 'string' ? params.tool : 'unknown';
    reportFailure({ tool, stage: 'unknown', code: errorType, meta: params });
  }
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

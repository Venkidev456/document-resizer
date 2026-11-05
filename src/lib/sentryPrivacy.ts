// Privacy filters shared by every Sentry.init. Error messages in this app can include the user's
// file name (e.g. "Scan 2024.pdf could not be read"), so any text that mentions a file is replaced.

const FILE_EXTENSION = /\.(pdf|jpe?g|jfif|png|webp|heic|heif|gif|bmp|tiff?|avif|zip|docx?|txt)\b/i;
const REDACTED = '[redacted: message mentioned a file]';

export function redactFileText(text: string | undefined): string | undefined {
  if (typeof text !== 'string') return text;
  return FILE_EXTENSION.test(text) ? REDACTED : text;
}

interface ScrubbableEvent {
  message?: string;
  user?: unknown;
  exception?: { values?: { value?: string }[] };
  breadcrumbs?: ScrubbableBreadcrumb[];
  request?: { cookies?: unknown; headers?: Record<string, string>; data?: unknown };
}

interface ScrubbableBreadcrumb {
  category?: string;
  message?: string;
  data?: Record<string, unknown>;
}

export function scrubBreadcrumb<T extends ScrubbableBreadcrumb>(breadcrumb: T): T | null {
  // Console output can echo anything (including file names); it is never needed to debug a tool.
  if (breadcrumb.category === 'console') return null;
  breadcrumb.message = redactFileText(breadcrumb.message);
  if (breadcrumb.data) {
    for (const [key, value] of Object.entries(breadcrumb.data)) {
      if (typeof value === 'string') breadcrumb.data[key] = redactFileText(value);
    }
  }
  return breadcrumb;
}

export function scrubEvent<T extends ScrubbableEvent>(event: T): T {
  event.message = redactFileText(event.message);
  event.exception?.values?.forEach((value) => {
    value.value = redactFileText(value.value);
  });
  delete event.user;
  if (event.request) {
    delete event.request.cookies;
    delete event.request.data;
    if (event.request.headers) {
      delete event.request.headers.cookie;
      delete event.request.headers.Cookie;
    }
  }
  if (event.breadcrumbs) {
    event.breadcrumbs = event.breadcrumbs
      .map((breadcrumb) => scrubBreadcrumb(breadcrumb))
      .filter((breadcrumb) => breadcrumb !== null) as T['breadcrumbs'];
  }
  return event;
}

/** Options merged into every Sentry.init call (client, server and edge). */
export const SENTRY_PRIVACY_OPTIONS = {
  sendDefaultPii: false,
  beforeSend: scrubEvent,
  beforeBreadcrumb: scrubBreadcrumb,
};

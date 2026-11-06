// Summaries of Content-Security-Policy violation reports. Browsers send either the legacy
// `report-uri` shape ({ "csp-report": {...} }) or the Reporting API shape ([{ type, body }]).
// Only the directive, the blocked origin and the page path are kept: query strings and full
// URLs can carry user data, and the summary is all that's needed before enforcing the policy.

export interface CspViolation {
  directive: string;
  blocked: string;
  page: string;
}

const MAX_FIELD = 120;

function text(value: unknown): string {
  return typeof value === 'string' ? value.slice(0, MAX_FIELD) : '';
}

/** Keeps keywords such as `inline` or `eval` as they are; reduces URLs to their origin. */
function originOf(value: unknown): string {
  const raw = text(value);
  if (!raw) return '';
  try {
    const url = new URL(raw);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.origin : url.protocol.replace(':', '');
  } catch {
    return raw;
  }
}

function pathOf(value: unknown): string {
  try {
    return new URL(text(value) || 'x:').pathname.slice(0, MAX_FIELD);
  } catch {
    return '';
  }
}

function fromBody(body: Record<string, unknown>): CspViolation | null {
  const directive = text(body['effective-directive'] ?? body.effectiveDirective ?? body['violated-directive'] ?? body.violatedDirective);
  if (!directive) return null;
  return {
    directive: directive.split(' ')[0],
    blocked: originOf(body['blocked-uri'] ?? body.blockedURL),
    page: pathOf(body['document-uri'] ?? body.documentURL),
  };
}

/** Parses a report request body into violation summaries; anything unrecognised yields []. */
export function parseCspReports(payload: unknown): CspViolation[] {
  if (Array.isArray(payload)) {
    return payload
      .filter((entry) => entry && typeof entry === 'object' && (entry as { type?: unknown }).type === 'csp-violation')
      .map((entry) => (entry as { body?: unknown }).body)
      .filter((body): body is Record<string, unknown> => Boolean(body) && typeof body === 'object')
      .map(fromBody)
      .filter((violation): violation is CspViolation => violation !== null)
      .slice(0, 20);
  }
  if (payload && typeof payload === 'object') {
    const report = (payload as { 'csp-report'?: unknown })['csp-report'];
    if (report && typeof report === 'object') {
      const violation = fromBody(report as Record<string, unknown>);
      return violation ? [violation] : [];
    }
  }
  return [];
}

import { NextRequest } from 'next/server';
import { parseCspReports } from '@/lib/cspReport';

// Receives report-only CSP violations so the policy can be switched to enforcing once the logs
// stay quiet. Each distinct violation is logged once per server instance to keep logs small.
const MAX_BODY_BYTES = 32 * 1024;
const MAX_REMEMBERED = 500;
const seen = new Set<string>();

export async function POST(request: NextRequest) {
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY_BYTES) return new Response(null, { status: 413 });

  let payload: unknown = null;
  try {
    const body = await request.text();
    if (body.length <= MAX_BODY_BYTES) payload = JSON.parse(body);
  } catch {
    payload = null;
  }

  for (const violation of parseCspReports(payload)) {
    const key = `${violation.directive} ${violation.blocked} ${violation.page}`;
    if (seen.has(key) || seen.size >= MAX_REMEMBERED) continue;
    seen.add(key);
    console.warn('[csp-report]', JSON.stringify(violation));
  }
  return new Response(null, { status: 204 });
}

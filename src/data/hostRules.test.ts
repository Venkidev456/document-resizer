import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config.js';
import { SITE_URL } from '@/lib/site';
import { CSP_REPORT_PATH, getHostRedirects, getSecurityHeaders } from './hostRules.js';
import { getLegacyRedirects } from './legacyRedirects.js';

describe('host rules', () => {
  it('sends the apex host to the canonical www origin with a single 301', () => {
    const rules = getHostRedirects();
    const rule = rules[rules.length - 1];
    expect(rule.source).toBe('/:path*');
    expect(rule.has).toEqual([{ type: 'host', value: 'kbsnap.in' }]);
    expect(rule.destination).toBe(`${SITE_URL}/:path*`);
    expect(rule.statusCode).toBe(301);
    expect(rule).not.toHaveProperty('permanent');
  });

  it('sends apex legacy URLs straight to their final www page', () => {
    const legacy = getLegacyRedirects();
    const rules = getHostRedirects(legacy);
    expect(rules).toHaveLength(legacy.length + 1);
    legacy.forEach((rule, index) => {
      expect(rules[index]).toEqual({
        source: rule.source,
        has: [{ type: 'host', value: 'kbsnap.in' }],
        destination: `${SITE_URL}${rule.destination}`,
        statusCode: 301,
      });
    });
  });

  it('runs every apex rule before the www path redirects', async () => {
    const legacy = getLegacyRedirects();
    const redirects = await nextConfig.redirects!();
    expect(redirects).toEqual([...getHostRedirects(legacy), ...legacy]);
  });

  it('sends HSTS and the report-only CSP on every route', async () => {
    const headers = await nextConfig.headers!();
    expect(headers).toEqual(getSecurityHeaders());
    const all = headers.find((entry) => entry.source === '/:path*')!;
    const keys = all.headers.map((header) => header.key);
    expect(keys).toContain('Strict-Transport-Security');
    expect(keys).toContain('Content-Security-Policy-Report-Only');
    expect(keys).not.toContain('Cache-Control');
  });

  it('sends CSP violation reports to the report endpoint', () => {
    const all = getSecurityHeaders().find((entry) => entry.source === '/:path*')!;
    const header = (key: string) => all.headers.find((entry) => entry.key === key)?.value ?? '';
    const csp = header('Content-Security-Policy-Report-Only');
    expect(csp).toContain(`report-uri ${CSP_REPORT_PATH}`);
    expect(csp).toContain('report-to csp-endpoint');
    expect(header('Reporting-Endpoints')).toBe(`csp-endpoint="${CSP_REPORT_PATH}"`);
  });
});

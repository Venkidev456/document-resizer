import { describe, expect, it } from 'vitest';
import { parseCspReports } from './cspReport';

describe('parseCspReports', () => {
  it('reads the legacy report-uri shape and drops query strings', () => {
    expect(
      parseCspReports({
        'csp-report': {
          'document-uri': 'https://www.kbsnap.in/tools/compress-pdf?size=100',
          'violated-directive': 'script-src-elem',
          'effective-directive': 'script-src-elem',
          'blocked-uri': 'https://evil.example/x.js?token=secret',
        },
      })
    ).toEqual([{ directive: 'script-src-elem', blocked: 'https://evil.example', page: '/tools/compress-pdf' }]);
  });

  it('reads Reporting API batches and ignores other report types', () => {
    expect(
      parseCspReports([
        { type: 'deprecation', body: { id: 'x' } },
        { type: 'csp-violation', body: { documentURL: 'https://www.kbsnap.in/', effectiveDirective: 'img-src', blockedURL: 'data:image/png;base64,AAA' } },
        { type: 'csp-violation', body: { documentURL: 'https://www.kbsnap.in/faq', effectiveDirective: 'script-src', blockedURL: 'inline' } },
      ])
    ).toEqual([
      { directive: 'img-src', blocked: 'data', page: '/' },
      { directive: 'script-src', blocked: 'inline', page: '/faq' },
    ]);
  });

  it('keeps only the first word of a full violated directive', () => {
    expect(parseCspReports({ 'csp-report': { 'violated-directive': "script-src 'self'", 'blocked-uri': 'eval' } })).toEqual([
      { directive: 'script-src', blocked: 'eval', page: '' },
    ]);
  });

  it('returns nothing for unrecognised or malformed payloads', () => {
    expect(parseCspReports(null)).toEqual([]);
    expect(parseCspReports('text')).toEqual([]);
    expect(parseCspReports({ 'csp-report': {} })).toEqual([]);
    expect(parseCspReports([{ type: 'csp-violation' }])).toEqual([]);
  });

  it('caps a batch at 20 violations', () => {
    const batch = Array.from({ length: 50 }, () => ({ type: 'csp-violation', body: { effectiveDirective: 'img-src', blockedURL: 'https://a.example/' } }));
    expect(parseCspReports(batch)).toHaveLength(20);
  });
});

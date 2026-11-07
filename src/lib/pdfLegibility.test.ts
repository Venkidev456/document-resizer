import { describe, expect, it } from 'vitest';
import { pdfLegibilityCheck } from './pdfLegibility';

const MB = 1024 * 1024;

describe('pdfLegibilityCheck', () => {
  it('stays quiet when each page has enough room', () => {
    expect(pdfLegibilityCheck({ targetKB: 200, pageCount: 4, fileBytes: 2 * MB }).level).toBe('ok');
    expect(pdfLegibilityCheck({ targetKB: 50, pageCount: 2, fileBytes: 2 * MB }).level).toBe('ok');
  });

  it('cautions between roughly 12KB and 25KB per page', () => {
    const check = pdfLegibilityCheck({ targetKB: 100, pageCount: 5, fileBytes: 3 * MB });
    expect(check.level).toBe('caution');
    expect(check.message).toContain('about 20KB per page');
    expect(check.message).toContain('Check the preview');
  });

  it('warns strongly below roughly 12KB per page and suggests splitting', () => {
    const check = pdfLegibilityCheck({ targetKB: 20, pageCount: 4, fileBytes: 3 * MB });
    expect(check.level).toBe('risky');
    expect(check.message).toContain('about 5KB per page');
    expect(check.message).toMatch(/split the PDF/);
  });

  it('says nothing when the file is already under the target', () => {
    expect(pdfLegibilityCheck({ targetKB: 50, pageCount: 20, fileBytes: 40 * 1024 }).level).toBe('ok');
  });

  it('handles single pages and odd input', () => {
    expect(pdfLegibilityCheck({ targetKB: 20, pageCount: 1, fileBytes: MB }).message).toContain('1 page is');
    expect(pdfLegibilityCheck({ targetKB: 0, pageCount: 3, fileBytes: MB }).level).toBe('ok');
    expect(pdfLegibilityCheck({ targetKB: 50, pageCount: 0, fileBytes: MB }).level).toBe('ok');
  });
});

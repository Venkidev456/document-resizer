import { describe, expect, it } from 'vitest';
import { EXAM_PAGE_CONTENT } from './examPageContent';
import { getExamById } from './exams';
import { getSpecVerification, isSpecVerified } from './specVerification';

describe('exam page model content', () => {
  const entries = Object.entries(EXAM_PAGE_CONTENT);

  it('is only written for exams verified against an official source', () => {
    for (const [id] of entries) {
      expect(getExamById(id), id).toBeDefined();
      expect(isSpecVerified(id), id).toBe(true);
    }
  });

  it('keeps titles, descriptions and H1s within limits and never calls the page "official"', () => {
    for (const [id, content] of entries) {
      expect(content.title.length, id).toBeLessThanOrEqual(65);
      expect(content.description.length, id).toBeLessThanOrEqual(160);
      expect(content.h1, id).not.toMatch(/official/i);
      expect(content.h1, id).toContain(getExamById(id)!.name);
      expect(content.quickAnswer.length, id).toBeGreaterThan(0);
    }
  });

  it('SSC Selection Post: live photo, signature 10–20KB JPEG matching the preset and source', () => {
    const content = EXAM_PAGE_CONTENT['ssc-selection-post'];
    const summary = getSpecVerification('ssc-selection-post').officialSummary!;
    const signature = getExamById('ssc-selection-post')!.documents.find((d) => d.type === 'signature')!.spec;

    expect(summary).toMatch(/captured live/);
    expect(content.quickAnswer.find((row) => row.document === 'Photo')!.size).toMatch(/live/i);

    const row = content.quickAnswer.find((r) => r.document === 'Signature')!;
    expect(row.size).toBe(`${signature.minKB}–${signature.maxKB}KB`);
    expect(summary).toContain('10–20KB');
    expect(row.format).toBe('JPEG');
    expect(row.dimensions).toContain(`${signature.w} × ${signature.h} px`);
    expect(summary).toMatch(/6\.0 cm wide × 2\.0 cm high/);
  });
});

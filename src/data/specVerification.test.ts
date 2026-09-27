import { describe, expect, it } from 'vitest';
import { getExamById } from './exams';
import { SPEC_VERIFICATION, getSpecVerification } from './specVerification';

describe('spec verification data', () => {
  const entries = Object.entries(SPEC_VERIFICATION);

  it('only references existing exams', () => {
    for (const [id] of entries) expect(getExamById(id), id).toBeDefined();
  });

  it('requires an official source, date and reviewer for verified presets', () => {
    for (const [id, v] of entries.filter(([, v]) => v.status === 'verified')) {
      expect(v.sourceUrl?.startsWith('https://'), id).toBe(true);
      expect(v.checkedOn, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(v.checkedBy, id).toBeTruthy();
    }
  });

  it('requires a user-facing note for conflicts', () => {
    for (const [id, v] of entries.filter(([, v]) => v.status === 'conflict')) {
      expect(v.publicNote?.length, id).toBeGreaterThan(40);
    }
  });

  it('uses only known statuses and valid dates', () => {
    for (const [id, v] of entries) {
      expect(['verified', 'conflict', 'unverified'], id).toContain(v.status);
      if (v.checkedOn) expect(Number.isNaN(Date.parse(v.checkedOn)), id).toBe(false);
    }
  });

  it('defaults unlisted exams to unverified', () => {
    expect(getSpecVerification('not-an-exam').status).toBe('unverified');
  });
});

describe('GATE preset', () => {
  it('keeps the signature within the 250×80 to 580×180 range at about 3.5:1', () => {
    const signature = getExamById('gate')!.documents.find((d) => d.type === 'signature')!.spec;
    expect(signature.w).toBeGreaterThanOrEqual(250);
    expect(signature.w).toBeLessThanOrEqual(580);
    expect(signature.h).toBeGreaterThanOrEqual(80);
    expect(signature.h).toBeLessThanOrEqual(180);
    const ratio = signature.w / signature.h;
    expect(ratio).toBeGreaterThanOrEqual(2.75);
    expect(ratio).toBeLessThanOrEqual(3.75);
  });
});

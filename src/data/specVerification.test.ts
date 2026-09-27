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
      expect(v.officialSummary?.length, id).toBeGreaterThan(40);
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

  it('keeps the photo within the official 200×260 to 530×690, 0.66–0.89 ratio, 5–600KB limits', () => {
    const photo = getExamById('gate')!.documents.find((d) => d.type === 'photo')!.spec;
    expect(photo.w).toBeGreaterThanOrEqual(200);
    expect(photo.w).toBeLessThanOrEqual(530);
    expect(photo.h).toBeGreaterThanOrEqual(260);
    expect(photo.h).toBeLessThanOrEqual(690);
    expect(photo.w / photo.h).toBeGreaterThanOrEqual(0.66);
    expect(photo.w / photo.h).toBeLessThanOrEqual(0.89);
    expect(photo.minKB).toBeGreaterThanOrEqual(5);
    expect(photo.maxKB).toBeLessThanOrEqual(600);
  });
});

describe('presets checked against official notices', () => {
  const spec = (id: string, type: string) => getExamById(id)!.documents.find((d) => d.type === type)!.spec;

  it('CTET: photo 10–100KB at 3.5×4.5 cm, signature 3–30KB at 3.5×1.5 cm', () => {
    expect(spec('ctet', 'photo')).toMatchObject({ w: 350, h: 450, minKB: 10, maxKB: 100 });
    expect(spec('ctet', 'signature')).toMatchObject({ w: 350, h: 150, minKB: 3, maxKB: 30 });
  });

  it('IBPS: photo 200×230 20–50KB, signature 140×60 10–20KB', () => {
    expect(spec('ibps', 'photo')).toMatchObject({ w: 200, h: 230, minKB: 20, maxKB: 50 });
    expect(spec('ibps', 'signature')).toMatchObject({ w: 140, h: 60, minKB: 10, maxKB: 20 });
  });
});

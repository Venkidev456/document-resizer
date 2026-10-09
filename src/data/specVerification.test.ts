import { describe, expect, it } from 'vitest';
import { getExamById } from './exams';
import { GUIDES } from './guides';
import { SPEC_VERIFICATION, getSpecVerification } from './specVerification';

// Government, university and exam-body domains that may be cited as official sources.
const OFFICIAL_HOST = /(\.gov\.in|\.nic\.in|\.ac\.in|^www\.ibps\.in|^sbi\.(co|bank)\.in|^(nbe|natboard)\.edu\.in)$/;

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
      expect(v.rejectionRisks?.length, id).toBeGreaterThanOrEqual(3);
      for (const risk of v.rejectionRisks ?? []) expect(risk.length, id).toBeGreaterThan(40);
    }
  });

  it('only records exams checked against an official source', () => {
    for (const [id, v] of entries) {
      expect(v.status, id).toBe('verified');
      expect(Object.keys(v).sort(), id).toEqual(['checkedBy', 'checkedOn', 'officialSummary', 'rejectionRisks', 'sourceUrl', 'status']);
    }
  });

  it('uses valid dates', () => {
    for (const [id, v] of entries) {
      expect(Number.isNaN(Date.parse(v.checkedOn!)), id).toBe(false);
    }
  });

  it('cites only official sources, never third-party sites', () => {
    const urls = [
      ...entries.map(([, v]) => v.sourceUrl!),
      ...GUIDES.flatMap((guide) => (guide.sources ?? []).map((source) => source.url)),
      ...GUIDES.flatMap((guide) => [...(guide.content ?? '').matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map((m) => m[1])),
    ];
    for (const url of urls) {
      const host = new URL(url).hostname;
      expect(OFFICIAL_HOST.test(host), url).toBe(true);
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

  it('SBI Clerk and PO: same four-document spec as IBPS', () => {
    for (const id of ['sbi-clerk', 'sbi-po']) {
      expect(spec(id, 'photo'), id).toMatchObject({ w: 200, h: 230, minKB: 20, maxKB: 50 });
      expect(spec(id, 'signature'), id).toMatchObject({ w: 140, h: 60, minKB: 10, maxKB: 20 });
    }
  });

  it('SSC: signature 10–20KB at about 6 × 2 cm (3:1)', () => {
    for (const id of ['ssc-cgl', 'ssc-chsl', 'ssc-mts', 'ssc-gd', 'ssc-steno', 'ssc-selection-post']) {
      const signature = spec(id, 'signature');
      expect(signature, id).toMatchObject({ minKB: 10, maxKB: 20 });
      expect(signature.w / signature.h, id).toBeCloseTo(3, 1);
    }
  });

  it('NTA exams: photo 10–200KB; signature inside the bulletin range', () => {
    for (const id of ['neet-ug', 'jee-main', 'ugc-net']) {
      expect(spec(id, 'photo'), id).toMatchObject({ minKB: 10, maxKB: 200 });
    }
    expect(spec('neet-ug', 'signature')).toMatchObject({ minKB: 10, maxKB: 100 });
    expect(spec('jee-main', 'signature')).toMatchObject({ minKB: 10, maxKB: 100 });
    expect(spec('ugc-net', 'signature')).toMatchObject({ minKB: 10, maxKB: 30 });
  });

  it('NEET PG: files under 80KB, signature box 3.5 × 1.5 cm', () => {
    expect(spec('neet-pg', 'photo').maxKB).toBeLessThanOrEqual(80);
    const signature = spec('neet-pg', 'signature');
    expect(signature.maxKB).toBeLessThanOrEqual(80);
    expect(signature.w / signature.h).toBeCloseTo(3.5 / 1.5, 2);
  });
});

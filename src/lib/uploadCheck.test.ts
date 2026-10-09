import { describe, expect, it } from 'vitest';
import { buildUploadChecks, overallLevel, type UploadFacts } from './uploadCheck';

const jpg = (overrides: Partial<UploadFacts> = {}): UploadFacts => ({
  fileName: 'photo.jpg',
  sizeBytes: 30 * 1024,
  kind: 'jpeg',
  width: 200,
  height: 230,
  storedSideways: false,
  ...overrides,
});

const byId = (facts: UploadFacts, rules = {}, document: 'photo' | 'signature' = 'photo', pixelsPreferred = false) =>
  Object.fromEntries(buildUploadChecks(facts, rules, { document, pixelsPreferred }).map((check) => [check.id, check]));

describe('buildUploadChecks', () => {
  it('passes a JPG inside the range at the exact pixel size', () => {
    const checks = buildUploadChecks(jpg(), { minKB: 20, maxKB: 50, width: 200, height: 230 }, { document: 'photo' });
    expect(checks.map((check) => check.level)).toEqual(['pass', 'pass', 'pass', 'pass']);
    expect(overallLevel(checks)).toBe('pass');
  });

  it('fails a PNG renamed to .jpg and links the converter', () => {
    const format = byId(jpg({ kind: 'png' })).format;
    expect(format.level).toBe('fail');
    expect(format.label).toMatch(/really PNG/);
    expect(format.fix?.href).toBe('/tools/png-to-jpg');
  });

  it('fails HEIC and unknown files', () => {
    expect(byId(jpg({ kind: 'heic', fileName: 'IMG_1.HEIC' })).format.fix?.href).toBe('/tools/heic-to-jpg');
    expect(byId(jpg({ kind: null })).format.level).toBe('fail');
  });

  it('warns about a real JPG with the wrong extension', () => {
    expect(byId(jpg({ fileName: 'photo.png' })).format.level).toBe('warn');
  });

  it('fails files outside the range and warns in the 1,000 vs 1,024 band', () => {
    const rules = { minKB: 10, maxKB: 20 };
    expect(byId(jpg({ sizeBytes: 21 * 1024 }), rules).size.level).toBe('fail');
    expect(byId(jpg({ sizeBytes: 9_000 }), rules).size.level).toBe('fail');
    expect(byId(jpg({ sizeBytes: 20_300 }), rules).size.level).toBe('warn');
    expect(byId(jpg({ sizeBytes: 10_100 }), rules).size.level).toBe('warn');
    expect(byId(jpg({ sizeBytes: 15 * 1024 }), rules).size.level).toBe('pass');
  });

  it('leaves out size and pixel rows when the rule does not define them', () => {
    const checks = byId(jpg(), {});
    expect(checks.size).toBeUndefined();
    expect(checks.dimensions).toBeUndefined();
  });

  it('warns for the same shape at another size and fails a different shape', () => {
    const rules = { width: 200, height: 230 };
    expect(byId(jpg({ width: 400, height: 460 }), rules).dimensions.level).toBe('warn');
    expect(byId(jpg({ width: 400, height: 400 }), rules).dimensions.level).toBe('fail');
  });

  it('never fails pixels that the source only calls preferred', () => {
    expect(byId(jpg({ width: 400, height: 400 }), { width: 200, height: 230 }, 'photo', true).dimensions.level).toBe('warn');
  });

  it('warns about photos stored sideways', () => {
    expect(byId(jpg({ storedSideways: true })).rotation.level).toBe('warn');
  });

  it('checks signature fill only for signatures', () => {
    const small = jpg({ inkFill: { width: 0.3, height: 0.5 } });
    expect(byId(small, {}, 'photo')['signature-fill']).toBeUndefined();
    expect(byId(small, {}, 'signature')['signature-fill'].level).toBe('warn');
    expect(byId(jpg({ inkFill: { width: 0.9, height: 0.7 } }), {}, 'signature')['signature-fill'].level).toBe('pass');
    expect(byId(jpg({ inkFill: null }), {}, 'signature')['signature-fill'].level).toBe('warn');
  });
});

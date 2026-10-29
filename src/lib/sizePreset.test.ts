import { describe, expect, it } from 'vitest';
import { COMPRESS_PDF_PRESETS, SIGNATURE_KB_PRESETS, parsePresetKB, parseSizePreset } from './sizePreset';

const query = (search: string) => new URLSearchParams(search);

describe('size presets from the URL', () => {
  it('accepts only whitelisted whole numbers', () => {
    expect(parsePresetKB('100', [50, 100])).toBe(100);
    expect(parsePresetKB('150', [50, 100])).toBeNull();
    expect(parsePresetKB('100.0', [100])).toBeNull();
    expect(parsePresetKB('-100', [100])).toBeNull();
    expect(parsePresetKB('1e2', [100])).toBeNull();
    expect(parsePresetKB('<script>', [100])).toBeNull();
    expect(parsePresetKB(null, [100])).toBeNull();
    expect(parsePresetKB('100', undefined)).toBeNull();
  });

  it('reads size, or max as an alias', () => {
    expect(parseSizePreset(query('?size=300'), COMPRESS_PDF_PRESETS)).toEqual({ size: 300, min: null });
    expect(parseSizePreset(query('?max=300'), COMPRESS_PDF_PRESETS)).toEqual({ size: 300, min: null });
    expect(parseSizePreset(query('?size=999'), COMPRESS_PDF_PRESETS)).toEqual({ size: null, min: null });
    expect(parseSizePreset(query(''), COMPRESS_PDF_PRESETS)).toEqual({ size: null, min: null });
  });

  it('reads the signature range and ignores a min the tool does not allow', () => {
    expect(parseSizePreset(query('?min=10&max=20'), SIGNATURE_KB_PRESETS)).toEqual({ size: 20, min: 10 });
    expect(parseSizePreset(query('?min=5&max=20'), SIGNATURE_KB_PRESETS)).toEqual({ size: 20, min: null });
    expect(parseSizePreset(query('?min=10'), COMPRESS_PDF_PRESETS)).toEqual({ size: null, min: null });
  });
});

import { describe, expect, it } from 'vitest';
import { getCheckPresets } from './uploadCheckPresets';
import { isSpecVerified } from './specVerification';
import { LIVE_PHOTO_CAPTURE } from './livePhotoCapture';

describe('upload checker presets', () => {
  const presets = getCheckPresets();

  it('only offers exams verified against an official notice, with the source attached', () => {
    expect(presets.length).toBeGreaterThan(0);
    for (const preset of presets) {
      expect(isSpecVerified(preset.examId), preset.id).toBe(true);
      expect(preset.sourceUrl.startsWith('https://'), preset.id).toBe(true);
      expect(preset.officialSummary.length, preset.id).toBeGreaterThan(40);
    }
  });

  it('skips photo presets for exams that capture the photo live', () => {
    for (const examId of Object.keys(LIVE_PHOTO_CAPTURE)) {
      expect(presets.some((preset) => preset.id === `${examId}-photo`), examId).toBe(false);
    }
    expect(presets.some((preset) => preset.id === 'ssc-cgl-signature')).toBe(true);
  });

  it('checks pixels only where the notice states a pixel size, and never as a hard rule', () => {
    for (const preset of presets) {
      if (preset.rules.width) {
        expect(['ibps', 'sbi-clerk', 'sbi-po'], preset.id).toContain(preset.examId);
        expect(preset.pixelsPreferred, preset.id).toBe(true);
      }
    }
    expect(presets.find((preset) => preset.id === 'ibps-photo')!.rules).toMatchObject({ width: 200, height: 230 });
    expect(presets.find((preset) => preset.id === 'neet-ug-photo')!.rules.width).toBeUndefined();
  });

  it('does not invent a minimum the bulletin does not set', () => {
    expect(presets.find((preset) => preset.id === 'neet-pg-photo')!.rules.minKB).toBeUndefined();
  });
});

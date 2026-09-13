import { describe, expect, it } from 'vitest';
import { createProcessImageOptions } from '../processing/processOptions';

describe('createProcessImageOptions', () => {
  it('maps each document specification to its own processing target', () => {
    const sourceSize = { width: 1200, height: 800 };
    const adjustments = { brightness: 10, contrast: -5 };
    const photo = createProcessImageOptions(
      { w: 200, h: 230, minKB: 20, maxKB: 50 },
      sourceSize,
      adjustments
    );
    const signature = createProcessImageOptions(
      { w: 140, h: 60, minKB: 10, maxKB: 20 },
      sourceSize,
      adjustments
    );

    expect(photo).toMatchObject({
      targetWidth: 200,
      targetHeight: 230,
      minKB: 20,
      maxKB: 50,
    });
    expect(signature).toMatchObject({
      targetWidth: 140,
      targetHeight: 60,
      minKB: 10,
      maxKB: 20,
    });
  });
});
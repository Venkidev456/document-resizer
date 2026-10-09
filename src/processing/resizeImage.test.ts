import { describe, expect, it } from 'vitest';
import { crc32, fromPixels, planResize, setJpegDpi, setPngDpi, toPixels, type ResizeSettings } from './resizeImage';

const base: ResizeSettings = { unit: 'px', width: 100, height: 100, dpi: 300, keepAspect: false, fit: 'crop' };

describe('unit conversion', () => {
  it('converts print sizes at the chosen DPI', () => {
    expect(toPixels(3.5, 'cm', 300)).toBe(413);
    expect(toPixels(4.5, 'cm', 300)).toBe(531);
    expect(toPixels(2, 'in', 300)).toBe(600);
    expect(toPixels(51, 'mm', 300)).toBe(602);
    expect(toPixels(640, 'px', 300)).toBe(640);
  });

  it('converts pixels back to print sizes', () => {
    expect(fromPixels(413, 'cm', 300)).toBe(3.5);
    expect(fromPixels(600, 'in', 300)).toBe(2);
    expect(fromPixels(600, 'in', 150)).toBe(4);
  });
});

describe('planResize', () => {
  it('scales by percent', () => {
    expect(planResize(4000, 3000, { ...base, unit: 'percent', width: 50 })).toMatchObject({ width: 2000, height: 1500 });
  });

  it('keeps each image’s proportions when locked', () => {
    expect(planResize(4000, 3000, { ...base, width: 800, keepAspect: true })).toMatchObject({ width: 800, height: 600 });
    expect(planResize(3000, 4000, { ...base, width: 800, keepAspect: true })).toMatchObject({ width: 800, height: 1067 });
  });

  it('crops the centre instead of stretching a different shape', () => {
    const plan = planResize(4000, 3000, { ...base, width: 1000, height: 1000 });
    expect(plan.width).toBe(1000);
    expect(plan.source).toEqual({ x: 500, y: 0, width: 3000, height: 3000 });
  });

  it('pads a different shape when asked', () => {
    const plan = planResize(4000, 2000, { ...base, width: 1000, height: 1000, fit: 'pad' });
    expect(plan.dest).toEqual({ x: 0, y: 250, width: 1000, height: 500 });
  });

  it('stretches only when asked', () => {
    const plan = planResize(4000, 2000, { ...base, width: 1000, height: 1000, fit: 'stretch' });
    expect(plan.source).toEqual({ x: 0, y: 0, width: 4000, height: 2000 });
    expect(plan.dest).toEqual({ x: 0, y: 0, width: 1000, height: 1000 });
  });

  it('caps absurd sizes', () => {
    expect(planResize(100, 100, { ...base, width: 100000, height: 100000 }).width).toBe(8000);
  });
});

describe('DPI metadata', () => {
  it('writes JFIF density', () => {
    const jfif = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
    const out = setJpegDpi(jfif, 300);
    expect(out[13]).toBe(1);
    expect((out[14] << 8) | out[15]).toBe(300);
    expect((out[16] << 8) | out[17]).toBe(300);
  });

  it('computes the standard CRC32', () => {
    expect(crc32(new TextEncoder().encode('IEND'))).toBe(0xae426082);
  });

  it('inserts a pHYs chunk after IHDR', () => {
    const ihdr = new Uint8Array(25);
    new DataView(ihdr.buffer).setUint32(0, 13);
    ihdr.set(new TextEncoder().encode('IHDR'), 4);
    const iend = new Uint8Array([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...ihdr, ...iend]);
    const out = setPngDpi(png, 300);
    expect(out.length).toBe(png.length + 21);
    const type = new TextDecoder().decode(out.slice(8 + 25 + 4, 8 + 25 + 8));
    expect(type).toBe('pHYs');
    expect(new DataView(out.buffer).getUint32(8 + 25 + 8)).toBe(11811);
  });
});

import { describe, expect, it } from 'vitest';
import { heavyJobWarning, reportedDeviceMemory } from './deviceLimits';

const MB = 1024 * 1024;

describe('heavyJobWarning', () => {
  it('stays quiet for everyday files', () => {
    expect(heavyJobWarning({ totalBytes: 5 * MB, pages: 10, rendersPages: true })).toBe('');
    expect(heavyJobWarning({ totalBytes: 20 * MB, pages: 40, rendersPages: true }, 2)).toBe('');
  });

  it('warns about large files, scaled to device memory', () => {
    expect(heavyJobWarning({ totalBytes: 40 * MB, pages: 5, rendersPages: false }, 2)).toMatch(/^40 MB is a big job/);
    expect(heavyJobWarning({ totalBytes: 40 * MB, pages: 5, rendersPages: false }, 8)).toBe('');
  });

  it('warns about many rendered pages, but not copied ones', () => {
    expect(heavyJobWarning({ totalBytes: 2 * MB, pages: 80, rendersPages: true }, 2)).toMatch(/^80 pages is a big job/);
    expect(heavyJobWarning({ totalBytes: 2 * MB, pages: 80, rendersPages: false }, 2)).toBe('');
  });

  it('names images instead of pages for image batches', () => {
    const warning = heavyJobWarning({ totalBytes: 80 * MB, pages: 12, rendersPages: true, unit: 'images' }, 4);
    expect(warning).toContain('fewer images at a time');
    expect(warning).not.toContain('pages');
  });

  it('assumes a mid-range phone when memory is unknown', () => {
    expect(heavyJobWarning({ totalBytes: 2 * MB, pages: 101, rendersPages: true })).not.toBe('');
    expect(heavyJobWarning({ totalBytes: 2 * MB, pages: 99, rendersPages: true })).toBe('');
  });
});

describe('reportedDeviceMemory', () => {
  it('reads navigator.deviceMemory when present', () => {
    expect(reportedDeviceMemory({ deviceMemory: 2 })).toBe(2);
    expect(reportedDeviceMemory({})).toBeUndefined();
    expect(reportedDeviceMemory(undefined)).toBeUndefined();
  });
});

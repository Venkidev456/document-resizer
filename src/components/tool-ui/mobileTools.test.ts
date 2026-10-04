import { describe, expect, it } from 'vitest';
import { canShareFiles, progressPercent, shouldShowActionBar } from './mobileTools';
import { moveInArray } from './FileQueue';

describe('progressPercent', () => {
  it('returns a rounded, clamped percentage', () => {
    expect(progressPercent(1, 3)).toBe(33);
    expect(progressPercent(3, 3)).toBe(100);
    expect(progressPercent(5, 3)).toBe(100);
    expect(progressPercent(-1, 3)).toBe(0);
  });

  it('returns null when progress is unknown, so the bar falls back to a pulse', () => {
    expect(progressPercent(undefined, undefined)).toBeNull();
    expect(progressPercent(1, 0)).toBeNull();
    expect(progressPercent(Number.NaN, 4)).toBeNull();
  });
});

describe('shouldShowActionBar', () => {
  it('shows only while active and the real button is off-screen', () => {
    expect(shouldShowActionBar(true, false)).toBe(true);
    expect(shouldShowActionBar(true, true)).toBe(false);
    expect(shouldShowActionBar(false, false)).toBe(false);
  });
});

describe('canShareFiles', () => {
  const file = new File(['%PDF-'], 'a.pdf', { type: 'application/pdf' });
  const share = async () => {};

  it('is false without the Web Share API or without file support', () => {
    expect(canShareFiles(undefined, [file])).toBe(false);
    expect(canShareFiles({}, [file])).toBe(false);
    expect(canShareFiles({ share }, [file])).toBe(false);
    expect(canShareFiles({ share, canShare: () => false }, [file])).toBe(false);
  });

  it('is false for an empty list or when canShare throws', () => {
    expect(canShareFiles({ share, canShare: () => true }, [])).toBe(false);
    expect(
      canShareFiles({ share, canShare: () => { throw new TypeError('bad'); } }, [file])
    ).toBe(false);
  });

  it('is true when the browser accepts these files', () => {
    expect(canShareFiles({ share, canShare: ({ files }) => files?.length === 1 }, [file])).toBe(true);
  });
});

describe('moveInArray (used by move to top/bottom)', () => {
  it('moves an item to the top or bottom', () => {
    expect(moveInArray(['a', 'b', 'c', 'd'], 2, 0)).toEqual(['c', 'a', 'b', 'd']);
    expect(moveInArray(['a', 'b', 'c', 'd'], 1, 3)).toEqual(['a', 'c', 'd', 'b']);
  });

  it('returns the same list for out-of-range or no-op moves', () => {
    const list = ['a', 'b'];
    expect(moveInArray(list, 0, 0)).toBe(list);
    expect(moveInArray(list, 1, 2)).toBe(list);
  });
});

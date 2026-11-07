import { describe, expect, it } from 'vitest';
import { canShareFiles, dropIndexForPoint, dropIndexForY, isBottomAnchorAd, progressPercent, shouldShowActionBar } from './mobileTools';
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

  it('stays hidden while a bottom anchor ad is on screen', () => {
    expect(shouldShowActionBar(true, false, true)).toBe(false);
  });
});

describe('isBottomAnchorAd', () => {
  const anchor = { position: 'fixed', display: 'block', visibility: 'visible', top: 740, bottom: 800, height: 60 };

  it('detects a visible fixed ad pinned to the bottom of the viewport', () => {
    expect(isBottomAnchorAd(anchor, 800)).toBe(true);
  });

  it('ignores top anchors, in-page ads and hidden, collapsed or dismissed anchors', () => {
    expect(isBottomAnchorAd({ ...anchor, top: 0, bottom: 60 }, 800)).toBe(false);
    expect(isBottomAnchorAd({ ...anchor, position: 'static' }, 800)).toBe(false);
    expect(isBottomAnchorAd({ ...anchor, display: 'none' }, 800)).toBe(false);
    expect(isBottomAnchorAd({ ...anchor, visibility: 'hidden' }, 800)).toBe(false);
    expect(isBottomAnchorAd({ ...anchor, top: 800, bottom: 860 }, 800)).toBe(false);
    expect(isBottomAnchorAd({ ...anchor, height: 0 }, 800)).toBe(false);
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

describe('dropIndexForY', () => {
  // Four 100px rows: midpoints at 50, 150, 250, 350.
  const mids = [50, 150, 250, 350];

  it('stays put while the pointer is still over its own row', () => {
    expect(dropIndexForY(mids, 1, 120)).toBe(1);
    expect(dropIndexForY(mids, 1, 180)).toBe(1);
  });

  it('moves down once past the next row\'s middle', () => {
    expect(dropIndexForY(mids, 0, 160)).toBe(1);
    expect(dropIndexForY(mids, 0, 360)).toBe(3);
  });

  it('moves up once above the previous row\'s middle', () => {
    expect(dropIndexForY(mids, 3, 240)).toBe(2);
    expect(dropIndexForY(mids, 3, 10)).toBe(0);
  });

  it('clamps to the list and handles an empty list', () => {
    expect(dropIndexForY(mids, 0, 9999)).toBe(3);
    expect(dropIndexForY([], 0, 10)).toBe(0);
  });
});

describe('dropIndexForPoint', () => {
  // A 2-column grid of 100×140 cards with 10px gaps.
  const boxes = [0, 1, 2, 3, 4].map((i) => ({ left: (i % 2) * 110, top: Math.floor(i / 2) * 150, width: 100, height: 140 }));

  it('returns the card under the pointer', () => {
    expect(dropIndexForPoint(boxes, 50, 70)).toBe(0);
    expect(dropIndexForPoint(boxes, 160, 70)).toBe(1);
    expect(dropIndexForPoint(boxes, 160, 220)).toBe(3);
    expect(dropIndexForPoint(boxes, 20, 310)).toBe(4);
  });

  it('falls back to the nearest card in gaps and outside the grid', () => {
    expect(dropIndexForPoint(boxes, 104, 70)).toBe(0);
    expect(dropIndexForPoint(boxes, 500, 220)).toBe(3);
    expect(dropIndexForPoint(boxes, 160, 900)).toBe(4);
    expect(dropIndexForPoint(boxes, -50, -50)).toBe(0);
  });

  it('handles an empty grid', () => {
    expect(dropIndexForPoint([], 10, 10)).toBe(0);
  });
});

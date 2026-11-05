// Pure helpers behind the shared mobile tool UI (progress bar, sticky action bar, share button).

/** Whole-number percentage for a determinate progress bar, clamped to 0–100; null when the total is unknown. */
export function progressPercent(done: number | undefined, total: number | undefined): number | null {
  if (done === undefined || total === undefined || !Number.isFinite(done) || !Number.isFinite(total) || total <= 0) {
    return null;
  }
  return Math.round(Math.min(Math.max(done / total, 0), 1) * 100);
}

/**
 * The sticky bar is a shortcut: only shown while there's something to act on and the real button is off-screen.
 * It also stays hidden while a Google bottom anchor ad is on screen, so the tool's main button never sits
 * against an ad (AdSense policy: no placements that invite accidental clicks).
 */
export function shouldShowActionBar(active: boolean, targetInView: boolean, bottomAdShown = false): boolean {
  return active && !targetInView && !bottomAdShown;
}

type AdBox = { position: string; display: string; visibility: string; top: number; bottom: number; height: number };

/** True when an ad box is a visible, fixed ad pinned to the bottom edge of the viewport (an anchor ad). */
export function isBottomAnchorAd(box: AdBox, viewportHeight: number): boolean {
  if (box.position !== 'fixed' || box.display === 'none' || box.visibility === 'hidden' || box.height <= 0) return false;
  return box.bottom >= viewportHeight - 2 && box.top > viewportHeight / 2 && box.top < viewportHeight;
}

type ShareCapableNavigator = {
  share?: (data: { files?: File[]; title?: string }) => Promise<void>;
  canShare?: (data: { files?: File[] }) => boolean;
};

/** True only when the browser can share these exact files (Web Share API level 2, mostly mobile browsers). */
export function canShareFiles(nav: ShareCapableNavigator | undefined, files: File[]): boolean {
  if (!nav || typeof nav.share !== 'function' || typeof nav.canShare !== 'function' || files.length === 0) return false;
  try {
    return nav.canShare({ files });
  } catch {
    return false;
  }
}

/**
 * Index a dragged row should move to, given every row's vertical midpoint (including its own) and
 * the pointer's y. Counts midpoints above the pointer; when moving down, the dragged row's own
 * midpoint is one of them and doesn't count.
 */
export function dropIndexForY(rowMidpoints: number[], from: number, y: number): number {
  if (rowMidpoints.length === 0) return 0;
  const above = rowMidpoints.filter((mid) => mid < y).length;
  const target = above > from ? above - 1 : above;
  return Math.min(Math.max(target, 0), rowMidpoints.length - 1);
}

type Box = { left: number; top: number; width: number; height: number };

/**
 * Index of the grid card a dragged card should move to: the card under the pointer, or the card
 * whose centre is nearest when the pointer is in a gap or outside the grid.
 */
export function dropIndexForPoint(boxes: Box[], x: number, y: number): number {
  let best = 0;
  let bestDistance = Infinity;
  boxes.forEach((box, index) => {
    if (x >= box.left && x <= box.left + box.width && y >= box.top && y <= box.top + box.height) {
      bestDistance = -1;
      best = index;
      return;
    }
    if (bestDistance < 0) return;
    const distance = Math.hypot(box.left + box.width / 2 - x, box.top + box.height / 2 - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  });
  return best;
}

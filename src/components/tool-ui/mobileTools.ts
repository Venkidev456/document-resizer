// Pure helpers behind the shared mobile tool UI (progress bar, sticky action bar, share button).

/** Whole-number percentage for a determinate progress bar, clamped to 0–100; null when the total is unknown. */
export function progressPercent(done: number | undefined, total: number | undefined): number | null {
  if (done === undefined || total === undefined || !Number.isFinite(done) || !Number.isFinite(total) || total <= 0) {
    return null;
  }
  return Math.round(Math.min(Math.max(done / total, 0), 1) * 100);
}

/** The sticky bar is a shortcut: only shown while there's something to act on and the real button is off-screen. */
export function shouldShowActionBar(active: boolean, targetInView: boolean): boolean {
  return active && !targetInView;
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

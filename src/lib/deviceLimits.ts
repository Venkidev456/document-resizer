// Rough per-device budgets for in-browser processing. Phones with little RAM kill the tab rather
// than throwing a catchable error, so large jobs get a warning before they start.

/** Assumed RAM when the browser doesn't report it (Safari, Firefox): a mid-range phone. */
const DEFAULT_MEMORY_GB = 4;
/** Input megabytes per GB of device RAM before a job counts as heavy. */
const MB_PER_GB = 15;
/** Pages rendered to images per GB of device RAM before a job counts as heavy. */
const RENDERED_PAGES_PER_GB = 25;

export interface HeavyJob {
  totalBytes: number;
  pages: number;
  /** True when every page is drawn to a canvas (compress, PDF to JPG), which costs far more memory than copying. */
  rendersPages: boolean;
  /** What `pages` counts, for the warning text. Defaults to pages. */
  unit?: 'pages' | 'images';
}

/** `navigator.deviceMemory` (Chromium only), or undefined. */
export function reportedDeviceMemory(nav: unknown = typeof navigator === 'undefined' ? undefined : navigator): number | undefined {
  const value = (nav as { deviceMemory?: unknown } | undefined)?.deviceMemory;
  return typeof value === 'number' && value > 0 ? value : undefined;
}

/** A warning to show before processing, or '' when the job should be comfortable on this device. */
export function heavyJobWarning(job: HeavyJob, deviceMemoryGB?: number): string {
  const memory = deviceMemoryGB ?? DEFAULT_MEMORY_GB;
  const mb = job.totalBytes / (1024 * 1024);
  const tooBig = mb > memory * MB_PER_GB;
  const tooManyPages = job.rendersPages && job.pages > memory * RENDERED_PAGES_PER_GB;
  if (!tooBig && !tooManyPages) return '';
  const size = mb >= 10 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`;
  const unit = job.unit ?? 'pages';
  const what = tooManyPages ? `${job.pages} ${unit}` : size;
  return `${what} is a big job for this device. It may be slow or run out of memory. Close other apps and tabs, or process fewer ${unit} at a time.`;
}

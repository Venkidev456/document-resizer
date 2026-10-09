import type { ImageKind } from './fileValidation';
import { isSignatureTooSmall, type InkFill } from '@/processing/signatureFill';

export type CheckLevel = 'pass' | 'warn' | 'fail';

export interface UploadCheck {
  id: 'format' | 'size' | 'dimensions' | 'rotation' | 'signature-fill';
  level: CheckLevel;
  label: string;
  fix?: { href: string; label: string };
}

export interface UploadRules {
  minKB?: number;
  maxKB?: number;
  width?: number;
  height?: number;
}

export interface UploadFacts {
  fileName: string;
  sizeBytes: number;
  /** Read from the file's first bytes, not its name. */
  kind: ImageKind | null;
  /** Pixel size as stored in the file, before any rotation tag is applied. */
  width?: number;
  height?: number;
  /** True when the file is stored sideways and relies on a rotation tag to look upright. */
  storedSideways?: boolean;
  inkFill?: InkFill | null;
}

export interface CheckOptions {
  document: 'photo' | 'signature';
  /** The source calls the pixel size "preferred", so a mismatch is a warning, never a failure. */
  pixelsPreferred?: boolean;
}

const KIND_LABEL: Record<ImageKind, string> = { jpeg: 'JPG', png: 'PNG', webp: 'WebP', heic: 'HEIC' };

const CONVERT_FIX: Record<Exclude<ImageKind, 'jpeg'>, { href: string; label: string }> = {
  png: { href: '/tools/png-to-jpg', label: 'Convert PNG to JPG' },
  webp: { href: '/tools/webp-to-jpg', label: 'Convert WebP to JPG' },
  heic: { href: '/tools/heic-to-jpg', label: 'Convert HEIC to JPG' },
};

const RESIZE_FIX = { href: '/tools/resize-image-to-kb', label: 'Resize to the right size' };

function extensionOf(fileName: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(fileName);
  return match ? match[1].toLowerCase() : '';
}

function formatKB(bytes: number): string {
  const kb = bytes / 1024;
  return kb >= 10 ? `${Math.round(kb)}KB` : `${kb.toFixed(1)}KB`;
}

function checkFormat(facts: UploadFacts): UploadCheck {
  const ext = extensionOf(facts.fileName);
  const namedJpg = ext === 'jpg' || ext === 'jpeg';
  if (facts.kind === 'jpeg') {
    return namedJpg
      ? { id: 'format', level: 'pass', label: 'JPG, confirmed from the file contents' }
      : { id: 'format', level: 'warn', label: `A real JPG, but named .${ext || '(none)'}. Rename it to end in .jpg before uploading.` };
  }
  if (!facts.kind) {
    return { id: 'format', level: 'fail', label: 'Not a JPG, PNG, WebP or HEIC image.', fix: RESIZE_FIX };
  }
  const kind = KIND_LABEL[facts.kind];
  return {
    id: 'format',
    level: 'fail',
    label: namedJpg
      ? `Named .${ext} but the file is really ${kind}. Portals that read the contents reject it.`
      : `${kind} file. Most exam and job portals accept only JPG/JPEG.`,
    fix: CONVERT_FIX[facts.kind],
  };
}

// Portals differ on whether 1KB is 1,000 or 1,024 bytes; a file that only passes one reading gets a warning.
function checkSize(facts: UploadFacts, rules: UploadRules): UploadCheck | null {
  const hasMin = typeof rules.minKB === 'number' && rules.minKB > 0;
  const hasMax = typeof rules.maxKB === 'number' && rules.maxKB > 0;
  if (!hasMin && !hasMax) return null;
  const bytes = facts.sizeBytes;
  const size = formatKB(bytes);
  const range = hasMin && hasMax ? `${rules.minKB}–${rules.maxKB}KB` : hasMax ? `max ${rules.maxKB}KB` : `min ${rules.minKB}KB`;

  if (hasMax && bytes > rules.maxKB! * 1024) {
    return { id: 'size', level: 'fail', label: `${size} is over the ${rules.maxKB}KB maximum (${range}).`, fix: RESIZE_FIX };
  }
  if (hasMin && bytes < rules.minKB! * 1000) {
    return { id: 'size', level: 'fail', label: `${size} is under the ${rules.minKB}KB minimum (${range}). A file that is too small is rejected too.`, fix: RESIZE_FIX };
  }
  if (hasMax && bytes > rules.maxKB! * 1000) {
    return { id: 'size', level: 'warn', label: `${size} is just under ${rules.maxKB}KB only if a kilobyte is 1,024 bytes. Aim a little lower to be safe.`, fix: RESIZE_FIX };
  }
  if (hasMin && bytes < rules.minKB! * 1024) {
    return { id: 'size', level: 'warn', label: `${size} is just over ${rules.minKB}KB only if a kilobyte is 1,000 bytes. Aim a little higher to be safe.`, fix: RESIZE_FIX };
  }
  return { id: 'size', level: 'pass', label: `${size} (${range})` };
}

function checkDimensions(facts: UploadFacts, rules: UploadRules, options: CheckOptions): UploadCheck | null {
  if (!rules.width || !rules.height || !facts.width || !facts.height) return null;
  const actual = `${facts.width} × ${facts.height}px`;
  const wanted = `${rules.width} × ${rules.height}px`;
  if (facts.width === rules.width && facts.height === rules.height) {
    return { id: 'dimensions', level: 'pass', label: actual };
  }
  const sameShape = Math.abs(facts.width / facts.height - rules.width / rules.height) / (rules.width / rules.height) < 0.01;
  const level: CheckLevel = sameShape || options.pixelsPreferred ? 'warn' : 'fail';
  const detail = sameShape
    ? 'Same shape, different size.'
    : `Different shape: it would need cropping, not stretching, to fit ${wanted}.`;
  return { id: 'dimensions', level, label: `${actual}, not ${wanted}. ${detail}`, fix: RESIZE_FIX };
}

function checkRotation(facts: UploadFacts): UploadCheck | null {
  if (facts.storedSideways === undefined) return null;
  return facts.storedSideways
    ? {
        id: 'rotation',
        level: 'warn',
        label: 'Stored sideways with a rotation tag. Some portals ignore the tag and show the photo on its side.',
        fix: { href: '/tools/resize-image-to-kb', label: 'Save an upright copy' },
      }
    : { id: 'rotation', level: 'pass', label: 'Stored upright' };
}

function checkSignatureFill(facts: UploadFacts): UploadCheck | null {
  if (facts.inkFill === undefined) return null;
  const fix = { href: '/tools/signature-resize', label: 'Crop the signature closer' };
  if (facts.inkFill === null) {
    return { id: 'signature-fill', level: 'warn', label: 'No dark ink found. The signature may be too faint to read.', fix };
  }
  const percent = Math.round(facts.inkFill.width * 100);
  return isSignatureTooSmall(facts.inkFill)
    ? { id: 'signature-fill', level: 'warn', label: `The signature spans only about ${percent}% of the image width. Crop closer so it fills most of the box.`, fix }
    : { id: 'signature-fill', level: 'pass', label: `The signature spans about ${percent}% of the image width` };
}

export function buildUploadChecks(facts: UploadFacts, rules: UploadRules, options: CheckOptions): UploadCheck[] {
  return [
    checkFormat(facts),
    checkSize(facts, rules),
    checkDimensions(facts, rules, options),
    checkRotation(facts),
    options.document === 'signature' ? checkSignatureFill(facts) : null,
  ].filter((check): check is UploadCheck => check !== null);
}

export function overallLevel(checks: UploadCheck[]): CheckLevel {
  if (checks.some((check) => check.level === 'fail')) return 'fail';
  if (checks.some((check) => check.level === 'warn')) return 'warn';
  return 'pass';
}

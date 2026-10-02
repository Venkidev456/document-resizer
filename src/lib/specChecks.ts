// Compares a finished file with the rules a preset actually defines. A rule that the preset
// doesn't define is never shown, so the checklist can't claim something that wasn't checked.

export type OutputFormat = 'jpg' | 'png' | 'pdf' | 'unknown';

export interface SpecRules {
  minKB?: number;
  maxKB?: number;
  width?: number;
  height?: number;
  /** Only set when the preset names a format. */
  format?: string;
}

export interface MeasuredOutput {
  sizeBytes: number;
  /** Pixel size read back from the output file; omitted when it couldn't be read. */
  width?: number;
  height?: number;
  format: OutputFormat;
}

export interface SpecCheck {
  id: 'size' | 'dimensions' | 'format';
  passed: boolean;
  label: string;
}

const FORMAT_LABEL: Record<OutputFormat, string> = { jpg: 'JPG', png: 'PNG', pdf: 'PDF', unknown: 'Unknown format' };

function normaliseFormat(format: string): OutputFormat {
  const value = format.trim().toLowerCase();
  if (value === 'jpg' || value === 'jpeg') return 'jpg';
  if (value === 'png') return 'png';
  if (value === 'pdf') return 'pdf';
  return 'unknown';
}

/** Reads the format from the file's first bytes rather than trusting its MIME type. */
export function formatFromBytes(bytes: Uint8Array): OutputFormat {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'png';
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return 'pdf';
  return 'unknown';
}

function formatKB(kb: number): string {
  return Number.isInteger(kb) ? `${kb}` : kb.toFixed(1);
}

export function buildSpecChecks(output: MeasuredOutput, rules: SpecRules): SpecCheck[] {
  const checks: SpecCheck[] = [];
  const hasMin = typeof rules.minKB === 'number' && rules.minKB > 0;
  const hasMax = typeof rules.maxKB === 'number' && rules.maxKB > 0;

  if (hasMin || hasMax) {
    const kb = output.sizeBytes / 1024;
    const shownKB = kb >= 10 ? Math.round(kb) : Number(kb.toFixed(1));
    const passed = (!hasMin || kb >= rules.minKB!) && (!hasMax || kb <= rules.maxKB!);
    const limit = hasMin && hasMax
      ? `limit ${formatKB(rules.minKB!)}–${formatKB(rules.maxKB!)}KB`
      : hasMax
        ? `max ${formatKB(rules.maxKB!)}KB`
        : `min ${formatKB(rules.minKB!)}KB`;
    checks.push({ id: 'size', passed, label: `${shownKB}KB (${limit})` });
  }

  if (rules.width && rules.height && output.width && output.height) {
    const passed = output.width === rules.width && output.height === rules.height;
    checks.push({
      id: 'dimensions',
      passed,
      label: passed
        ? `${output.width} × ${output.height}px`
        : `${output.width} × ${output.height}px (required ${rules.width} × ${rules.height}px)`,
    });
  }

  if (rules.format) {
    const expected = normaliseFormat(rules.format);
    const passed = expected !== 'unknown' && output.format === expected;
    checks.push({
      id: 'format',
      passed,
      label: passed ? FORMAT_LABEL[output.format] : `${FORMAT_LABEL[output.format]} (required ${rules.format.toUpperCase()})`,
    });
  }

  return checks;
}

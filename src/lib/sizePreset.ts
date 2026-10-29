// Size presets passed in the URL (e.g. /tools/compress-pdf?size=100). Only whitelisted values are accepted,
// so arbitrary query strings never change the tool or create new page variants.

export interface SizePresetConfig {
  /** Allowed values for `size` (or `max`). */
  size: readonly number[];
  /** Allowed values for `min`; omit when the tool has no minimum. */
  min?: readonly number[];
}

export interface SizePreset {
  size: number | null;
  min: number | null;
}

export function parsePresetKB(value: string | null, allowed: readonly number[] | undefined): number | null {
  if (!value || !allowed || !/^\d{1,4}$/.test(value)) return null;
  const kb = Number(value);
  return allowed.includes(kb) ? kb : null;
}

export function parseSizePreset(params: { get(name: string): string | null }, config: SizePresetConfig): SizePreset {
  const size = parsePresetKB(params.get('size') ?? params.get('max'), config.size);
  const min = parsePresetKB(params.get('min'), config.min);
  // A minimum only makes sense below the chosen (or default) maximum; the tool checks against its own target.
  return { size, min: min !== null && size !== null && min >= size ? null : min };
}

export const IMAGE_KB_PRESETS: SizePresetConfig = { size: [10, 20, 30, 50, 100, 200] };
export const SIGNATURE_KB_PRESETS: SizePresetConfig = { size: [20], min: [10] };
export const COMPRESS_PDF_PRESETS: SizePresetConfig = { size: [50, 100, 200, 300, 500] };
export const JPG_TO_PDF_PRESETS: SizePresetConfig = { size: [50, 100, 200, 300] };
export const PDF_TO_JPG_PRESETS: SizePresetConfig = { size: [100, 200] };
export const MERGE_PDF_PRESETS: SizePresetConfig = { size: [200] };
export const HEIC_TO_JPG_PRESETS: SizePresetConfig = { size: [50] };

/** Lowercase letters, numbers and single hyphens only. */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
}

/**
 * Builds a download name from a label and the final size, e.g. `ssc-cgl-photo` + 28KB → `ssc-cgl-photo-28kb.jpg`.
 * Drops the `kbsnap-` brand prefix and any KB target already in the label, so `kbsnap-20kb` becomes `image-18kb.jpg`.
 */
export function smartFileName(label: string, sizeBytes: number, extension: string): string {
  const base = slugify(label)
    .replace(/^kbsnap(-|$)/, '')
    .split('-')
    .filter((part) => part && !/^\d+kb$/.test(part))
    .join('-') || 'image';
  const kb = Math.max(1, Math.round(sizeBytes / 1024));
  const ext = slugify(extension) || 'jpg';
  return `${base}-${kb}kb.${ext}`;
}

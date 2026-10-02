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

/**
 * Smart name from an existing output name, keeping its extension:
 * `beach-compressed.jpg` (28KB) → `beach-compressed-28kb.jpg`, `Marks 2024-page-1.jpg` → `marks-2024-page-1-120kb.jpg`.
 */
export function smartNameFromFile(fileName: string, sizeBytes: number, fallback = 'file'): string {
  const name = fileName.replace(/^.*[\\/]/, '');
  const dot = name.lastIndexOf('.');
  const base = dot >= 0 ? name.slice(0, dot) : name;
  const extension = dot >= 0 ? name.slice(dot + 1).toLowerCase() : '';
  return smartFileName(slugify(base) ? base : fallback, sizeBytes, extension || 'bin');
}

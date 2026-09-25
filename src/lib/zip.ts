import { zipSync, type Zippable } from 'fflate';

export interface ZipEntry {
  name: string;
  data: Uint8Array | Blob;
}

/** Makes names unique inside the archive: photo.jpg, photo (2).jpg, photo (3).jpg… */
export function uniqueFileNames(names: string[]): string[] {
  const used = new Set<string>();
  return names.map((raw) => {
    const name = raw.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'file';
    if (!used.has(name.toLowerCase())) {
      used.add(name.toLowerCase());
      return name;
    }
    const dot = name.lastIndexOf('.');
    const base = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : '';
    let n = 2;
    while (used.has(`${base} (${n})${ext}`.toLowerCase())) n += 1;
    const candidate = `${base} (${n})${ext}`;
    used.add(candidate.toLowerCase());
    return candidate;
  });
}

/**
 * Bundles files into a ZIP entirely in the browser. Entries are stored without
 * re-compression: JPEG/PNG/PDF outputs are already compressed, so deflate would only
 * cost time.
 */
export async function createZip(entries: ZipEntry[]): Promise<Blob> {
  const names = uniqueFileNames(entries.map((entry) => entry.name));
  const files: Zippable = {};
  for (let i = 0; i < entries.length; i += 1) {
    const { data } = entries[i];
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(await data.arrayBuffer());
    files[names[i]] = [bytes, { level: 0 }];
  }
  return new Blob([zipSync(files) as BlobPart], { type: 'application/zip' });
}

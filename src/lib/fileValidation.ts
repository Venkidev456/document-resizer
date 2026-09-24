// Shared low-level file validation helpers for tools that accept untrusted uploads
// (magic-byte signature checks, since file.type/extension can be spoofed).

export const PDF_MAGIC_BYTES = [0x25, 0x50, 0x44, 0x46]; // %PDF

export type ImageKind = 'jpeg' | 'png' | 'webp' | 'heic';

const HEIC_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']);

/** Identifies an image from its first 12 bytes, ignoring the file name and reported MIME type. */
export function detectImageKind(bytes: Uint8Array): ImageKind | null {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg';
  if (bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)) {
    return 'png';
  }
  if (bytes.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  if (bytes.length >= 12 && ascii(4, 8) === 'ftyp' && HEIC_BRANDS.has(ascii(8, 12))) return 'heic';
  return null;
}

export async function readImageKind(file: File): Promise<ImageKind | null> {
  return detectImageKind(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
}

/** Reads the first N bytes of a file and compares them against a known signature. */
export async function checkMagicBytes(file: File, signature: number[]): Promise<boolean> {
  const headerSize = signature.length;
  const buffer = await file.slice(0, headerSize).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (bytes.length < signature.length) return false;
  return signature.every((byte, i) => bytes[i] === byte);
}

/** Strips path separators and control characters so a filename is safe to reuse in a download. */
export function sanitizeFilename(name: string, fallback = 'document'): string {
  const base = name
    .replace(/^.*[\\/]/, '')
    .replace(/[^a-zA-Z0-9._ -]/g, '')
    .trim();
  return base.length > 0 ? base : fallback;
}

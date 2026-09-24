// Shared low-level file validation helpers for tools that accept untrusted uploads
// (magic-byte signature checks, since file.type/extension can be spoofed).

export const PDF_MAGIC_BYTES = [0x25, 0x50, 0x44, 0x46]; // %PDF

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

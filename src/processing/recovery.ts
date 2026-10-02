// Shared helpers that let the tools recover instead of failing: canvas-size caps for low-memory
// phones and JPEG padding for portals with a minimum file size.

/** iOS Safari refuses canvases above 16,777,216 px; low-end Android often runs out of memory first. */
export const MAX_CANVAS_PIXELS = 16_777_216;

/** Shrinks (never enlarges) dimensions so the canvas stays under the pixel limit, keeping aspect ratio. */
export function capToCanvasLimit(width: number, height: number, maxPixels = MAX_CANVAS_PIXELS): { width: number; height: number } {
  if (width * height <= maxPixels) return { width, height };
  const scale = Math.sqrt(maxPixels / (width * height));
  return { width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)) };
}

/** Byte size to pad a too-small file to: just above the minimum, never above the maximum. */
export function paddingTarget(minBytes: number, maxBytes: number): number {
  const margin = Math.min(2048, Math.max(0, Math.floor((maxBytes - minBytes) / 2)));
  return Math.min(maxBytes, minBytes + margin);
}

const MAX_COMMENT_PAYLOAD = 65_533;

/**
 * Grows a JPEG to at least `targetBytes` by inserting comment (COM) segments after the header
 * segments. Decoders skip comments, so the image pixels are unchanged. Returns the input when
 * it is already big enough or is not a JPEG.
 */
export function padJpeg(bytes: Uint8Array, targetBytes: number): Uint8Array {
  const deficit = targetBytes - bytes.length;
  if (deficit <= 0 || bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;

  // Keep SOI + APPn (JFIF/Exif) first so strict validators still see a normal header.
  let insertAt = 2;
  while (insertAt + 4 <= bytes.length && bytes[insertAt] === 0xff) {
    const marker = bytes[insertAt + 1];
    if (!((marker >= 0xe0 && marker <= 0xef) || marker === 0xfe)) break;
    const length = (bytes[insertAt + 2] << 8) | bytes[insertAt + 3];
    if (length < 2 || insertAt + 2 + length > bytes.length) break;
    insertAt += 2 + length;
  }

  const segments: Uint8Array[] = [];
  let remaining = deficit;
  while (remaining > 0) {
    const payload = Math.min(MAX_COMMENT_PAYLOAD, Math.max(0, remaining - 4));
    const segment = new Uint8Array(4 + payload).fill(0x20);
    segment[0] = 0xff;
    segment[1] = 0xfe;
    segment[2] = ((payload + 2) >> 8) & 0xff;
    segment[3] = (payload + 2) & 0xff;
    segments.push(segment);
    remaining -= segment.length;
  }

  const padding = segments.reduce((sum, segment) => sum + segment.length, 0);
  const out = new Uint8Array(bytes.length + padding);
  out.set(bytes.subarray(0, insertAt), 0);
  let offset = insertAt;
  for (const segment of segments) {
    out.set(segment, offset);
    offset += segment.length;
  }
  out.set(bytes.subarray(insertAt), offset);
  return out;
}

/** Input problems no retry can fix (password, corrupt or non-image file). */
export function isInputError(error: unknown): boolean {
  const name = error instanceof Error ? error.name : '';
  const message = error instanceof Error ? error.message : '';
  return name === 'PasswordException' || /password|encrypted|corrupt|valid pdf|not a pdf|no pages/i.test(message);
}

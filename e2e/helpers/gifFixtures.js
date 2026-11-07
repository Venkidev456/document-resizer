// Builds small GIFs for tests: any palette, per-frame rectangles, delays, disposal methods,
// transparency and loop count. Uses gifenc for the LZW data and writes the rest by hand, so frames
// can be placed at any offset.
import * as gifenc from 'gifenc';

// Vitest resolves gifenc's ESM build; plain Node (Playwright) gets its CJS bundle under `default`.
const { GIFEncoder } = gifenc.GIFEncoder ? gifenc : gifenc.default;

/**
 * @typedef {{ left?: number, top?: number, width: number, height: number, pixels: number[] | Uint8Array,
 *   delay?: number, dispose?: number, transparentIndex?: number }} GifFrameSpec
 * @param {{ width: number, height: number, palette: number[][], frames: GifFrameSpec[], loop?: number | null }} spec
 *   `loop`: null for no loop block (plays once), 0 forever, n extra repeats.
 * @returns {Uint8Array}
 */
export function makeGif({ width, height, palette, frames, loop = 0 }) {
  const bytes = [];
  const u16 = (value) => bytes.push(value & 0xff, (value >> 8) & 0xff);
  const tableBits = Math.max(1, Math.ceil(Math.log2(palette.length)));
  bytes.push(...Array.from('GIF89a', (c) => c.charCodeAt(0)));
  u16(width);
  u16(height);
  bytes.push(0x80 | (7 << 4) | (tableBits - 1), 0, 0);
  for (let i = 0; i < 1 << tableBits; i += 1) bytes.push(...(palette[i] ?? [0, 0, 0]));
  if (loop !== null) {
    bytes.push(0x21, 0xff, 11, ...Array.from('NETSCAPE2.0', (c) => c.charCodeAt(0)), 3, 1);
    u16(loop);
    bytes.push(0);
  }
  const encoder = GIFEncoder({ auto: false });
  for (const frame of frames) {
    encoder.reset();
    const hasTransparency = frame.transparentIndex !== undefined;
    encoder.writeFrame(Uint8Array.from(frame.pixels), frame.width, frame.height, {
      delay: frame.delay ?? 100,
      transparent: hasTransparency,
      transparentIndex: frame.transparentIndex ?? 0,
      dispose: frame.dispose ?? 1,
    });
    const chunk = encoder.bytes();
    const left = frame.left ?? 0;
    const top = frame.top ?? 0;
    chunk[9] = left & 0xff;
    chunk[10] = left >> 8;
    chunk[11] = top & 0xff;
    chunk[12] = top >> 8;
    bytes.push(...chunk);
  }
  bytes.push(0x3b);
  return Uint8Array.from(bytes);
}

/** A width×height frame filled with one palette index, with an optional filled rectangle. */
export function solidFrame(width, height, fill, rect) {
  const pixels = new Uint8Array(width * height).fill(fill);
  if (rect) {
    for (let y = rect.y; y < rect.y + rect.h; y += 1) {
      for (let x = rect.x; x < rect.x + rect.w; x += 1) pixels[y * width + x] = rect.index;
    }
  }
  return pixels;
}

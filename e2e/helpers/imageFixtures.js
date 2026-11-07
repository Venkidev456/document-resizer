// Minimal dependency-free PNG encoder for e2e fixtures (solid colour + a stripe so pages differ).
import { deflateSync } from 'node:zlib';

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([length, typeAndData, crc]);
}

/**
 * Returns a valid PNG buffer of the given size. `noise` adds photo-like grain that resists compression.
 * `alpha` (0–255) makes an RGBA PNG whose alternate stripes have that opacity; 255 is RGBA but fully opaque.
 */
export function createPngBuffer(width, height, [r, g, b] = [30, 90, 200], { noise = 0, alpha = null } = {}) {
  const channels = alpha === null ? 3 : 4;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = channels === 4 ? 6 : 2; // colour type RGBA or RGB

  const row = 1 + width * channels;
  const raw = Buffer.alloc(row * height);
  let seed = 12345;
  const grain = () => {
    if (!noise) return 0;
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return (seed % (2 * noise + 1)) - noise;
  };
  const clamp = (v) => Math.max(0, Math.min(255, v));
  for (let y = 0; y < height; y += 1) {
    raw[y * row] = 0; // filter: none
    for (let x = 0; x < width; x += 1) {
      const stripe = Math.floor(x / 20) % 2 === 0;
      const offset = y * row + 1 + x * channels;
      raw[offset] = clamp((stripe ? r : 255 - r) + grain());
      raw[offset + 1] = clamp((stripe ? g : 255 - g) + grain());
      raw[offset + 2] = clamp((stripe ? b : 255 - b) + grain());
      if (channels === 4) raw[offset + 3] = stripe ? 255 : alpha;
    }
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** An RGB PNG whose left half is `left` and right half is `right`, for checking horizontal flips. */
export function createSplitPngBuffer(width, height, left = [220, 30, 30], right = [30, 60, 220]) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  const row = 1 + width * 3;
  const raw = Buffer.alloc(row * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = x < width / 2 ? left : right;
      const offset = y * row + 1 + x * 3;
      raw[offset] = r;
      raw[offset + 1] = g;
      raw[offset + 2] = b;
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

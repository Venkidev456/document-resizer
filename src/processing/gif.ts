// Animated GIF compression for the GIF compressor. Pure (no DOM), so it runs in a worker, on the main
// thread as a fallback, and in unit tests.
//
// How it works:
// 1. gifuct-js parses the file; frames are decompressed one at a time and composited onto a full-size
//    canvas honouring each frame's disposal method, so we always see what a browser would show.
// 2. Pass 1 samples a few composited frames and builds one global palette with gifenc's quantizer.
// 3. Pass 2 maps every frame to that palette and writes only the rectangle that changed since the
//    previous frame (unchanged pixels become transparent), which is what keeps animations small.
// Frame delays and the loop count are carried over, and an animated input always stays animated.
import { decompressFrame, parseGIF, type ParsedGif } from 'gifuct-js';
import { GIFEncoder, applyPalette, quantize, type Palette } from 'gifenc';
import { downscaleRgba } from './rgba';

export const MAX_GIF_SIZE_MB = 50;
export const MAX_GIF_FRAMES = 1000;
/** Largest canvas (width × height) accepted. */
export const MAX_GIF_PIXELS = 16_777_216;
/** Frames × canvas area: bounds the total work so a phone doesn't grind for minutes. */
export const MAX_GIF_TOTAL_PIXELS = 400_000_000;
/** Pixels sampled across frames to build the palette. */
const PALETTE_SAMPLE_PIXELS = 1_000_000;
const PALETTE_SAMPLE_FRAMES = 12;

export type GifErrorCode = 'not_gif' | 'corrupt' | 'no_frames' | 'too_large' | 'too_many_frames' | 'empty';

export class GifError extends Error {
  code: GifErrorCode;
  constructor(code: GifErrorCode, message: string) {
    super(message);
    this.name = 'GifError';
    this.code = code;
  }
}

export interface GifInfo {
  width: number;
  height: number;
  frameCount: number;
  durationMs: number;
  /** -1 plays once (no loop block), 0 loops forever, n repeats n extra times. */
  loopCount: number;
}

type ImageFrame = Extract<ParsedGif['frames'][number], { image: unknown }>;

export interface OpenedGif {
  parsed: ParsedGif;
  frames: ImageFrame[];
  info: GifInfo;
}

export interface GifCompressOptions {
  /** Output size relative to the original, 0 < scale ≤ 1. */
  scale: number;
  /** Colours in the palette, 2–256 (one slot is kept for transparency). */
  colors: number;
  /** Keep every Nth frame; dropped frames' time is added to the kept frame so speed doesn't change. */
  frameStep: number;
  /**
   * Colour distance (0–255, RGB) below which a pixel that barely changed keeps the previous frame's colour.
   * 0 is exact. Higher values give much smaller files for video-like GIFs at the cost of slight smearing.
   */
  tolerance?: number;
}

export interface GifCompressResult {
  bytes: Uint8Array;
  width: number;
  height: number;
  frameCount: number;
  durationMs: number;
  loopCount: number;
  frameStep: number;
}

export function isGifSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 6) return false;
  const text = String.fromCharCode(...bytes.subarray(0, 6));
  return text === 'GIF87a' || text === 'GIF89a';
}

/** User-facing message for a file whose first bytes are not a GIF, or ''. */
export function gifSignatureError(bytes: Uint8Array): string {
  if (bytes.length === 0) return 'This file is empty. Choose the GIF again.';
  if (isGifSignature(bytes)) return '';
  const head = String.fromCharCode(...bytes.subarray(0, 12));
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP') return 'This is a WebP file renamed to .gif. Save it as a real GIF first.';
  if (bytes[0] === 0x89 && head.slice(1, 4) === 'PNG') return 'This is a PNG file renamed to .gif. Choose a real GIF.';
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'This is a JPG file renamed to .gif. Choose a real GIF.';
  if (head.slice(4, 8) === 'ftyp') return 'This is a video (MP4/MOV), not a GIF. Choose a GIF file.';
  return 'This file is not a GIF. Choose a .gif file.';
}

function isImageFrame(frame: ParsedGif['frames'][number]): frame is ImageFrame {
  return Boolean((frame as ImageFrame).image?.descriptor);
}

function frameDelay(frame: ImageFrame): number {
  // Same rule as gifuct-js: a missing or zero delay is treated as 100ms, which is what browsers show.
  return ((frame as any).gce?.delay || 10) * 10;
}

function readLoopCount(parsed: ParsedGif): number {
  for (const frame of parsed.frames) {
    const app = (frame as any).application;
    if (app && typeof app.id === 'string' && /^(NETSCAPE2\.0|ANIMEXTS1\.0)$/.test(app.id)) {
      const blocks: ArrayLike<number> = app.blocks ?? [];
      if (blocks.length >= 3 && blocks[0] === 1) return blocks[1] | (blocks[2] << 8);
    }
  }
  return -1;
}

export function openGif(buffer: ArrayBuffer): OpenedGif {
  const head = new Uint8Array(buffer, 0, Math.min(12, buffer.byteLength));
  if (buffer.byteLength === 0) throw new GifError('empty', 'This file is empty. Choose the GIF again.');
  if (!isGifSignature(head)) throw new GifError('not_gif', gifSignatureError(head));

  let parsed: ParsedGif;
  try {
    parsed = parseGIF(buffer);
  } catch {
    throw new GifError('corrupt', 'This GIF is damaged and can’t be read. Try saving it again from the app that made it.');
  }
  const frames = (parsed.frames ?? []).filter(isImageFrame);
  if (frames.length === 0) throw new GifError('no_frames', 'This GIF has no frames to compress. It may be damaged or cut off.');
  if (frames.length > MAX_GIF_FRAMES) {
    throw new GifError('too_many_frames', `This GIF has ${frames.length} frames. Choose one with up to ${MAX_GIF_FRAMES} frames, or trim it first.`);
  }

  let width = parsed.lsd?.width ?? 0;
  let height = parsed.lsd?.height ?? 0;
  if (!width || !height) {
    const d = frames[0].image.descriptor;
    width = d.left + d.width;
    height = d.top + d.height;
  }
  if (!width || !height) throw new GifError('corrupt', 'This GIF has no image size. It may be damaged.');
  if (width * height > MAX_GIF_PIXELS) {
    throw new GifError('too_large', `This GIF is ${width}×${height} pixels, which is too large to process in a browser. Choose a smaller GIF.`);
  }
  if (width * height * frames.length > MAX_GIF_TOTAL_PIXELS) {
    throw new GifError(
      'too_large',
      `This GIF has ${frames.length} frames at ${width}×${height} pixels, which is too much to process on this device. Trim or shrink it first.`
    );
  }

  const durationMs = frames.reduce((sum, frame) => sum + frameDelay(frame), 0);
  return { parsed, frames, info: { width, height, frameCount: frames.length, durationMs, loopCount: readLoopCount(parsed) } };
}

/** Draws frames the way a browser does: each frame over the last, then that frame's disposal. */
export class GifCompositor {
  readonly rgba: Uint8ClampedArray;
  private restore: Uint8ClampedArray | null = null;
  private pending: { disposal: number; left: number; top: number; width: number; height: number } | null = null;

  constructor(
    private parsed: ParsedGif,
    readonly width: number,
    readonly height: number
  ) {
    this.rgba = new Uint8ClampedArray(width * height * 4);
  }

  /** Composites the frame and returns the full canvas (reused between calls; copy it if you keep it). */
  draw(frame: ImageFrame): Uint8ClampedArray {
    this.applyPendingDisposal();
    const disposal = (frame as any).gce?.extras?.disposal ?? 0;
    if (disposal === 3) this.restore = this.rgba.slice();

    const decoded = decompressFrame(frame as any, this.parsed.gct, false) as any;
    if (decoded) {
      const { left, top, width, height } = decoded.dims;
      const pixels: ArrayLike<number> = decoded.pixels;
      const table: number[][] = decoded.colorTable ?? [];
      const transparent = decoded.transparentIndex;
      for (let y = 0; y < height; y += 1) {
        const cy = top + y;
        if (cy >= this.height) break;
        for (let x = 0; x < width; x += 1) {
          const cx = left + x;
          if (cx >= this.width) break;
          const index = pixels[y * width + x];
          if (index === transparent || index === undefined) continue;
          const color = table[index];
          if (!color) continue;
          const o = (cy * this.width + cx) * 4;
          this.rgba[o] = color[0];
          this.rgba[o + 1] = color[1];
          this.rgba[o + 2] = color[2];
          this.rgba[o + 3] = 255;
        }
      }
    }
    const d = frame.image.descriptor;
    this.pending = { disposal, left: d.left, top: d.top, width: d.width, height: d.height };
    return this.rgba;
  }

  private applyPendingDisposal() {
    const pending = this.pending;
    this.pending = null;
    if (!pending) return;
    if (pending.disposal === 2) {
      // Browsers restore to transparent rather than the background colour.
      const right = Math.min(this.width, pending.left + pending.width);
      const bottom = Math.min(this.height, pending.top + pending.height);
      for (let y = pending.top; y < bottom; y += 1) {
        this.rgba.fill(0, (y * this.width + pending.left) * 4, (y * this.width + right) * 4);
      }
    } else if (pending.disposal === 3 && this.restore) {
      this.rgba.set(this.restore);
    }
    if (pending.disposal !== 3) this.restore = null;
  }
}

export function gifOutputSize(info: Pick<GifInfo, 'width' | 'height'>, scale: number) {
  const s = Math.min(1, Math.max(0.01, scale));
  return { width: Math.max(1, Math.round(info.width * s)), height: Math.max(1, Math.round(info.height * s)) };
}

/** Frame step actually used: never drops so many frames that an animation turns into a still image. */
export function effectiveFrameStep(frameCount: number, requested: number) {
  let step = Math.max(1, Math.floor(requested));
  while (step > 1 && Math.ceil(frameCount / step) < 2) step -= 1;
  return step;
}

export interface CompressHooks {
  /** Called as frames are processed; may return a promise (used to yield on the main thread). */
  onProgress?: (done: number, total: number) => void | Promise<void>;
  /** Return true to stop early; compressGif then throws an AbortError. */
  shouldStop?: () => boolean;
}

function abortError() {
  const error = new Error('Stopped.');
  error.name = 'AbortError';
  return error;
}

export async function compressGif(opened: OpenedGif, options: GifCompressOptions, hooks: CompressHooks = {}): Promise<GifCompressResult> {
  const { parsed, frames, info } = opened;
  const { width: outWidth, height: outHeight } = gifOutputSize(info, options.scale);
  const colors = Math.min(256, Math.max(2, Math.round(options.colors)));
  const step = effectiveFrameStep(frames.length, options.frameStep);
  const keptCount = Math.ceil(frames.length / step);
  const totalWork = frames.length * 2;
  let done = 0;

  const tick = async () => {
    done += 1;
    if (hooks.shouldStop?.()) throw abortError();
    if (hooks.onProgress && (done % 4 === 0 || done === totalWork)) await hooks.onProgress(done, totalWork);
  };

  const resize = (rgba: Uint8ClampedArray) =>
    outWidth === info.width && outHeight === info.height ? rgba : downscaleRgba(rgba, info.width, info.height, outWidth, outHeight);

  // Pass 1: build one palette from evenly spaced frames.
  const sampleOutputFrames = new Set<number>();
  const samples = Math.min(PALETTE_SAMPLE_FRAMES, keptCount);
  for (let i = 0; i < samples; i += 1) sampleOutputFrames.add(Math.round((i * (keptCount - 1)) / Math.max(1, samples - 1)));
  const perFrame = Math.max(1, Math.floor(PALETTE_SAMPLE_PIXELS / samples));
  const stride = Math.max(1, Math.ceil((outWidth * outHeight) / perFrame));
  const sample: number[] = [];
  const lastSampleSource = Math.max(...Array.from(sampleOutputFrames)) * step;
  {
    const compositor = new GifCompositor(parsed, info.width, info.height);
    for (let i = 0; i < frames.length; i += 1) {
      if (i > lastSampleSource) {
        done += frames.length - i;
        break;
      }
      const canvas = compositor.draw(frames[i]);
      if (i % step === 0 && sampleOutputFrames.has(i / step)) {
        const rgba = resize(canvas);
        // Offset the stride per frame so every sampled frame contributes different pixels.
        for (let p = (i / step) % stride; p < outWidth * outHeight; p += stride) {
          const o = p * 4;
          if (rgba[o + 3] >= 128) sample.push(rgba[o], rgba[o + 1], rgba[o + 2], 255);
        }
      }
      await tick();
    }
  }
  const palette: Palette = sample.length ? quantize(new Uint8ClampedArray(sample), colors - 1, { format: 'rgb565' }) : [[0, 0, 0]];
  const transparentIndex = palette.length;
  const fullPalette: Palette = [...palette, [0, 0, 0]];
  // Smallest LZW code size that fits the palette; a fixed 8 bits wastes space on small palettes.
  const colorDepth = Math.max(2, Math.ceil(Math.log2(fullPalette.length)));
  // close[a * P + b] is 1 when colour b on screen can stand in for colour a. Transparent only matches itself.
  const P = fullPalette.length;
  const close = new Uint8Array(P * P);
  const tolerance = Math.max(0, Math.min(255, options.tolerance ?? 0));
  const limit = tolerance * tolerance;
  for (let a = 0; a < P; a += 1) {
    close[a * P + a] = 1;
    if (!limit || a === transparentIndex) continue;
    for (let b = 0; b < palette.length; b += 1) {
      const dr = palette[a][0] - palette[b][0];
      const dg = palette[a][1] - palette[b][1];
      const db = palette[a][2] - palette[b][2];
      if (dr * dr + dg * dg + db * db <= limit) close[a * P + b] = 1;
    }
  }

  const toIndices = (rgba: Uint8ClampedArray) => {
    const indices = applyPalette(rgba, palette, 'rgb565');
    for (let p = 0, o = 3; p < indices.length; p += 1, o += 4) if (rgba[o] < 128) indices[p] = transparentIndex;
    return indices;
  };

  // Pass 2: encode. Each output frame is held back one step, because its disposal depends on the next frame.
  const pixelCount = outWidth * outHeight;
  const chunks: Uint8Array[] = [];
  const scratch = GIFEncoder({ auto: false });
  let screen: Uint8Array = new Uint8Array(pixelCount).fill(transparentIndex);
  let pending: { indices: Uint8Array; delay: number } | null = null;
  let written = 0;
  let totalDelay = 0;

  const writeFrame = (frame: { indices: Uint8Array; delay: number }, clearAfter: boolean) => {
    const dispose = clearAfter ? 2 : 1;
    totalDelay += frame.delay;
    if (written === 0) {
      // The first frame covers the whole canvas and carries the header, palette and loop count.
      const head = GIFEncoder();
      head.writeFrame(frame.indices, outWidth, outHeight, {
        palette: fullPalette,
        delay: frame.delay,
        repeat: info.loopCount,
        transparent: true,
        transparentIndex,
        dispose,
        colorDepth,
      });
      chunks.push(head.bytes());
    } else {
      let left = 0;
      let top = 0;
      let right = outWidth - 1;
      let bottom = outHeight - 1;
      if (!clearAfter) {
        // Smallest rectangle that differs from what is on screen.
        left = outWidth;
        top = outHeight;
        right = -1;
        bottom = -1;
        for (let y = 0; y < outHeight; y += 1) {
          const row = y * outWidth;
          for (let x = 0; x < outWidth; x += 1) {
            if (!close[frame.indices[row + x] * P + screen[row + x]]) {
              if (x < left) left = x;
              if (x > right) right = x;
              if (y < top) top = y;
              if (y > bottom) bottom = y;
            }
          }
        }
        if (right < 0) {
          left = top = right = bottom = 0;
        }
      }
      const w = right - left + 1;
      const h = bottom - top + 1;
      // Two candidates: unchanged pixels as transparent (good for flat animation), or the plain pixels
      // (better for noisy, dithered frames where transparency breaks up LZW runs). Keep the smaller.
      const masked = new Uint8Array(w * h);
      const plain = new Uint8Array(w * h);
      for (let y = 0; y < h; y += 1) {
        const row = (top + y) * outWidth + left;
        for (let x = 0; x < w; x += 1) {
          const value = frame.indices[row + x];
          plain[y * w + x] = value;
          masked[y * w + x] = close[value * P + screen[row + x]] ? transparentIndex : value;
        }
      }
      const encode = (index: Uint8Array) => {
        scratch.reset();
        scratch.writeFrame(index, w, h, { delay: frame.delay, transparent: true, transparentIndex, dispose, colorDepth });
        return scratch.bytes();
      };
      const maskedBytes = encode(masked);
      const plainBytes = clearAfter ? maskedBytes : encode(plain);
      const usePlain = plainBytes.length < maskedBytes.length;
      const bytes = usePlain ? plainBytes : maskedBytes;
      // gifenc always writes the frame at 0,0: patch the image descriptor (after the 8-byte control block).
      if (bytes[8] !== 0x2c) throw new Error('Unexpected GIF encoder output.');
      bytes[9] = left & 0xff;
      bytes[10] = left >> 8;
      bytes[11] = top & 0xff;
      bytes[12] = top >> 8;
      chunks.push(bytes);
      // Track what is actually displayed now: with a tolerance, close pixels keep the old colour.
      if (!clearAfter) {
        const next = screen.slice();
        const shown = usePlain ? plain : masked;
        for (let y = 0; y < h; y += 1) {
          const row = (top + y) * outWidth + left;
          for (let x = 0; x < w; x += 1) {
            const value = shown[y * w + x];
            if (value !== transparentIndex) next[row + x] = value;
          }
        }
        screen = next;
      }
    }
    written += 1;
    if (clearAfter) screen = new Uint8Array(pixelCount).fill(transparentIndex);
    else if (written === 1) screen = frame.indices;
  };

  const compositor = new GifCompositor(parsed, info.width, info.height);
  let groupDelay = 0;
  let groupIndices: Uint8Array | null = null;
  const flushGroup = () => {
    if (!groupIndices) return;
    const current = { indices: groupIndices, delay: groupDelay };
    groupIndices = null;
    if (pending) {
      if (equalArrays(pending.indices, current.indices)) {
        pending.delay += current.delay;
        return;
      }
      let needsClear = false;
      for (let p = 0; p < pixelCount; p += 1) {
        if (current.indices[p] === transparentIndex && pending.indices[p] !== transparentIndex) {
          needsClear = true;
          break;
        }
      }
      writeFrame(pending, needsClear);
    }
    pending = current;
  };

  for (let i = 0; i < frames.length; i += 1) {
    const canvas = compositor.draw(frames[i]);
    if (i % step === 0) {
      flushGroup();
      groupIndices = toIndices(resize(canvas));
      groupDelay = 0;
    }
    groupDelay += frameDelay(frames[i]);
    await tick();
  }
  flushGroup();
  if (pending) writeFrame(pending, false);

  const length = chunks.reduce((sum, chunk) => sum + chunk.length, 0) + 1;
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  bytes[offset] = 0x3b;

  return { bytes, width: outWidth, height: outHeight, frameCount: written, durationMs: totalDelay, loopCount: info.loopCount, frameStep: step };
}

function equalArrays(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
  return true;
}

export function gifOutputName(originalName: string) {
  const base = originalName.replace(/\.gif$/i, '') || 'animation';
  return `${base}-compressed.gif`;
}

export function formatDuration(ms: number) {
  if (ms < 1000) return `${ms}ms`;
  const seconds = ms / 1000;
  return seconds < 60 ? `${seconds.toFixed(seconds < 10 ? 1 : 0)}s` : `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
}

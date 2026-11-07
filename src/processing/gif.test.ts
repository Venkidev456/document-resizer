import { describe, expect, it } from 'vitest';
import {
  GifCompositor,
  GifError,
  MAX_GIF_FRAMES,
  compressGif,
  effectiveFrameStep,
  gifOutputName,
  gifOutputSize,
  gifSignatureError,
  openGif,
} from './gif';
import { makeGif, solidFrame } from '../../e2e/helpers/gifFixtures.js';

const toBuffer = (bytes: Uint8Array) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;

const RED = [255, 0, 0];
const GREEN = [0, 255, 0];
const BLUE = [0, 0, 255];
const WHITE = [255, 255, 255];
const PALETTE = [WHITE, RED, GREEN, BLUE];

/** What a browser would show for every frame, plus each frame's delay. */
function render(bytes: Uint8Array) {
  const opened = openGif(toBuffer(bytes));
  const compositor = new GifCompositor(opened.parsed, opened.info.width, opened.info.height);
  return {
    info: opened.info,
    frames: opened.frames.map((frame) => ({ rgba: Array.from(compositor.draw(frame)), delay: ((frame as any).gce?.delay || 10) * 10 })),
  };
}

/** Expands frames into one entry per 10ms so animations with merged frames can be compared. */
function timeline(rendered: ReturnType<typeof render>) {
  return rendered.frames.flatMap((frame) => Array(frame.delay / 10).fill(frame.rgba.join(',')));
}

function movingSquare(frames = 4, size = 16) {
  return makeGif({
    width: size,
    height: size,
    palette: PALETTE,
    loop: 0,
    frames: Array.from({ length: frames }, (_, i) => ({
      width: size,
      height: size,
      delay: 50 + i * 10,
      pixels: solidFrame(size, size, 0, { x: i * 2, y: i, w: 4, h: 4, index: 1 + (i % 3) }),
    })),
  });
}

async function compress(bytes: Uint8Array, options: Partial<{ scale: number; colors: number; frameStep: number; tolerance: number }> = {}) {
  return compressGif(openGif(toBuffer(bytes)), { scale: 1, colors: 256, frameStep: 1, ...options });
}

describe('openGif', () => {
  it('reads size, frames, duration and loop count', () => {
    const { info } = openGif(toBuffer(movingSquare()));
    expect(info).toEqual({ width: 16, height: 16, frameCount: 4, durationMs: 50 + 60 + 70 + 80, loopCount: 0 });
  });

  it('reports a GIF with no loop block as playing once', () => {
    const gif = makeGif({ width: 2, height: 2, palette: PALETTE, loop: null, frames: [{ width: 2, height: 2, pixels: [0, 1, 2, 3] }] });
    expect(openGif(toBuffer(gif)).info.loopCount).toBe(-1);
  });

  it('explains files that are not GIFs', () => {
    expect(gifSignatureError(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0]))).toMatch(/PNG/);
    expect(gifSignatureError(new Uint8Array([0xff, 0xd8, 0xff, 0, 0, 0]))).toMatch(/JPG/);
    expect(gifSignatureError(new TextEncoder().encode('RIFF\0\0\0\0WEBP'))).toMatch(/WebP/);
    expect(gifSignatureError(new Uint8Array(0))).toMatch(/empty/);
    expect(gifSignatureError(new TextEncoder().encode('GIF89a'))).toBe('');
    expect(() => openGif(toBuffer(new TextEncoder().encode('hello world!')))).toThrow(GifError);
  });

  it('rejects canvases too large to process', () => {
    const gif = makeGif({ width: 5000, height: 5000, palette: PALETTE, frames: [{ width: 1, height: 1, pixels: [1] }] });
    expect(() => openGif(toBuffer(gif))).toThrow(/too large/);
  });

  it('rejects files with too many frames', () => {
    const frames = Array.from({ length: MAX_GIF_FRAMES + 1 }, () => ({ width: 1, height: 1, pixels: [1] }));
    const gif = makeGif({ width: 1, height: 1, palette: PALETTE, frames });
    expect(() => openGif(toBuffer(gif))).toThrow(/frames/);
  });

  it('fails cleanly on a truncated file', () => {
    const gif = movingSquare();
    let error: unknown = null;
    try {
      const opened = openGif(toBuffer(gif.slice(0, 40)));
      const compositor = new GifCompositor(opened.parsed, opened.info.width, opened.info.height);
      opened.frames.forEach((frame) => compositor.draw(frame));
    } catch (caught) {
      error = caught;
    }
    // Either a clear error, or whatever frames survived; never a hang.
    if (error) expect(error).toBeInstanceOf(Error);
  });
});

describe('GifCompositor', () => {
  it('honours disposal 2 (clear) and 3 (restore previous)', () => {
    const gif = makeGif({
      width: 4,
      height: 1,
      palette: PALETTE,
      frames: [
        { width: 4, height: 1, pixels: [1, 1, 1, 1] },
        { left: 0, width: 1, height: 1, pixels: [2], dispose: 3 },
        { left: 1, width: 1, height: 1, pixels: [3], dispose: 2 },
        { left: 3, width: 1, height: 1, pixels: [2] },
      ],
    });
    const { frames } = render(gif);
    const colors = (rgba: number[]) => Array.from({ length: 4 }, (_, i) => rgba.slice(i * 4, i * 4 + 4).join(','));
    expect(colors(frames[1].rgba)).toEqual(['0,255,0,255', '255,0,0,255', '255,0,0,255', '255,0,0,255']);
    // Frame 1 is restored before frame 2 draws.
    expect(colors(frames[2].rgba)).toEqual(['255,0,0,255', '0,0,255,255', '255,0,0,255', '255,0,0,255']);
    // Frame 2's rectangle is cleared to transparent before frame 3 draws.
    expect(colors(frames[3].rgba)).toEqual(['255,0,0,255', '0,0,0,0', '255,0,0,255', '0,255,0,255']);
  });
});

describe('compressGif', () => {
  it('keeps every frame, delay and the loop count, and looks the same', async () => {
    const source = movingSquare(6, 24);
    const result = await compress(source);
    const before = render(source);
    const after = render(result.bytes);
    expect(after.info).toMatchObject({ width: 24, height: 24, frameCount: 6, durationMs: before.info.durationMs, loopCount: 0 });
    expect(after.frames.map((frame) => frame.rgba)).toEqual(before.frames.map((frame) => frame.rgba));
    expect(after.frames.map((frame) => frame.delay)).toEqual(before.frames.map((frame) => frame.delay));
  });

  it('writes only the changed area of later frames', async () => {
    const source = movingSquare(8, 64);
    const result = await compress(source);
    expect(result.bytes.length).toBeLessThan(source.length);
    const opened = openGif(toBuffer(result.bytes));
    for (const frame of opened.frames.slice(1)) {
      expect(frame.image.descriptor.width * frame.image.descriptor.height).toBeLessThan(64 * 64);
    }
  });

  it('keeps the loop setting of GIFs that play once', async () => {
    const gif = makeGif({
      width: 2,
      height: 1,
      palette: PALETTE,
      loop: null,
      frames: [
        { width: 2, height: 1, pixels: [0, 1] },
        { width: 2, height: 1, pixels: [1, 0] },
      ],
    });
    const result = await compress(gif);
    expect(openGif(toBuffer(result.bytes)).info.loopCount).toBe(-1);
  });

  it('keeps transparency, including pixels that become transparent later', async () => {
    const gif = makeGif({
      width: 6,
      height: 2,
      palette: PALETTE,
      frames: [
        { width: 6, height: 2, pixels: solidFrame(6, 2, 0, { x: 0, y: 0, w: 2, h: 2, index: 1 }), transparentIndex: 0, dispose: 2 },
        { width: 6, height: 2, pixels: solidFrame(6, 2, 0, { x: 2, y: 0, w: 2, h: 2, index: 2 }), transparentIndex: 0, dispose: 2 },
        { width: 6, height: 2, pixels: solidFrame(6, 2, 0, { x: 4, y: 0, w: 2, h: 2, index: 3 }), transparentIndex: 0, dispose: 2 },
      ],
    });
    const result = await compress(gif);
    expect(render(result.bytes).frames.map((frame) => frame.rgba)).toEqual(render(gif).frames.map((frame) => frame.rgba));
  });

  it('merges identical frames without changing the timing', async () => {
    const still = solidFrame(4, 4, 0, { x: 0, y: 0, w: 2, h: 2, index: 1 });
    const moved = solidFrame(4, 4, 0, { x: 2, y: 2, w: 2, h: 2, index: 1 });
    const gif = makeGif({
      width: 4,
      height: 4,
      palette: PALETTE,
      frames: [
        { width: 4, height: 4, pixels: still, delay: 100 },
        { width: 4, height: 4, pixels: still, delay: 200 },
        { width: 4, height: 4, pixels: moved, delay: 100 },
      ],
    });
    const result = await compress(gif);
    expect(result.frameCount).toBe(2);
    expect(timeline(render(result.bytes))).toEqual(timeline(render(gif)));
  });

  it('drops frames but keeps the total duration', async () => {
    const source = movingSquare(6, 16);
    const result = await compress(source, { frameStep: 2 });
    const after = render(result.bytes);
    expect(after.info.frameCount).toBe(3);
    expect(after.info.durationMs).toBe(render(source).info.durationMs);
    expect(after.frames[1].rgba).toEqual(render(source).frames[2].rgba);
  });

  it('never turns an animation into a still image', async () => {
    expect(effectiveFrameStep(2, 3)).toBe(1);
    expect(effectiveFrameStep(3, 3)).toBe(2);
    expect(effectiveFrameStep(10, 3)).toBe(3);
    const result = await compress(movingSquare(2), { frameStep: 3 });
    expect(result.frameCount).toBe(2);
  });

  it('resizes and reduces colours', async () => {
    const result = await compress(movingSquare(4, 40), { scale: 0.5, colors: 16 });
    const { info } = openGif(toBuffer(result.bytes));
    expect(info).toMatchObject({ width: 20, height: 20, frameCount: 4 });
    expect(gifOutputSize({ width: 3, height: 1000 }, 0.1)).toEqual({ width: 1, height: 100 });
  });

  it('reports progress and can be stopped', async () => {
    const calls: number[] = [];
    await compress(movingSquare(8)).then(() => undefined);
    await compressGif(openGif(toBuffer(movingSquare(8))), { scale: 1, colors: 64, frameStep: 1 }, { onProgress: (done) => void calls.push(done) });
    expect(calls[calls.length - 1]).toBe(16);
    await expect(
      compressGif(openGif(toBuffer(movingSquare(8))), { scale: 1, colors: 64, frameStep: 1 }, { shouldStop: () => true })
    ).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('with a tolerance, keeps nearly identical colours instead of redrawing them', async () => {
    const palette = [WHITE, [200, 0, 0], [210, 0, 0], BLUE];
    const gif = makeGif({
      width: 8,
      height: 8,
      palette,
      frames: [
        { width: 8, height: 8, pixels: solidFrame(8, 8, 1), delay: 100 },
        { width: 8, height: 8, pixels: solidFrame(8, 8, 2, { x: 0, y: 0, w: 2, h: 2, index: 3 }), delay: 100 },
      ],
    });
    const exact = render((await compress(gif)).bytes).frames[1].rgba;
    const fuzzy = render((await compress(gif, { tolerance: 12 })).bytes).frames[1].rgba;
    expect(exact.slice(-4)).toEqual([210, 0, 0, 255]);
    // The barely changed red stays as it was; the real change (blue square) is still drawn.
    expect(fuzzy.slice(-4)).toEqual([200, 0, 0, 255]);
    expect(fuzzy.slice(0, 4)).toEqual([0, 0, 255, 255]);
  });

  it('names the output after the input', () => {
    expect(gifOutputName('party.GIF')).toBe('party-compressed.gif');
    expect(gifOutputName('.gif')).toBe('animation-compressed.gif');
  });
});

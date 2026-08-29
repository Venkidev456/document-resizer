import { describe, expect, it } from "vitest";
import { getPreset, PRESETS } from "../data/presets";
import { applyBrightnessContrast, applySignatureCleanup, canvasToJpeg, compressToTarget, drawSlate, fillOpaqueBackground, getRotatedDrawRect, getSizeState, processImageInWorker, validateImageFile } from "./processingEngine";

function fakeImageData(pixels) {
  return { data: Uint8ClampedArray.from(pixels) };
}

function fakeCanvas(sizeForQuality) {
  return {
    toBlob(callback, type, quality) {
      callback(new Blob([new Uint8Array(sizeForQuality(quality))], { type }));
    },
  };
}

describe("applyBrightnessContrast", () => {
  it("is a no-op when both brightness and contrast are zero", () => {
    const imageData = fakeImageData([10, 20, 30, 255]);
    applyBrightnessContrast(imageData, 0, 0);
    expect(Array.from(imageData.data)).toEqual([10, 20, 30, 255]);
  });

  it("raises channel values when brightness is increased", () => {
    const imageData = fakeImageData([100, 100, 100, 255]);
    applyBrightnessContrast(imageData, 50, 0);
    expect(imageData.data[0]).toBeGreaterThan(100);
    expect(imageData.data[3]).toBe(255);
  });

  it("clamps channel values within 0-255", () => {
    const imageData = fakeImageData([250, 5, 128, 255]);
    applyBrightnessContrast(imageData, 100, 100);
    for (const value of [imageData.data[0], imageData.data[1], imageData.data[2]]) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(255);
    }
  });
});

describe("applySignatureCleanup", () => {
  it("washes light grey paper-shadow pixels to solid white", () => {
    const imageData = fakeImageData([240, 240, 240, 255]);
    applySignatureCleanup(imageData, 235);
    expect(Array.from(imageData.data)).toEqual([255, 255, 255, 255]);
  });

  it("darkens ink strokes below the threshold", () => {
    const imageData = fakeImageData([100, 100, 100, 255]);
    applySignatureCleanup(imageData, 235);
    expect(imageData.data[0]).toBe(85);
    expect(imageData.data[3]).toBe(255);
  });

  it("never produces negative channel values for dark ink", () => {
    const imageData = fakeImageData([0, 0, 0, 255]);
    applySignatureCleanup(imageData, 235);
    expect(imageData.data[0]).toBe(0);
  });
});

describe("preset data", () => {
  it("contains the supported document presets", () => {
    expect(PRESETS).toHaveLength(85);
    expect(getPreset("ssc-cgl-signature")).toMatchObject({
      wPx: 708,
      hPx: 236,
      minKB: 10,
      maxKB: 20,
      format: "JPEG",
    });
  });

  it("falls back to the first preset for an unknown id", () => {
    expect(getPreset("missing-preset").id).toBe(PRESETS[0].id);
  });

  it("has a unique id and slug for every preset", () => {
    const ids = PRESETS.map((preset) => preset.id);
    const slugs = PRESETS.map((preset) => preset.slug);
    expect(new Set(ids).size).toBe(PRESETS.length);
    expect(new Set(slugs).size).toBe(PRESETS.length);
  });

  it("gives every preset a positive KB range and pixel size", () => {
    for (const preset of PRESETS) {
      expect(preset.minKB).toBeGreaterThan(0);
      expect(preset.maxKB).toBeGreaterThanOrEqual(preset.minKB);
      expect(preset.wPx).toBeGreaterThan(0);
      expect(preset.hPx).toBeGreaterThan(0);
    }
  });
});

describe("getSizeState", () => {
  it("classifies valid output near a boundary as a warning", () => {
    expect(getSizeState(10.2, 10, 20)).toBe("warn");
    expect(getSizeState(15, 10, 20)).toBe("good");
  });

  it("classifies output outside the target range as bad", () => {
    expect(getSizeState(9.99, 10, 20)).toBe("bad");
    expect(getSizeState(20.01, 10, 20)).toBe("bad");
  });
});

describe("compressToTarget", () => {
  it("finds a JPEG inside the requested byte range", async () => {
    const canvas = fakeCanvas((quality) => Math.round(8 * 1024 + quality * 8 * 1024));
    const result = await compressToTarget(canvas, 10, 20);

    expect(result.sizeValid).toBe(true);
    expect(result.sizeKB).toBeGreaterThanOrEqual(10);
    expect(result.sizeKB).toBeLessThanOrEqual(20);
    expect(result.blob.type).toBe("image/jpeg");
    expect(result.iterations).toBeGreaterThan(0);
  });

  it("reports an impossible minimum instead of pretending it is valid", async () => {
    const canvas = fakeCanvas(() => 2 * 1024);
    const result = await compressToTarget(canvas, 10, 20);

    expect(result.sizeValid).toBe(false);
    expect(result.sizeKB).toBe(2);
  });

  it("rejects when the browser cannot encode JPEG", async () => {
    const canvas = { toBlob(callback) { callback(null); } };

    await expect(canvasToJpeg(canvas, 0.8)).rejects.toThrow("could not encode");
  });
});

describe("validateImageFile", () => {
  it("accepts an image within the upload limit", () => {
    expect(validateImageFile(new File(["image"], "photo.jpg", { type: "image/jpeg" }))).toBe("");
  });

  it("rejects non-images and oversized images", () => {
    expect(validateImageFile(new File(["text"], "notes.txt", { type: "text/plain" }))).toContain("image");
    const oversized = new File([new Uint8Array(3)], "photo.jpg", { type: "image/jpeg" });
    expect(validateImageFile(oversized, 0.000001)).toContain("larger");
  });
});

describe("rendering helpers", () => {
  it("fits a quarter-turn inside the target canvas", () => {
    expect(getRotatedDrawRect(708, 236, 90)).toEqual({ width: 78.66666666666666, height: 236 });
  });

  it("fills transparent output with an opaque background", () => {
    const context = { fillStyle: "", fillRect() { this.filled = true; } };
    fillOpaqueBackground(context, 20, 10, "#FAFAFA");
    expect(context.fillStyle).toBe("#FAFAFA");
    expect(context.filled).toBe(true);
  });

  it("draws the optional candidate slate", () => {
    const calls = [];
    const context = { fillText: (...args) => calls.push(args), fillRect() {}, fillStyle: "", textAlign: "", textBaseline: "", font: "" };
    drawSlate(context, 350, 350, "Asha Rao", "26/08/2026");
    expect(calls[0][0]).toBe("ASHA RAO");
    expect(calls[1][0]).toBe("DOP: 26/08/2026");
    expect(calls[0][1]).toBe(175);
    expect(calls[1][1]).toBe(175);
    expect(calls[0][2]).toBeCloseTo(26.18);
    expect(calls[1][2]).toBeCloseTo(58.52);
  });
});

describe("processImageInWorker", () => {
  it("reconstructs a JPEG from the worker transfer buffer", async () => {
    const originalWorker = globalThis.Worker;
    globalThis.Worker = class {
      postMessage() { queueMicrotask(() => this.onmessage({ data: { buffer: new Uint8Array([1, 2]).buffer, sizeBytes: 2, sizeKB: 0.002, sizeValid: true, iterations: 1, width: 10, height: 5 } })); }
      terminate() {}
    };
    const result = await processImageInWorker({ bitmap: {}, crop: {}, targetWidth: 10, targetHeight: 5, minKB: 1, maxKB: 2 });
    expect(result.blob.type).toBe("image/jpeg");
    expect(result.width).toBe(10);
    globalThis.Worker = originalWorker;
  });

  it("rejects when the worker reports an error", async () => {
    const originalWorker = globalThis.Worker;
    globalThis.Worker = class {
      postMessage() { queueMicrotask(() => this.onmessage({ data: { error: "worker failed" } })); }
      terminate() {}
    };
    await expect(processImageInWorker({ bitmap: {}, crop: {}, targetWidth: 10, targetHeight: 5, minKB: 1, maxKB: 2 })).rejects.toThrow("worker failed");
    globalThis.Worker = originalWorker;
  });
});
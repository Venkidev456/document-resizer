import { describe, expect, it } from "vitest";
import { getPreset, PRESETS } from "../data/presets";
import { canvasToJpeg, compressToTarget, drawSlate, fillOpaqueBackground, getRotatedDrawRect, getSizeState, processImageInWorker, validateImageFile } from "./processingEngine";

function fakeCanvas(sizeForQuality) {
  return {
    toBlob(callback, type, quality) {
      callback(new Blob([new Uint8Array(sizeForQuality(quality))], { type }));
    },
  };
}

describe("preset data", () => {
  it("contains the supported document presets", () => {
    expect(PRESETS).toHaveLength(13);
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
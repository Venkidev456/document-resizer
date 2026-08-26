import { describe, expect, it } from "vitest";
import { getPreset, PRESETS } from "../data/presets";
import { canvasToJpeg, compressToTarget, getSizeState, validateImageFile } from "./processingEngine";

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
import { describe, expect, it } from "vitest";
import { getNormalizedCropArea } from "./ImageCropper";

describe("getNormalizedCropArea", () => {
  it("returns source coordinates for a cover-scaled frame", () => {
    const crop = getNormalizedCropArea({
      naturalSize: { w: 1000, h: 500 },
      width: 200,
      height: 200,
      pan: { x: 0, y: 0 },
      zoom: 1,
    });

    expect(crop).toEqual({ x: 250, y: 0, width: 500, height: 500 });
  });

  it("clamps a moved crop to the source bounds", () => {
    const crop = getNormalizedCropArea({
      naturalSize: { w: 1000, h: 500 },
      width: 200,
      height: 200,
      pan: { x: 999, y: 0 },
      zoom: 1,
    });

    expect(crop.x).toBe(0);
  });
});
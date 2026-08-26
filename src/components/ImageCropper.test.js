import { describe, expect, it } from "vitest";
import { clampCropPan, getNormalizedCropArea, getPinchTransform } from "./ImageCropper";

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

  it("clamps pan to the displayed image edges", () => {
    const pan = clampCropPan({ naturalSize: { w: 1000, h: 500 }, width: 200, height: 200, pan: { x: 999, y: -999 }, zoom: 1 });
    expect(pan.x).toBe(100);
    expect(pan.y).toBe(0);
  });

  it("scales a pinch gesture and limits zoom to three times", () => {
    const transform = getPinchTransform({
      first: { x: 0, y: 0 },
      second: { x: 400, y: 0 },
      startDistance: 100,
      startCenter: { x: 50, y: 0 },
      startZoom: 1,
      startPan: { x: 5, y: 2 },
    });
    expect(transform.zoom).toBe(3);
    expect(transform.pan).toEqual({ x: 155, y: 2 });
  });
});
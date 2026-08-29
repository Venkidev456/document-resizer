import { describe, expect, it } from "vitest";
import { computeDividerPercent } from "./ComparisonSlider.jsx";

describe("computeDividerPercent", () => {
  it("returns 50 when the rect has no width", () => {
    expect(computeDividerPercent(100, 0, 0)).toBe(50);
  });

  it("computes the percentage across the rect width", () => {
    expect(computeDividerPercent(50, 0, 200)).toBe(25);
    expect(computeDividerPercent(150, 0, 200)).toBe(75);
  });

  it("clamps below the left edge to 0", () => {
    expect(computeDividerPercent(-20, 0, 200)).toBe(0);
  });

  it("clamps beyond the right edge to 100", () => {
    expect(computeDividerPercent(500, 0, 200)).toBe(100);
  });

  it("accounts for a non-zero rect left offset", () => {
    expect(computeDividerPercent(150, 100, 200)).toBe(25);
  });
});

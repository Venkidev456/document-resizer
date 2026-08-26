import { describe, expect, it } from "vitest";
import { getRouteForPath, RESIZER_ROUTES } from "./routes";

describe("resizer routes", () => {
  it("creates a route for every supported preset", () => {
    expect(RESIZER_ROUTES).toHaveLength(13);
    expect(RESIZER_ROUTES[0].path).toBe("/resizer/ssc-cgl-signature/");
  });

  it("resolves routes with or without a trailing slash", () => {
    expect(getRouteForPath("/resizer/upsc-ias-photo/").preset.id).toBe("upsc-ias-photo");
    expect(getRouteForPath("/resizer/upsc-ias-photo").title).toContain("Photograph");
  });

  it("resolves informational pages", () => {
    expect(getRouteForPath("/privacy-policy/")).toMatchObject({ type: "info", title: "Privacy Policy" });
  });

  it("returns null for unknown paths", () => {
    expect(getRouteForPath("/missing-page/")).toBeNull();
  });
});
import { describe, expect, it } from "vitest";
import { getRouteForPath, RESIZER_ROUTES } from "./routes";

describe("resizer routes", () => {
  it("creates a route for every supported preset", () => {
    expect(RESIZER_ROUTES).toHaveLength(85);
    expect(RESIZER_ROUTES[0].path).toBe("/resizer/ssc-cgl-signature/");
  });

  it("gives every route a unique path", () => {
    const paths = RESIZER_ROUTES.map((route) => route.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("resolves routes with or without a trailing slash", () => {
    expect(getRouteForPath("/resizer/upsc-ias-photo/").preset.id).toBe("upsc-ias-photo");
    expect(getRouteForPath("/resizer/upsc-ias-photo").title).toContain("Photograph");
  });

  it("resolves informational pages", () => {
    expect(getRouteForPath("/privacy-policy/")).toMatchObject({ type: "info", title: "Privacy Policy" });
  });

  it("adds SEO metadata to every route", () => {
    const route = getRouteForPath("/resizer/upsc-ias-photo/");
    expect(route.metaDescription).toContain("UPSC IAS / Civil Services");
    expect(route.keywords).toContain("UPSC IAS / Civil Services");
    expect(route.canonicalPath).toBe("/resizer/upsc-ias-photo/");
    expect(route.schema).toMatchObject({ "@context": "https://schema.org" });
  });

  it("adds SEO metadata to informational pages", () => {
    const route = getRouteForPath("/privacy-policy/");
    expect(route.metaDescription).toContain("browser");
    expect(route.keywords).toContain("Privacy Policy");
    expect(route.canonicalPath).toBe("/privacy-policy/");
  });

  it("returns null for unknown paths", () => {
    expect(getRouteForPath("/missing-page/")).toBeNull();
  });
});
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

describe("FAQ route", () => {
  it("resolves the FAQ route", () => {
    const route = getRouteForPath("/faq/");
    expect(route).toBeDefined();
    expect(route.type).toBe("faq");
    expect(route.title).toContain("Frequently");
    expect(route.canonicalPath).toBe("/faq/");
  });

  it("FAQ route has SEO metadata", () => {
    const route = getRouteForPath("/faq/");
    expect(route.metaDescription).toBeTruthy();
    expect(route.keywords).toBeTruthy();
  });

  it("FAQ route has FAQPage schema", () => {
    const route = getRouteForPath("/faq/");
    expect(route.schema["@type"]).toBe("FAQPage");
    expect(route.schema.mainEntity).toBeDefined();
    expect(Array.isArray(route.schema.mainEntity)).toBe(true);
    expect(route.schema.mainEntity.length).toBeGreaterThan(0);
  });

  it("FAQ schema items have correct structure", () => {
    const route = getRouteForPath("/faq/");
    const firstItem = route.schema.mainEntity[0];
    
    expect(firstItem["@type"]).toBe("Question");
    expect(firstItem.name).toBeTruthy();
    expect(firstItem.acceptedAnswer).toBeDefined();
    expect(firstItem.acceptedAnswer.text).toBeTruthy();
  });

  it("resolves FAQ with or without trailing slash", () => {
    const withSlash = getRouteForPath("/faq/");
    const withoutSlash = getRouteForPath("/faq");
    
    expect(withSlash.type).toBe("faq");
    expect(withoutSlash.type).toBe("faq");
  });
});

describe("Guides routes", () => {
  it("resolves the guides list route", () => {
    const route = getRouteForPath("/guides/");
    expect(route).toBeDefined();
    expect(route.type).toBe("guides-list");
    expect(route.title).toContain("Guide");
    expect(route.canonicalPath).toBe("/guides/");
  });

  it("guides list has SEO metadata", () => {
    const route = getRouteForPath("/guides/");
    expect(route.metaDescription).toBeTruthy();
    expect(route.keywords).toBeTruthy();
  });

  it("resolves individual guide routes by slug", () => {
    const slugs = ["getting-started", "exam-prep-tips", "common-mistakes", "mobile-vs-desktop"];
    
    for (const slug of slugs) {
      const route = getRouteForPath(`/guides/${slug}/`);
      expect(route).toBeDefined();
      expect(route.type).toBe("guide");
      expect(route.title).toBeTruthy();
    }
  });

  it("guide detail route has BlogPosting schema", () => {
    const route = getRouteForPath("/guides/getting-started/");
    
    expect(route.schema["@type"]).toBe("BlogPosting");
    expect(route.schema.headline).toBeTruthy();
    expect(route.schema.description).toBeTruthy();
    expect(route.schema.datePublished).toBeTruthy();
  });

  it("guide detail has SEO metadata", () => {
    const route = getRouteForPath("/guides/exam-prep-tips/");
    
    expect(route.metaDescription).toBeTruthy();
    expect(route.keywords).toBeTruthy();
    expect(route.canonicalPath).toContain("/guides/exam-prep-tips/");
  });

  it("returns null for invalid guide slug", () => {
    const route = getRouteForPath("/guides/non-existent-guide/");
    expect(route).toBeNull();
  });

  it("resolves guides with or without trailing slash", () => {
    const withSlash = getRouteForPath("/guides/getting-started/");
    const withoutSlash = getRouteForPath("/guides/getting-started");
    
    expect(withSlash.type).toBe("guide");
    expect(withoutSlash.type).toBe("guide");
  });
});

describe("Search/ExamFinder route", () => {
  it("resolves the search route", () => {
    const route = getRouteForPath("/search/");
    expect(route).toBeDefined();
    expect(route.type).toBe("search");
    expect(route.title).toContain("Search");
    expect(route.canonicalPath).toBe("/search/");
  });

  it("search route has SEO metadata", () => {
    const route = getRouteForPath("/search/");
    expect(route.metaDescription).toBeTruthy();
    expect(route.keywords).toBeTruthy();
  });

  it("search route has SearchResultsPage schema", () => {
    const route = getRouteForPath("/search/");
    expect(route.schema["@type"]).toBe("SearchResultsPage");
  });

  it("resolves search with or without trailing slash", () => {
    const withSlash = getRouteForPath("/search/");
    const withoutSlash = getRouteForPath("/search");
    
    expect(withSlash.type).toBe("search");
    expect(withoutSlash.type).toBe("search");
  });
});

describe("Features route", () => {
  it("resolves the features route", () => {
    const route = getRouteForPath("/features/");
    expect(route).toBeDefined();
    expect(route.type).toBe("features");
    expect(route.title).toContain("Feature");
    expect(route.canonicalPath).toBe("/features/");
  });

  it("features route has SEO metadata", () => {
    const route = getRouteForPath("/features/");
    expect(route.metaDescription).toBeTruthy();
    expect(route.keywords).toBeTruthy();
  });

  it("features route has schema", () => {
    const route = getRouteForPath("/features/");
    expect(route.schema["@type"]).toBeTruthy();
  });

  it("resolves features with or without trailing slash", () => {
    const withSlash = getRouteForPath("/features/");
    const withoutSlash = getRouteForPath("/features");
    
    expect(withSlash.type).toBe("features");
    expect(withoutSlash.type).toBe("features");
  });
});
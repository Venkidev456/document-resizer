import { describe, expect, it } from "vitest";
import {
  getGuideBySlug,
  getAllGuides,
  getGuidesByCategory,
  GUIDES,
  GUIDE_CATEGORIES,
  guideIndex,
} from "./guides";

describe("guides data", () => {
  it("has GUIDES array with at least 4 guides", () => {
    expect(Array.isArray(GUIDES)).toBe(true);
    expect(GUIDES.length).toBeGreaterThanOrEqual(4);
  });

  it("every guide has required properties", () => {
    for (const guide of GUIDES) {
      expect(guide.id).toBeTruthy();
      expect(guide.slug).toBeTruthy();
      expect(guide.title).toBeTruthy();
      expect(guide.excerpt).toBeTruthy();
      expect(guide.description).toBeTruthy();
      expect(guide.content).toBeTruthy();
      expect(guide.keywords).toBeTruthy();
      expect(guide.readTime).toBeGreaterThan(0);
      expect(guide.date).toBeTruthy();
      expect(guide.author).toBeTruthy();
      expect(guide.category).toBeTruthy();
    }
  });

  it("every guide has unique slug", () => {
    const slugs = GUIDES.map((guide) => guide.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every guide has unique id", () => {
    const ids = GUIDES.map((guide) => guide.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every guide slug matches id", () => {
    for (const guide of GUIDES) {
      expect(guide.slug).toBe(guide.id);
    }
  });

  it("has GUIDE_CATEGORIES array", () => {
    expect(Array.isArray(GUIDE_CATEGORIES)).toBe(true);
    expect(GUIDE_CATEGORIES.length).toBeGreaterThan(0);
  });

  it("all guide categories are strings", () => {
    for (const category of GUIDE_CATEGORIES) {
      expect(typeof category).toBe("string");
      expect(category).toBeTruthy();
    }
  });
});

describe("guideIndex", () => {
  it("is a map of slug to guide", () => {
    expect(typeof guideIndex).toBe("object");
    expect(guideIndex).not.toBeNull();
  });

  it("contains all guides indexed by slug", () => {
    for (const guide of GUIDES) {
      expect(guideIndex[guide.slug]).toEqual(guide);
    }
  });

  it("has correct number of entries", () => {
    const keys = Object.keys(guideIndex);
    expect(keys.length).toBe(GUIDES.length);
  });
});

describe("getGuideBySlug", () => {
  it("returns a guide for valid slug", () => {
    const guide = getGuideBySlug("getting-started");
    expect(guide).toBeDefined();
    expect(guide.slug).toBe("getting-started");
  });

  it("returns correct guide object", () => {
    const guide = getGuideBySlug("exam-prep-tips");
    expect(guide.title).toContain("Exam") || expect(guide.title).toContain("Prep");
    expect(guide.content).toBeTruthy();
    expect(guide.keywords).toBeTruthy();
  });

  it("returns null for invalid slug", () => {
    const guide = getGuideBySlug("non-existent-guide");
    expect(guide).toBeNull();
  });

  it("returns null for empty slug", () => {
    const guide = getGuideBySlug("");
    expect(guide).toBeNull();
  });

  it("returns null for null slug", () => {
    const guide = getGuideBySlug(null);
    expect(guide).toBeNull();
  });

  it("is case-sensitive", () => {
    const guide = getGuideBySlug("Getting-Started");
    expect(guide).toBeNull();
  });
});

describe("getAllGuides", () => {
  it("returns an array of all guides", () => {
    const guides = getAllGuides();
    expect(Array.isArray(guides)).toBe(true);
    expect(guides.length).toBe(GUIDES.length);
  });

  it("returns guides with all properties intact", () => {
    const guides = getAllGuides();
    const firstGuide = guides[0];
    
    expect(firstGuide.id).toBeTruthy();
    expect(firstGuide.slug).toBeTruthy();
    expect(firstGuide.title).toBeTruthy();
    expect(firstGuide.content).toBeTruthy();
  });

  it("returns the same array reference", () => {
    const guides1 = getAllGuides();
    const guides2 = getAllGuides();
    
    expect(guides1).toBe(guides2); // Same array reference
    expect(guides1).toEqual(guides2); // Same content
  });

  it("does not modify original GUIDES array", () => {
    const originalLength = GUIDES.length;
    getAllGuides();
    
    expect(GUIDES.length).toBe(originalLength);
  });
});

describe("getGuidesByCategory", () => {
  it("returns guides for valid category", () => {
    const category = GUIDE_CATEGORIES[0];
    const guides = getGuidesByCategory(category);
    
    expect(Array.isArray(guides)).toBe(true);
    expect(guides.length).toBeGreaterThan(0);
  });

  it("all returned guides have matching category", () => {
    const category = GUIDE_CATEGORIES[0];
    const guides = getGuidesByCategory(category);
    
    for (const guide of guides) {
      expect(guide.category).toBe(category);
    }
  });

  it("returns empty array for invalid category", () => {
    const guides = getGuidesByCategory("invalid-category");
    expect(Array.isArray(guides)).toBe(true);
    expect(guides.length).toBe(0);
  });

  it("returns empty array for empty category string", () => {
    const guides = getGuidesByCategory("");
    expect(Array.isArray(guides)).toBe(true);
  });

  it("is case-sensitive", () => {
    const category = GUIDE_CATEGORIES[0];
    const guidesLower = getGuidesByCategory(category.toLowerCase());
    const guidesOriginal = getGuidesByCategory(category);
    
    if (category !== category.toLowerCase()) {
      expect(guidesLower.length).not.toBe(guidesOriginal.length);
    }
  });

  it("returns different guides for different categories", () => {
    if (GUIDE_CATEGORIES.length >= 2) {
      const guides1 = getGuidesByCategory(GUIDE_CATEGORIES[0]);
      const guides2 = getGuidesByCategory(GUIDE_CATEGORIES[1]);
      
      // If both categories have guides, they should be different
      if (guides1.length > 0 && guides2.length > 0) {
        expect(guides1[0].slug).not.toBe(guides2[0].slug);
      }
    }
  });
});

describe("guide content structure", () => {
  it("guide content is a string", () => {
    for (const guide of GUIDES) {
      expect(typeof guide.content).toBe("string");
      expect(guide.content.length).toBeGreaterThan(0);
    }
  });

  it("guide excerpt is shorter than description", () => {
    for (const guide of GUIDES) {
      expect(guide.excerpt.length).toBeLessThan(guide.description.length);
    }
  });

  it("guide keywords are comma-separated", () => {
    for (const guide of GUIDES) {
      const keywords = guide.keywords.split(",").map((k) => k.trim());
      expect(keywords.length).toBeGreaterThan(0);
      
      for (const keyword of keywords) {
        expect(keyword).toBeTruthy();
      }
    }
  });

  it("guide read time is reasonable", () => {
    for (const guide of GUIDES) {
      expect(guide.readTime).toBeGreaterThanOrEqual(1);
      expect(guide.readTime).toBeLessThanOrEqual(30); // No guide longer than 30 mins
    }
  });

  it("guide dates are valid", () => {
    for (const guide of GUIDES) {
      const date = new Date(guide.date);
      expect(date.getTime()).toBeGreaterThan(0); // Valid date
      expect(date.getTime()).toBeLessThanOrEqual(Date.now()); // Not in future
    }
  });

  it("guide categories match GUIDE_CATEGORIES", () => {
    for (const guide of GUIDES) {
      expect(GUIDE_CATEGORIES).toContain(guide.category);
    }
  });
});

describe("specific guides", () => {
  it("has 'getting-started' guide", () => {
    const guide = getGuideBySlug("getting-started");
    expect(guide).toBeDefined();
    expect(guide.title).toContain("Getting") || expect(guide.title).toContain("Started");
  });

  it("has 'exam-prep-tips' guide", () => {
    const guide = getGuideBySlug("exam-prep-tips");
    expect(guide).toBeDefined();
    expect(guide.title).toContain("Exam") || expect(guide.title).toContain("Prep");
  });

  it("has 'common-mistakes' guide", () => {
    const guide = getGuideBySlug("common-mistakes");
    expect(guide).toBeDefined();
    expect(guide.title).toContain("Mistake") || expect(guide.title).toContain("Common");
  });

  it("has 'mobile-vs-desktop' guide", () => {
    const guide = getGuideBySlug("mobile-vs-desktop");
    expect(guide).toBeDefined();
    expect(guide.title).toContain("Mobile") || expect(guide.title).toContain("Desktop");
  });
});

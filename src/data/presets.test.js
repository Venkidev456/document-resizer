import { describe, expect, it } from "vitest";
import { CATEGORIES, PRESETS, getPresetGroups, getSiblingPresets, inferDocType } from "./presets";

describe("inferDocType", () => {
  it("classifies plain photo documents as photo", () => {
    expect(inferDocType("Passport Photo")).toBe("photo");
    expect(inferDocType("Postcard Photo")).toBe("photo");
  });

  it("classifies signature documents as signature", () => {
    expect(inferDocType("Signature")).toBe("signature");
    expect(inferDocType("Signature / Left Thumb")).toBe("signature");
  });

  it("classifies thumb-only documents as thumb", () => {
    expect(inferDocType("Left Thumb Impression")).toBe("thumb");
  });
});

describe("getPresetGroups", () => {
  it("groups every preset under one of the known categories", () => {
    const groups = getPresetGroups();
    const total = groups.reduce(
      (sum, group) => sum + group.exams.reduce((examSum, exam) => examSum + exam.items.length, 0),
      0
    );
    expect(total).toBe(PRESETS.length);
    for (const group of groups) expect(CATEGORIES).toContain(group.category);
  });

  it("filters groups by a search query across exam, document, and authority", () => {
    const groups = getPresetGroups(PRESETS, "ssc cgl");
    const ids = groups.flatMap((group) => group.exams.flatMap((exam) => exam.items.map((item) => item.id)));
    expect(ids).toContain("ssc-cgl-signature");
    expect(ids).not.toContain("upsc-ias-photo");
  });

  it("returns no groups for a query that matches nothing", () => {
    expect(getPresetGroups(PRESETS, "not-a-real-exam-xyz")).toHaveLength(0);
  });
});

describe("getSiblingPresets", () => {
  it("returns every document type sharing the same exam", () => {
    const preset = PRESETS.find((item) => item.id === "ssc-gd-photo");
    const siblings = getSiblingPresets(preset).map((item) => item.id);
    expect(siblings).toEqual(expect.arrayContaining(["ssc-gd-photo", "ssc-gd-signature"]));
  });

  it("returns an empty array for a missing preset", () => {
    expect(getSiblingPresets(null)).toEqual([]);
  });
});

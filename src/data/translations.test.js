import { describe, expect, it } from "vitest";
import { getCopy, getStoredLanguage, LANGUAGES } from "./translations.js";

const REQUIRED_KEYS = [
  "language",
  "lede",
  "select",
  "adjust",
  "download",
  "drop",
  "release",
  "uploadHint",
  "process",
  "processing",
];

describe("workflow translations", () => {
  it("provides every primary workflow label for each advertised language", () => {
    for (const language of LANGUAGES) {
      const copy = getCopy(language.id);
      for (const key of REQUIRED_KEYS) {
        expect(copy[key], `${language.id}.${key}`).toBeTruthy();
      }
    }
  });

  it("falls back to English when no browser language preference exists", () => {
    expect(getStoredLanguage()).toBe("en");
  });
});
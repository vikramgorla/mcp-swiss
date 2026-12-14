import { describe, it, expect } from "vitest";
import { CKAN_BASE, ellipsize, localizedText } from "../../src/utils/ckan.js";

describe("CKAN_BASE", () => {
  it("points at the ckan.opendata.swiss host (opendata.swiss/api rejects scripted clients)", () => {
    expect(CKAN_BASE).toBe("https://ckan.opendata.swiss/api/3/action");
  });
});

describe("localizedText", () => {
  it("returns plain strings unchanged, without trimming", () => {
    expect(localizedText("  Bevölkerung ")).toBe("  Bevölkerung ");
  });

  it("prefers English, then German, French, Italian", () => {
    expect(localizedText({ de: "Bevölkerung", en: "Population" })).toBe("Population");
    expect(localizedText({ fr: "Population FR", de: "Bevölkerung" })).toBe("Bevölkerung");
    expect(localizedText({ it: "Popolazione", fr: "Population FR" })).toBe("Population FR");
    expect(localizedText({ rm: "Populaziun", it: "Popolazione" })).toBe("Popolazione");
  });

  it("skips empty preferred languages and falls back to the first value", () => {
    expect(localizedText({ en: "", de: "Bevölkerung" })).toBe("Bevölkerung");
    expect(localizedText({ rm: "Populaziun" })).toBe("Populaziun");
  });

  it("returns an empty string for missing or empty values", () => {
    expect(localizedText(undefined)).toBe("");
    expect(localizedText("")).toBe("");
    expect(localizedText({})).toBe("");
  });
});

describe("ellipsize", () => {
  it("leaves text at or under the limit alone", () => {
    expect(ellipsize("abcde", 5)).toBe("abcde");
    expect(ellipsize("", 5)).toBe("");
  });

  it("cuts longer text to exactly the limit, ending in three dots", () => {
    const out = ellipsize("abcdefghij", 8);
    expect(out).toBe("abcde...");
    expect(out).toHaveLength(8);
  });
});

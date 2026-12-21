/**
 * Live tests against the BAFU drought warning map on data.geo.admin.ch and the
 * swisstopo SearchServer. Levels change weekly, so only shapes and ranges are
 * checked.
 */
import { describe, it, expect } from "vitest";
import { handleDroughtDanger } from "../../src/modules/droughtdanger.js";

const call = async (args: Record<string, unknown>) => {
  const raw = await handleDroughtDanger("get_drought_danger", args);
  expect(raw.length).toBeLessThan(50000);
  return JSON.parse(raw);
};

describe("get_drought_danger (live)", () => {
  it("answers for a town with a level and a label", async () => {
    const result = await call({ location: "Sion" });
    expect(result.place).toMatch(/Sion/);
    expect(typeof result.region.name).toBe("string");
    expect([1, 2, 3, 4, 5]).toContain(result.danger.level);
    expect(typeof result.danger.label).toBe("string");
    expect(result.issued).toMatch(/^\d{4}-\d{2}-\d{2}/);
  }, 70000);

  it("answers for coordinates and for a region name", async () => {
    const byPoint = await call({ lat: 46.948, lon: 7.4474, language: "de" });
    expect(byPoint.region.name).toBe("Berner Mittelland");
    const byName = await call({ location: "Sottoceneri" });
    expect(byName.region.name).toBe("Sottoceneri");
  }, 70000);

  it("summarises the whole country", async () => {
    const result = await call({});
    const total = Object.values(result.regions_by_level as Record<string, number>).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(30);
    expect(Array.isArray(result.raised)).toBe(true);
  }, 70000);
});

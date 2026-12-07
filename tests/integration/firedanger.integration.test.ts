/**
 * Live tests against the BAFU forest fire layers on data.geo.admin.ch and the
 * swisstopo SearchServer. Danger levels change daily, so only shapes and
 * ranges are checked.
 */
import { describe, it, expect } from "vitest";
import { handleFireDanger } from "../../src/modules/firedanger.js";

const call = async (args: Record<string, unknown>) => {
  const raw = await handleFireDanger("get_fire_danger", args);
  expect(raw.length).toBeLessThan(50000);
  return JSON.parse(raw);
};

describe("get_fire_danger (live)", () => {
  it("answers for a town with a danger level and the cantonal measures", async () => {
    const result = await call({ location: "Locarno" });
    expect(result.place).toMatch(/Locarno/);
    expect(result.region.canton).toBe("TI");
    expect(result.danger.level).toBeGreaterThanOrEqual(1);
    expect(result.danger.level).toBeLessThanOrEqual(5);
    expect(typeof result.danger.label).toBe("string");
    expect(typeof result.fire_measures.in_force).toBe("boolean");
  }, 70000);

  it("answers for a postcode and for coordinates", async () => {
    const byPostcode = await call({ location: "3920", language: "de" });
    expect(byPostcode.region.canton).toBe("VS");
    const byPoint = await call({ lat: 46.948, lon: 7.4474 });
    expect(byPoint.region.canton).toBe("BE");
  }, 70000);

  it("lists every region of a canton", async () => {
    const result = await call({ canton: "GR" });
    expect(result.regions.length).toBeGreaterThan(5);
    expect(result.regions.every((r: { canton: string }) => r.canton === "GR")).toBe(true);
  }, 70000);

  it("summarises the whole country", async () => {
    const result = await call({});
    const total = Object.values(result.regions_by_level as Record<string, number>).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(100);
    expect(Array.isArray(result.raised_or_restricted)).toBe(true);
  }, 70000);
});

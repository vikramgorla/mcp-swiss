/**
 * Live tests against MeteoSwiss's climate station files (data.geo.admin.ch,
 * ch.meteoschweiz.ogd-nbcn), the MeteoSwiss forecast points and the swisstopo
 * height service. Recent months change every month, so only the fixed
 * 1991-2020 normals and the shape of the rest are checked.
 */
import { describe, it, expect } from "vitest";
import { handleClimate } from "../../src/modules/climate.js";

const call = async (args: Record<string, unknown>) => {
  const raw = await handleClimate("get_climate_normals", args);
  expect(raw.length).toBeLessThan(50000);
  return JSON.parse(raw);
};

describe("get_climate_normals (live)", () => {
  it("gives Zürich / Fluntern's 1991-2020 normals and recent months", async () => {
    const result = await call({ location: "SMA" });
    expect(result.station.name).toMatch(/Zürich/);
    expect(result.normals).toHaveLength(12);
    // MeteoSwiss norm 1991-2020 at Fluntern: July about 19 °C, year about 9.9 °C.
    expect(result.normals[6].mean_temp_c).toBeGreaterThan(18);
    expect(result.normals[6].mean_temp_c).toBeLessThan(20);
    expect(result.year.rain_mm).toBeGreaterThan(900);
    expect(result.recent.length).toBeGreaterThan(0);
    expect(result.recent[0].month).toMatch(/^\d{4}-\d{2}$/);
    expect(typeof result.recent[0].temp_vs_normal_c).toBe("number");
  }, 70000);

  it("picks a valley station for a valley town, not a nearer summit", async () => {
    const result = await call({ location: "Interlaken", month: 1, recent: 1 });
    expect(result.place).toMatch(/Interlaken/);
    expect(result.station.abbr).toBe("MER");
    expect(result.normals).toHaveLength(1);
  }, 70000);

  it("answers for coordinates", async () => {
    const result = await call({ lat: 46.0037, lon: 8.9511, month: 8, recent: 0 });
    expect(result.station.abbr).toBe("LUG");
    expect(result.normals[0].mean_temp_c).toBeGreaterThan(20);
  }, 70000);
});

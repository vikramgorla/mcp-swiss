/**
 * Live tests against the BAFU flood danger map on hydrodaten.admin.ch and the
 * swisstopo SearchServer. Levels change with the weather, so only shapes and
 * ranges are checked.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { handleFloodDanger } from "../../src/modules/flooddanger.js";
import { httpFetch } from "../../src/utils/http.js";

// TEMPORARY diagnostic for CI: report how the source answers this runner.
beforeAll(async () => {
  const t0 = Date.now();
  try {
    const r = await httpFetch("https://www.hydrodaten.admin.ch/web-hydro-maps/hydro_sensor_warn_level.geojson", { rawStatus: true, retries: 0 });
    const body = await r.text();
    console.error(`DIAG status=${r.status} type=${r.headers.get("content-type")} server=${r.headers.get("server")} len=${body.length} ms=${Date.now() - t0} head=${JSON.stringify(body.slice(0, 160))}`);
  } catch (e) {
    console.error(`DIAG error after ${Date.now() - t0} ms: ${e instanceof Error ? `${e.name}: ${e.message} cause=${String((e as { cause?: unknown }).cause)}` : String(e)}`);
  }
}, 70000);

const call = async (args: Record<string, unknown>) => {
  const raw = await handleFloodDanger("get_flood_danger", args);
  expect(raw.length).toBeLessThan(50000);
  return JSON.parse(raw);
};

const inRange = (level: number | null) => level === null || (level >= 1 && level <= 5);

describe("get_flood_danger (live)", () => {
  it("summarises the whole country", async () => {
    const r = await call({});
    const total = Object.values(r.stations_by_level as Record<string, number>).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(100);
    expect(inRange(r.highest_level)).toBe(true);
    expect(Array.isArray(r.raised)).toBe(true);
  }, 70000);

  it("answers for the Aare in Bern by station id and by name", async () => {
    const byId = await call({ station: "2135" });
    expect(byId.station).toMatch(/Aare - Bern/);
    expect(inRange(byId.danger_level)).toBe(true);
    expect(byId.thresholds.level_2_from).toMatch(/m³\/s/);
    const byName = await call({ location: "Aare Bern" });
    expect(byName.stations.some((s: { id: string }) => s.id === "2135")).toBe(true);
  }, 70000);

  it("finds a lake by its English name and gauges near a town", async () => {
    const lake = await call({ location: "Lake Geneva" });
    expect(lake.stations[0].kind).toBe("lake");
    const town = await call({ location: "Winterthur" });
    expect(town.stations.length).toBeGreaterThan(0);
    expect(town.stations[0].distance_km).toBeLessThanOrEqual(15);
  }, 70000);
});

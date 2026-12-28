import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import {
  climateTools,
  handleClimate,
  monthlyNormals,
  nearestStation,
  resetClimateCache,
  stationByName,
  toMonthRows,
  toStations,
} from "../../src/modules/climate.js";
import { resetForecastCache } from "../../src/modules/forecast.js";
import { parseCsv } from "../../src/utils/csv.js";
import { berMonthlyCsv, forecastPointsCsv, stationsCsv } from "../fixtures/climate.js";

/** Serves the station list, Bern's monthly file, the forecast points, the height service and SearchServer. */
function mockFetch(opts: { height?: number | "fail"; search?: unknown; points?: string } = {}) {
  const urls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation((url: string) => {
      urls.push(url);
      const text = (body: string) => {
        const buf = Buffer.from(body, "latin1");
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: "OK",
          arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
          text: async () => body,
        });
      };
      const json = (data: unknown) =>
        Promise.resolve({ ok: true, status: 200, statusText: "OK", json: () => Promise.resolve(data) });
      if (url.includes("ogd-nbcn_meta_stations")) return text(stationsCsv);
      if (url.includes("_m.csv")) return text(berMonthlyCsv);
      if (url.includes("ogd-local-forecasting_meta_point")) return text(opts.points ?? forecastPointsCsv);
      if (url.includes("services/height")) {
        if (opts.height === "fail") return Promise.reject(new Error("fetch failed"));
        return json({ height: String(opts.height ?? 560) });
      }
      if (url.includes("SearchServer")) return json(opts.search ?? { results: [] });
      return Promise.reject(new Error(`unexpected ${url}`));
    })
  );
  return urls;
}

beforeEach(() => {
  resetClimateCache();
  resetForecastCache();
});
afterEach(() => vi.unstubAllGlobals());

const call = async (args: Record<string, unknown>) => {
  const raw = await handleClimate("get_climate_normals", args);
  expect(raw.length).toBeLessThan(50000);
  return JSON.parse(raw);
};

const stations = toStations(parseCsv(stationsCsv, { delimiter: ";", trim: true }));
const berRows = toMonthRows(parseCsv(berMonthlyCsv, { delimiter: ";", trim: true }));

describe("climateTools", () => {
  it("defines get_climate_normals with a short description and the expected parameters", () => {
    expect(climateTools).toHaveLength(1);
    const tool = climateTools[0];
    expect(tool.name).toBe("get_climate_normals");
    expect(tool.description.length).toBeLessThanOrEqual(300);
    expect(tool.description).toMatch(/1991-2020/);
    expect(Object.keys(tool.inputSchema.properties)).toEqual(["location", "lat", "lon", "month", "recent"]);
  });

  it("rejects another tool name and missing or half arguments", async () => {
    await expect(handleClimate("get_weather", {})).rejects.toThrow(/Unknown climate tool/);
    await expect(call({})).rejects.toThrow(/Give a location/);
    await expect(call({ lat: 46.9 })).rejects.toThrow(/both lat and lon/);
    mockFetch();
    await expect(call({ location: "BER", month: 13 })).rejects.toThrow(/month must be a whole number from 1 to 12/);
    await expect(call({ location: "BER", recent: 30 })).rejects.toThrow(/recent must be/);
  });
});

describe("normals", () => {
  it("averages 1991-2020 to MeteoSwiss's own norm (value minus the file's deviation)", () => {
    const normals = monthlyNormals(berRows);
    expect(normals).toHaveLength(12);
    // Bern's official 1991-2020 norm: January 0.2 °C, July 18.8 °C.
    expect(normals[0].mean_temp_c).toBe(0.2);
    expect(normals[6].mean_temp_c).toBe(18.8);
    for (const r of berRows.filter((r) => r.year === 2026 && r.values.temp !== null && r.values.tempDeviation !== null)) {
      const derived = Math.round(((r.values.temp as number) - (r.values.tempDeviation as number)) * 10) / 10;
      expect(Math.abs(derived - (normals[r.month - 1].mean_temp_c as number))).toBeLessThanOrEqual(0.1);
    }
    expect(normals[6].high_c).toBeGreaterThan(normals[6].low_c as number);
    expect(normals[0].sunshine_hours).toBeGreaterThan(0);
  });

  it("gives no average for a month with too few years in the period", () => {
    const sparse = berRows.filter((r) => !(r.month === 3 && r.year < 2000));
    expect(monthlyNormals(sparse)[2].mean_temp_c).toBeNull();
    expect(monthlyNormals(sparse)[3].mean_temp_c).not.toBeNull();
  });

  it("rejects a station file without the temperature and rain columns", () => {
    expect(() => toMonthRows([{ station_abbr: "BER", reference_timestamp: "01.01.2026 00:00", x: "1" }])).toThrow(
      /changed the climate station file format/
    );
  });
});

describe("station choice", () => {
  it("matches a station code, its full name or one part of a two-part name", () => {
    expect(stationByName(stations, "sma")?.abbr).toBe("SMA");
    expect(stationByName(stations, "Zurich / Fluntern")?.abbr).toBe("SMA");
    expect(stationByName(stations, "Zürich")?.abbr).toBe("SMA");
    expect(stationByName(stations, "Grachen")?.abbr).toBe("GRC");
    expect(stationByName(stations, "Thun")).toBeUndefined();
  });

  it("counts altitude difference as distance, so a valley town does not get a summit station", () => {
    // Interlaken (570 m): Jungfraujoch is nearer than Meiringen but 3,000 m higher.
    const e = 2632181;
    const n = 1170424;
    expect(nearestStation(stations, e, n).station.abbr).toBe("JUN");
    const pick = nearestStation(stations, e, n, 570);
    expect(pick.station.abbr).toBe("MER");
    expect(pick.km).toBeCloseTo(24.3, 0);
  });
});

describe("get_climate_normals", () => {
  it("answers for a station code with all months, the year and recent months against normal", async () => {
    const urls = mockFetch();
    const result = await call({ location: "BER" });
    expect(result.station).toEqual({ abbr: "BER", name: "Bern / Zollikofen", canton: "BE", altitude_m: 553 });
    expect(result.period).toBe("1991-2020");
    expect(result.normals).toHaveLength(12);
    expect(result.year.mean_temp_c).toBeCloseTo(9.3, 0);
    expect(result.year.rain_mm).toBeGreaterThan(900);
    expect(result.recent).toHaveLength(6);
    expect(result.recent[0].month).toBe("2026-11");
    expect(result.recent[0]).toEqual({
      month: "2026-11",
      mean_temp_c: 5.6,
      temp_vs_normal_c: 1.4,
      rain_mm: 142.9,
      rain_percent_of_normal: 186,
      sunshine_hours: 47,
      sunshine_percent_of_normal: 71,
    });
    expect(result.data_until).toBe("2026-11");
    expect(result.source.provider).toMatch(/MeteoSwiss/);
    expect(urls.some((u) => u.endsWith("/ber/ogd-nbcn_ber_m.csv"))).toBe(true);
    expect(urls.some((u) => u.includes("SearchServer") || u.includes("height"))).toBe(false);
  });

  it("narrows to one month and lists that month in past years", async () => {
    mockFetch();
    const result = await call({ location: "Bern / Zollikofen", month: 7, recent: 2 });
    expect(result.normals).toEqual([expect.objectContaining({ month: 7, name: "July", mean_temp_c: 18.8 })]);
    expect(result.year).toBeUndefined();
    expect(result.recent.map((r: { month: string }) => r.month)).toEqual(["2026-07", "2020-07"]);
  });

  it("leaves out recent months with recent 0", async () => {
    mockFetch();
    expect((await call({ location: "BER", recent: 0 })).recent).toBeUndefined();
  });

  it("finds a town through the MeteoSwiss forecast points and notes a distant station", async () => {
    const urls = mockFetch();
    const result = await call({ location: "Interlaken", month: 1 });
    expect(result.place).toBe("3800 Interlaken");
    expect(result.place_altitude_m).toBe(570);
    expect(result.station.abbr).toBe("MER");
    expect(result.station.distance_km).toBeCloseTo(24.3, 0);
    expect(result.note).toMatch(/24\.3 km away at 589 m/);
    expect(urls.some((u) => u.includes("SearchServer"))).toBe(false);
  });

  it("falls back to swisstopo search and the height service for other places", async () => {
    const urls = mockFetch({
      height: 1050,
      search: { fuzzy: "true", results: [{ attrs: { label: "<b>Grindelwald (BE)</b>", x: 1163000, y: 2645000 } }] },
    });
    const result = await call({ location: "Grindelwaldd", recent: 0 });
    expect(result.place).toBe("Grindelwald (BE)");
    expect(result.place_altitude_m).toBe(1050);
    expect(result.station.abbr).toBe("MER");
    expect(result.note).toMatch(/closest place found/);
    expect(urls.some((u) => u.includes("services/height") && u.includes("sr=2056"))).toBe(true);
  });

  it("still answers by distance alone when the height service fails", async () => {
    mockFetch({ height: "fail" });
    const result = await call({ lat: 46.948, lon: 7.4474, recent: 0 });
    expect(result.station.abbr).toBe("BER");
    expect(result.place_altitude_m).toBeUndefined();
    expect(result.station.distance_km).toBeLessThan(10);
  });

  it("rejects a point outside Switzerland and an unknown place", async () => {
    mockFetch();
    await expect(call({ lat: 48.8566, lon: 2.3522 })).rejects.toThrow(/not in Switzerland/);
    await expect(call({ location: "Atlantis" })).rejects.toThrow(/No Swiss place found for "Atlantis"/);
  });
});

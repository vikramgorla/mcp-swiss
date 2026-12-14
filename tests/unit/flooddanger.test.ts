import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import {
  handleFloodDanger,
  floodDangerTools,
  resetFloodDangerCache,
  matchStations,
  toStations,
} from "../../src/modules/flooddanger.js";
import { stationsLayer, searchWinterthur, searchZermatt, searchEmpty } from "../fixtures/flooddanger.js";

/** The live layer with one gauge raised to a given level, as during a flood. */
function withRaised(key: string, icon: string) {
  return {
    features: stationsLayer.features.map((f) =>
      f.properties.key === key ? { ...f, properties: { ...f.properties, icon } } : f
    ),
  };
}

function mockFetch(opts: { layer?: unknown; search?: unknown } = {}) {
  const urls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation((url: string) => {
      urls.push(url);
      const data = url.includes("SearchServer") ? (opts.search ?? searchWinterthur) : (opts.layer ?? stationsLayer);
      return Promise.resolve({ ok: true, status: 200, statusText: "OK", json: () => Promise.resolve(data) });
    })
  );
  return urls;
}

beforeEach(() => resetFloodDangerCache());
afterEach(() => vi.unstubAllGlobals());

const call = async (args: Record<string, unknown>) => JSON.parse(await handleFloodDanger("get_flood_danger", args));

describe("floodDangerTools", () => {
  it("defines get_flood_danger with a short description and two optional parameters", () => {
    expect(floodDangerTools).toHaveLength(1);
    const tool = floodDangerTools[0];
    expect(tool.name).toBe("get_flood_danger");
    expect(tool.description.length).toBeLessThanOrEqual(300);
    expect(tool.description).toMatch(/flood/i);
    expect(tool.description).toMatch(/get_water_level/);
    expect(Object.keys(tool.inputSchema.properties)).toEqual(["location", "station"]);
  });
});

describe("toStations", () => {
  it("reads the level from the map icon and flags gauges without one", () => {
    const stations = toStations(stationsLayer);
    expect(stations).toHaveLength(9);
    const bern = stations.find((s) => s.id === "2135");
    expect(bern).toMatchObject({ name: "Aare - Bern, Schönau", water: "Aare", kind: "river", level: 1, status: "ok" });
    expect(stations.find((s) => s.id === "2269")).toMatchObject({ level: null, status: "no_current_data" });
    expect(stations.find((s) => s.name.startsWith("Berninabach"))).toMatchObject({ level: null, status: "no_danger_levels" });
    expect(toStations(withRaised("2135", "river_level_4")).find((s) => s.id === "2135")?.level).toBe(4);
  });

  it("explains a changed upstream format instead of crashing", () => {
    expect(() => toStations({} as never)).toThrow(/changed the flood danger data format/);
  });
});

describe("matchStations", () => {
  const stations = toStations(stationsLayer);
  const ids = (q: string) => matchStations(stations, q).map((s) => s.id).sort();

  it("matches rivers, lakes and towns by word start, ignoring accents and case", () => {
    expect(ids("Aare")).toEqual(["2030", "2135"]);
    expect(ids("aare bern")).toEqual(["2135"]);
    expect(ids("Thunersee")).toEqual(["2093"]);
    expect(ids("toss")).toEqual(["2132"]);
  });

  it("understands English and other-language names for rivers and lakes", () => {
    expect(ids("Rhine in Basel")).toEqual(["2289"]);
    expect(ids("Lake Geneva")).toEqual(["2027"]);
    expect(ids("Genfersee")).toEqual(["2027"]);
    expect(ids("flood danger river Thur")).toEqual(["2044"]);
  });

  it("does not match words in the middle of a name", () => {
    expect(ids("are")).toEqual([]);
  });
});

describe("get_flood_danger", () => {
  it("gives one station by id with measurement, thresholds and the level label", async () => {
    mockFetch();
    const r = await call({ station: "2135" });
    expect(r).toMatchObject({ id: "2135", station: "Aare - Bern, Schönau", water: "Aare", danger_level: 1, danger: "no or minor danger" });
    expect(r.measured).toEqual({ value: 92, unit: "m³/s", at: "2026-12-14T06:40:00.000+01:00" });
    expect(r.thresholds).toEqual({
      level_2_from: "360 m³/s",
      level_3_from: "430 m³/s",
      level_4_from: "500 m³/s",
      level_5_from: "560 m³/s",
    });
    expect(r.source.provider).toContain("BAFU");
  });

  it("accepts a numeric station id", async () => {
    mockFetch();
    expect((await call({ station: 2289 })).station).toBe("Rhein - Basel, Rheinhalle");
  });

  it("explains an unknown station id", async () => {
    mockFetch();
    await expect(call({ station: "9999" })).rejects.toThrow(/No flood danger levels for station "9999".*list_hydro_stations/);
  });

  it("lists every gauge on a named river, highest danger first, without geocoding", async () => {
    const urls = mockFetch({ layer: withRaised("2030", "river_level_3") });
    const r = await call({ location: "Aare" });
    expect(r.matches).toBe(2);
    expect(r.highest_level).toBe(3);
    expect(r.stations.map((s: { id: string }) => s.id)).toEqual(["2030", "2135"]);
    expect(r.stations[0].danger).toBe("considerable danger");
    expect(urls.some((u) => u.includes("SearchServer"))).toBe(false);
  });

  it("uses the lake level unit for lakes", async () => {
    mockFetch();
    const r = await call({ location: "Thunersee" });
    expect(r.stations[0].kind).toBe("lake");
    expect(r.stations[0].measured.unit).toBe("m ü.M.");
  });

  it("explains a gauge without current data and passes on the station notice", async () => {
    mockFetch();
    const r = await call({ location: "Lonza" });
    expect(r.highest_level).toBeNull();
    expect(r.stations[0].danger_level).toBeNull();
    expect(r.stations[0].note).toMatch(/No current measurement/);
    expect(r.stations[0].station_notice).toMatch(/Bergsturz/);
  });

  it("falls back to gauges near a town when none is named after it", async () => {
    const urls = mockFetch({ search: searchWinterthur });
    const r = await call({ location: "Winterthur" });
    expect(r.place).toBe("Winterthur (ZH)");
    expect(r.stations[0].id).toBe("2132");
    expect(r.stations[0].distance_km).toBeGreaterThan(0);
    expect(r.stations[0].distance_km).toBeLessThanOrEqual(15);
    expect(r.note).toMatch(/within 15 km/);
    expect(urls.some((u) => u.includes("sr=2056") && u.includes("searchText=Winterthur"))).toBe(true);
  });

  it("says when no gauge is near the place", async () => {
    mockFetch({ search: searchZermatt });
    await expect(call({ location: "3920" })).rejects.toThrow(/No flood gauge within 15 km of 3920 - Zermatt/);
  });

  it("says when the place is unknown", async () => {
    mockFetch({ search: searchEmpty });
    await expect(call({ location: "Xyzzyville" })).rejects.toThrow(/No river, lake, gauge or Swiss place found/);
  });

  it("summarises the country when nothing is given", async () => {
    mockFetch();
    const r = await call({});
    expect(r.scope).toBe("Switzerland");
    expect(r.highest_level).toBe(1);
    expect(r.stations_by_level).toEqual({ "1": 7, unknown: 2 });
    expect(r.raised).toEqual([]);
    expect(r.note).toMatch(/No or low flood danger/);
  });

  it("lists raised gauges in the national summary", async () => {
    mockFetch({ layer: withRaised("2289", "river_level_2") });
    const r = await call({});
    expect(r.highest_level).toBe(2);
    expect(r.raised).toEqual([{ id: "2289", station: "Rhein - Basel, Rheinhalle", water: "Rhein", danger_level: 2 }]);
  });

  it("caches the layer between calls", async () => {
    const urls = mockFetch();
    await call({});
    await call({ station: "2135" });
    expect(urls.filter((u) => u.includes("hydro_sensor_warn_level"))).toHaveLength(1);
  });

  it("rejects other tool names", async () => {
    await expect(handleFloodDanger("get_water_level", {})).rejects.toThrow(/Unknown flood danger tool/);
  });
});

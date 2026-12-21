import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { handleDroughtDanger, droughtDangerTools, resetDroughtDangerCache } from "../../src/modules/droughtdanger.js";
import { droughtMap, droughtMapRaised, searchSion, searchFuzzy, searchEmpty } from "../fixtures/droughtdanger.js";

/** Routes each URL to a fixture by what it asks for. */
function mockFetch(opts: { map?: unknown; search?: unknown } = {}) {
  const urls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation((url: string) => {
      urls.push(url);
      const data = url.includes("SearchServer") ? (opts.search ?? searchSion) : (opts.map ?? droughtMap);
      return Promise.resolve({ ok: true, status: 200, statusText: "OK", json: () => Promise.resolve(data) });
    })
  );
  return urls;
}

beforeEach(() => resetDroughtDangerCache());
afterEach(() => vi.unstubAllGlobals());

const call = async (args: Record<string, unknown>) => JSON.parse(await handleDroughtDanger("get_drought_danger", args));

describe("droughtDangerTools", () => {
  it("defines get_drought_danger with a short description and the expected parameters", () => {
    expect(droughtDangerTools).toHaveLength(1);
    const tool = droughtDangerTools[0];
    expect(tool.name).toBe("get_drought_danger");
    expect(tool.description.length).toBeLessThanOrEqual(300);
    expect(tool.description).toMatch(/[Dd]rought/);
    expect(Object.keys(tool.inputSchema.properties)).toEqual(["location", "lat", "lon", "language"]);
  });

  it("rejects another tool name", async () => {
    await expect(handleDroughtDanger("get_fire_danger", {})).rejects.toThrow(/Unknown drought danger tool/);
  });
});

describe("get_drought_danger by place", () => {
  it("finds the drought region for a town", async () => {
    const urls = mockFetch();
    const result = await call({ location: "Sion" });
    expect(result.place).toBe("Sion (VS)");
    expect(result.region).toEqual({ id: 59, name: "Northern Valais" });
    expect(result.danger).toEqual({ level: 1, label: "No or minor danger" });
    expect(result.valid_from).toBe("2026-12-17T00:00:00+0000");
    expect(result.issued).toBe("2026-12-17T17:00");
    expect(result.note).toBeUndefined();
    expect(result.source.provider).toContain("BAFU");
    expect(urls.some((u) => u.includes("sr=2056") && u.includes("searchText=Sion"))).toBe(true);
  });

  it("uses lat/lon without geocoding", async () => {
    const urls = mockFetch({ map: droughtMapRaised });
    const result = await call({ lat: 46.0037, lon: 8.9511 });
    expect(result.region.name).toBe("Sottoceneri");
    expect(result.danger).toEqual({ level: 4, label: "High danger" });
    expect(result.place).toBeUndefined();
    expect(urls.some((u) => u.includes("SearchServer"))).toBe(false);
  });

  it("takes a drought region name in any language without geocoding", async () => {
    const urls = mockFetch();
    expect((await call({ location: "sottoceneri" })).region.id).toBe(65);
    expect((await call({ location: "Plateau bernois" })).region.id).toBe(34);
    expect(urls.some((u) => u.includes("SearchServer"))).toBe(false);
  });

  it("answers in the asked language", async () => {
    mockFetch();
    const result = await call({ location: "Sion", language: "fr" });
    expect(result.region.name).toBe("Valais partie nord");
    expect(result.danger.label).toBe("Aucun ou faible danger");
  });

  it("flags a fuzzy place match", async () => {
    mockFetch({ search: searchFuzzy });
    const result = await call({ location: "Lugnao" });
    expect(result.region.name).toBe("Sottoceneri");
    expect(result.note).toMatch(/closest place/);
  });

  it("explains an unknown place and a point outside every region", async () => {
    mockFetch({ search: searchEmpty });
    await expect(call({ location: "Nowhere" })).rejects.toThrow(/No Swiss place found for "Nowhere"/);
    await expect(call({ lat: 48.85, lon: 2.35 })).rejects.toThrow(/outside Switzerland/);
  });

  it("needs both lat and lon", async () => {
    mockFetch();
    await expect(call({ lon: 7 })).rejects.toThrow(/both lat and lon/);
  });
});

describe("get_drought_danger nationally", () => {
  it("says so when no region is above level 1", async () => {
    mockFetch();
    const result = await call({});
    expect(result.highest_level).toBe(1);
    expect(result.regions_by_level).toEqual({ "1": 4 });
    expect(result.raised).toEqual([]);
    expect(result.note).toMatch(/No or minor drought danger/);
    expect(result.issued).toBe("2026-12-17T17:00");
  });

  it("lists raised regions, highest first", async () => {
    mockFetch({ map: droughtMapRaised });
    const result = await call({ language: "de" });
    expect(result.highest_level).toBe(4);
    expect(result.regions_by_level).toEqual({ "1": 2, "2": 1, "4": 1 });
    expect(result.raised).toEqual([
      { id: 65, name: "Sottoceneri", level: 4, label: "Grosse Gefahr" },
      { id: 59, name: "nördliches Wallis", level: 2, label: "Mässige Gefahr" },
    ]);
  });

  it("fails clearly when BAFU changes the format", async () => {
    mockFetch({ map: { foo: 1 } });
    await expect(call({})).rejects.toThrow(/BAFU changed/);
  });
});

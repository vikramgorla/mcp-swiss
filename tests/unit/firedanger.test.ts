import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { handleFireDanger, fireDangerTools, resetFireDangerCache } from "../../src/modules/firedanger.js";
import {
  dangerLayer,
  measuresLayer,
  measuresWithBan,
  searchLocarno,
  searchFuzzy,
  searchEmpty,
} from "../fixtures/firedanger.js";

/** Routes each URL to a fixture by what it asks for. */
function mockFetch(opts: { measures?: unknown; search?: unknown } = {}) {
  const urls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation((url: string) => {
      urls.push(url);
      const data = url.includes("SearchServer")
        ? (opts.search ?? searchLocarno)
        : url.includes("praeventionsmassnahmen")
          ? (opts.measures ?? measuresLayer)
          : dangerLayer;
      return Promise.resolve({ ok: true, status: 200, statusText: "OK", json: () => Promise.resolve(data) });
    })
  );
  return urls;
}

beforeEach(() => resetFireDangerCache());
afterEach(() => vi.unstubAllGlobals());

const call = async (args: Record<string, unknown>) => JSON.parse(await handleFireDanger("get_fire_danger", args));

describe("fireDangerTools", () => {
  it("defines get_fire_danger with a short description and the expected parameters", () => {
    expect(fireDangerTools).toHaveLength(1);
    const tool = fireDangerTools[0];
    expect(tool.name).toBe("get_fire_danger");
    expect(tool.description.length).toBeLessThanOrEqual(300);
    expect(tool.description).toMatch(/fire ban/);
    expect(Object.keys(tool.inputSchema.properties)).toEqual(["location", "lat", "lon", "canton", "language"]);
  });
});

describe("get_fire_danger by place", () => {
  it("finds the warning region for a town and joins the cantonal measures", async () => {
    const urls = mockFetch();
    const result = await call({ location: "Locarno" });
    expect(result.place).toBe("Locarno (TI)");
    expect(result.region).toEqual({ id: 2101, name: "Central Ticino (TI)", canton: "TI" });
    expect(result.danger).toEqual({ level: 2, label: "Moderate danger" });
    expect(result.fire_measures.in_force).toBe(false);
    expect(result.fire_measures.label).toBe("No measures in force");
    expect(result.note).toBeUndefined();
    expect(result.source.provider).toContain("BAFU");
    expect(urls.some((u) => u.includes("sr=2056") && u.includes("searchText=Locarno"))).toBe(true);
  });

  it("uses lat/lon without geocoding", async () => {
    const urls = mockFetch();
    const result = await call({ lat: 46.0037, lon: 8.9511 });
    expect(result.region.name).toBe("Sottoceneri (TI)");
    expect(result.place).toBeUndefined();
    expect(urls.some((u) => u.includes("SearchServer"))).toBe(false);
  });

  it("reports a fire ban in force", async () => {
    mockFetch({ measures: measuresWithBan });
    const result = await call({ lat: 46.0037, lon: 8.9511 });
    expect(result.fire_measures.level).toBe(3);
    expect(result.fire_measures.in_force).toBe(true);
    expect(result.fire_measures.label).toMatch(/ban/i);
  });

  it("answers in the asked language", async () => {
    mockFetch();
    const result = await call({ location: "Locarno", language: "it" });
    expect(result.danger.label).toBe("Pericolo moderato");
    expect(result.fire_measures.label).toBe("Nessuna misura in vigore");
  });

  it("flags a fuzzy place match", async () => {
    mockFetch({ search: searchFuzzy });
    await expect(call({ location: "qqzz" })).rejects.toThrow(/No forest fire warning region/);
    mockFetch({ search: { ...searchFuzzy, results: [{ attrs: { ...searchLocarno.results[0].attrs } }] } });
    resetFireDangerCache();
    const result = await call({ location: "Lokarno" });
    expect(result.note).toMatch(/closest place/);
  });

  it("explains an unknown place and a point outside every region", async () => {
    mockFetch({ search: searchEmpty });
    await expect(call({ location: "Nowhere" })).rejects.toThrow(/No Swiss place found for "Nowhere"/);
    await expect(call({ lat: 48.85, lon: 2.35 })).rejects.toThrow(/outside Switzerland/);
  });

  it("needs both lat and lon", async () => {
    mockFetch();
    await expect(call({ lat: 46 })).rejects.toThrow(/both lat and lon/);
  });
});

describe("get_fire_danger by canton and nationally", () => {
  it("lists a canton's regions, highest danger first", async () => {
    mockFetch({ measures: measuresWithBan });
    const result = await call({ canton: "ti" });
    expect(result.canton).toBe("TI");
    expect(result.highest_level).toBe(2);
    expect(result.measures_in_force).toBe(true);
    expect(result.regions.map((r: { name: string }) => r.name)).toEqual(["Central Ticino (TI)", "Sottoceneri (TI)"]);
    expect(result.regions[1].measures).toBeTruthy();
  });

  it("rejects an unknown canton with the valid codes", async () => {
    mockFetch();
    await expect(call({ canton: "XX" })).rejects.toThrow(/Unknown canton "XX".*TI, VS/);
  });

  it("summarises raised danger and measures for the whole country", async () => {
    mockFetch({ measures: measuresWithBan });
    const result = await call({});
    expect(result.highest_level).toBe(2);
    expect(result.regions_by_level).toEqual({ "1": 1, "2": 2 });
    expect(result.raised_or_restricted).toHaveLength(2);
    expect(result.raised_or_restricted.every((r: { danger_level: number }) => r.danger_level === 2)).toBe(true);
  });

  it("fails clearly when BAFU changes the format", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 200, statusText: "OK", json: () => Promise.resolve({ foo: 1 }) })
    );
    await expect(call({})).rejects.toThrow(/BAFU changed/);
  });
});

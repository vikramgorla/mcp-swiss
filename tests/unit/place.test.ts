import { describe, it, expect, vi, afterEach } from "vitest";
import { findPlace } from "../../src/utils/place.js";

function mockSearch(data: unknown) {
  const urls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation((url: string) => {
      urls.push(url);
      return Promise.resolve({ ok: true, status: 200, statusText: "OK", json: () => Promise.resolve(data) });
    })
  );
  return urls;
}

afterEach(() => vi.unstubAllGlobals());

describe("findPlace", () => {
  it("returns the first match in LV95 (SearchServer's y is east, x is north) without HTML in the label", async () => {
    const urls = mockSearch({ results: [{ attrs: { label: "<b>Locarno (TI)</b>", x: 1114000, y: 2704500 } }] });
    const place = await findPlace("Locarno");
    expect(place).toEqual({ label: "Locarno (TI)", e: 2704500, n: 1114000, fuzzy: false });
    const url = new URL(urls[0]);
    expect(url.pathname).toContain("SearchServer");
    expect(url.searchParams.get("sr")).toBe("2056");
    expect(url.searchParams.get("origins")).toBe("zipcode,gg25,gazetteer");
    expect(url.searchParams.get("searchText")).toBe("Locarno");
  });

  it("flags a fuzzy match", async () => {
    mockSearch({ fuzzy: "true", results: [{ attrs: { label: "Lugano", x: 1095000, y: 2717000 } }] });
    expect((await findPlace("Lugnao"))?.fuzzy).toBe(true);
  });

  it("falls back to the query as label", async () => {
    mockSearch({ results: [{ attrs: { x: 1200000, y: 2600000 } }] });
    expect((await findPlace("3011"))?.label).toBe("3011");
  });

  it("returns null when nothing matches or coordinates are missing", async () => {
    mockSearch({ results: [] });
    expect(await findPlace("Atlantis")).toBeNull();
    mockSearch({ results: [{ attrs: { label: "x" } }] });
    expect(await findPlace("x")).toBeNull();
  });
});

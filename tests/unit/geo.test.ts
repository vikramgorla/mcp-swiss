import { describe, it, expect } from "vitest";
import { wgs84ToLv95, inPolygon, geometryContains } from "../../src/utils/geo.js";

describe("wgs84ToLv95", () => {
  it("converts Bern (Zytglogge) to about E 2600670 / N 1199655", () => {
    const [e, n] = wgs84ToLv95(46.948, 7.4474);
    expect(Math.abs(e - 2600670)).toBeLessThan(50);
    expect(Math.abs(n - 1199655)).toBeLessThan(50);
  });
});

const square = [
  [
    [0, 0],
    [10, 0],
    [10, 10],
    [0, 10],
    [0, 0],
  ],
];
const withHole = [
  ...square,
  [
    [4, 4],
    [6, 4],
    [6, 6],
    [4, 6],
    [4, 4],
  ],
];

describe("inPolygon", () => {
  it("finds points inside and outside the outer ring", () => {
    expect(inPolygon(5, 5, square)).toBe(true);
    expect(inPolygon(11, 5, square)).toBe(false);
  });
  it("excludes points inside a hole", () => {
    expect(inPolygon(5, 5, withHole)).toBe(false);
    expect(inPolygon(2, 2, withHole)).toBe(true);
  });
  it("returns false for an empty polygon", () => {
    expect(inPolygon(1, 1, [])).toBe(false);
  });
});

describe("geometryContains", () => {
  it("handles Polygon and MultiPolygon", () => {
    expect(geometryContains({ type: "Polygon", coordinates: square }, 1, 1)).toBe(true);
    const far = square.map((ring) => ring.map(([x, y]) => [x + 100, y]));
    expect(geometryContains({ type: "MultiPolygon", coordinates: [square, far] }, 105, 5)).toBe(true);
    expect(geometryContains({ type: "MultiPolygon", coordinates: [square, far] }, 50, 5)).toBe(false);
  });
  it("returns false for other geometry types or missing geometry", () => {
    expect(geometryContains({ type: "Point", coordinates: [1, 1] }, 1, 1)).toBe(false);
    expect(geometryContains(undefined, 1, 1)).toBe(false);
  });
});

import { describe, it, expect } from "vitest";
import { parseCsv, parseCsvTable } from "../../src/utils/csv.js";

describe("parseCsv (comma, BFS exports)", () => {
  it("strips the BOM, keeps commas inside quotes and unescapes doubled quotes", () => {
    const rows = parseCsv('\uFEFF"a","b"\r\n1,"Graubünden, GR"\r\n2,"say ""yes"""\r\n\r\n');
    expect(rows).toEqual([
      { a: "1", b: "Graubünden, GR" },
      { a: "2", b: 'say "yes"' },
    ]);
  });

  it("keeps values untrimmed by default and fills missing trailing cells with empty strings", () => {
    expect(parseCsv("a,b,c\n x ,y\n")).toEqual([{ a: " x ", b: "y", c: "" }]);
  });

  it("returns no rows for empty text or a header alone", () => {
    expect(parseCsv("")).toEqual([]);
    expect(parseCsv("a,b\r\n")).toEqual([]);
  });
});

describe("parseCsv (semicolon, MeteoSwiss OGD files)", () => {
  const meteo =
    "station_abbr;reference_timestamp;tre200h0;rre150h0 \r\n" +
    "BER;01.11.2026 00:00;5.6; 0.2\r\n" +
    "\r\n" +
    'GVE;"01.11.2026 01:00";4.9;\r\n';

  it("splits on semicolons, trims headers and values when asked and skips blank lines", () => {
    expect(parseCsv(meteo, { delimiter: ";", trim: true })).toEqual([
      { station_abbr: "BER", reference_timestamp: "01.11.2026 00:00", tre200h0: "5.6", rre150h0: "0.2" },
      { station_abbr: "GVE", reference_timestamp: "01.11.2026 01:00", tre200h0: "4.9", rre150h0: "" },
    ]);
  });

  it("keeps semicolons and line breaks inside quoted fields (parameter descriptions)", () => {
    const text = 'code;text\nth9120mv;"Lufttemperatur; Abweichung\nvon der Norm"\n';
    expect(parseCsv(text, { delimiter: ";" })).toEqual([{ code: "th9120mv", text: "Lufttemperatur; Abweichung\nvon der Norm" }]);
  });

  it("skips columns with an empty header", () => {
    expect(parseCsv("a;;b\n1;2;3\n", { delimiter: ";" })).toEqual([{ a: "1", b: "3" }]);
  });
});

describe("parseCsvTable", () => {
  it("keeps the last row when the text has no final newline or ends in a separator", () => {
    expect(parseCsvTable("a,b\n1,2")).toEqual([["a", "b"], ["1", "2"]]);
    expect(parseCsvTable("a;b\n1;", ";")).toEqual([["a", "b"], ["1", ""]]);
  });
});

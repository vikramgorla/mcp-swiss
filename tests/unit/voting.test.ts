import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { USER_AGENT } from "../../src/utils/http.js";
import { clearVotingCache, handleVoting, parseCsv, pickVoteDay, votingTools } from "../../src/modules/voting.js";
import { mockCantonCsv, mockMetaCsv, mockNationalCsv, mockVoteDay, mockVoteInfoPackage } from "../fixtures/voting.js";
import { resourceDate } from "../../src/modules/voteinfo.js";

const FILES: Record<string, string> = {
  "33707795": mockNationalCsv,
  "33707737": mockCantonCsv,
  "33707794": mockMetaCsv,
};

function installFetch(override?: (url: string) => { status?: number; body: string } | undefined) {
  const fetchMock = vi.fn(async (input: string) => {
    const url = String(input);
    const custom = override?.(url);
    const id = /assets\/(\d+)\/master$/.exec(url)?.[1];
    const json = url.includes("package_show")
      ? mockVoteInfoPackage
      : url.endsWith("sd-t-17-02-20261129-eidgAbstimmung.json")
        ? mockVoteDay
        : undefined;
    const body = custom?.body ?? (json ? JSON.stringify(json) : undefined) ?? (id ? FILES[id] : undefined) ?? "";
    const status = custom?.status ?? (body ? 200 : 404);
    return {
      ok: status >= 200 && status < 300,
      status,
      statusText: status === 200 ? "OK" : "Not Found",
      headers: new Headers(),
      text: async () => body,
      json: async () => JSON.parse(body),
    };
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const call = async (name: string, args: Record<string, unknown>) => JSON.parse(await handleVoting(name, args));

beforeEach(() => {
  clearVotingCache();
  installFetch();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("votingTools definitions", () => {
  it("exports the four tools with short, national descriptions", () => {
    expect(votingTools.map((t) => t.name)).toEqual([
      "get_voting_results",
      "search_votes",
      "get_vote_details",
      "get_live_vote_results",
    ]);
    for (const tool of votingTools) {
      expect(tool.description.length).toBeLessThanOrEqual(300);
      expect(tool.description).not.toMatch(/Basel/);
    }
  });

  it("search_votes requires query; get_vote_details takes id, vote_title, date, municipality and lang", () => {
    expect(votingTools[1].inputSchema.required).toEqual(["query"]);
    expect(Object.keys(votingTools[2].inputSchema.properties)).toEqual(["id", "vote_title", "date", "municipality", "lang"]);
  });
});

describe("parseCsv", () => {
  it("strips the BOM, keeps commas inside quotes and unescapes doubled quotes", () => {
    const rows = parseCsv('﻿"a","b"\r\n1,"Graubünden, GR"\r\n2,"say ""yes"""\r\n\r\n');
    expect(rows).toEqual([
      { a: "1", b: "Graubünden, GR" },
      { a: "2", b: 'say "yes"' },
    ]);
  });
});

describe("get_voting_results", () => {
  it("lists national votes newest first with the national result", async () => {
    const result = await call("get_voting_results", { limit: 2 });
    expect(result.count).toBe(2);
    expect(result.as_of).toBe("2026-11-29");
    expect(result.source).toMatch(/Federal Statistical Office/);
    expect(result.votes[0]).toEqual({
      id: 6930,
      title: "Amendment to the War Materiel Act",
      date: "2026-11-29",
      accepted: true,
      yes_percent: 54.29,
      yes_count: 1439715,
      no_count: 1212223,
      turnout_percent: 48.03,
      eligible_voters: 5684264,
      cantons_yes: 18.5,
      cantons_no: 4.5,
      cantonal_majority: null,
      provisional: true,
    });
    expect(result.votes[1]).toMatchObject({ id: 6920, accepted: false, cantonal_majority: false });
  });

  it("filters by year and gives titles in the asked language", async () => {
    const result = await call("get_voting_results", { year: 2020, lang: "de" });
    expect(result.votes).toHaveLength(1);
    expect(result.votes[0].title).toBe("Bundesbeschluss über die Beschaffung neuer Kampfflugzeuge");
    expect(result.votes[0].provisional).toBeUndefined();
  });

  it("has null popular counts for 1848, when only cantons voted", async () => {
    const result = await call("get_voting_results", { year: 1848 });
    expect(result.votes[0]).toMatchObject({ id: 10, accepted: true, yes_count: null, yes_percent: null, cantonal_majority: true });
  });

  it("returns an empty list with a hint for a year without votes", async () => {
    const result = await call("get_voting_results", { year: 1850 });
    expect(result).toMatchObject({ count: 0, votes: [] });
    expect(result.hint).toMatch(/since 1848/);
  });

  it("clamps limit, including zero and negative values", async () => {
    expect((await call("get_voting_results", { limit: -1 })).count).toBe(1);
    expect((await call("get_voting_results", { limit: 500 })).count).toBe(5);
  });

  it("downloads the national file once and sends the mcp-swiss User-Agent", async () => {
    await call("get_voting_results", {});
    await call("search_votes", { query: "AHV" });
    const calls = vi.mocked(fetch).mock.calls;
    expect(calls).toHaveLength(1);
    expect((calls[0][1] as RequestInit).headers).toMatchObject({ "User-Agent": USER_AGENT });
  });

  it("fails with an actionable error when BFS sends an HTML page", async () => {
    installFetch(() => ({ body: "<html>maintenance</html>" }));
    await expect(call("get_voting_results", {})).rejects.toThrow(/unexpected format/);
  });

  it("fails on an HTTP error instead of reporting no votes", async () => {
    installFetch(() => ({ status: 503, body: "down" }));
    await expect(call("get_voting_results", {})).rejects.toThrow(/HTTP 503/);
  });
});

describe("search_votes", () => {
  it("matches any official-language title, ignoring case and accents", async () => {
    const de = await call("search_votes", { query: "kampfflugzeuge" });
    const fr = await call("search_votes", { query: "avions de combat" });
    const en = await call("search_votes", { query: "FIGHTER aircraft" });
    for (const r of [de, fr, en]) expect(r.votes.map((v: { id: number }) => v.id)).toEqual([6350]);
    expect((await call("search_votes", { query: "materiel" })).votes[0].id).toBe(6930);
  });

  it("reports total matches and a hint when nothing matches", async () => {
    const none = await call("search_votes", { query: "Mondlandung" });
    expect(none).toMatchObject({ count: 0, total_matches: 0 });
    expect(none.hint).toMatch(/shorter keyword/);
  });

  it("rejects a missing or overlong query", async () => {
    await expect(call("search_votes", { query: "  " })).rejects.toThrow(/query is required/);
    await expect(call("search_votes", { query: "x".repeat(201) })).rejects.toThrow(/too long/);
  });
});

describe("get_vote_details", () => {
  it("gives the national result, type, themes and all 26 cantons", async () => {
    const result = await call("get_vote_details", { id: 6930 });
    expect(result).toMatchObject({ id: 6930, date: "2026-11-29", type: "Optional referendum" });
    expect(result.themes).toEqual(["Foreign trade policy", "Armament"]);
    expect(result.national.yes_percent).toBe(54.29);
    expect(result.cantons).toHaveLength(26);
    expect(result.cantons[0]).toEqual({
      canton: "Zürich",
      accepted: true,
      yes_percent: 54.09,
      yes_count: 250464,
      no_count: 212588,
      turnout_percent: 48.1,
      eligible_voters: 984242,
    });
    const sum = result.cantons.reduce((t: number, c: { yes_count: number }) => t + c.yes_count, 0);
    expect(sum).toBe(result.national.yes_count);
    expect(result.note).toBeUndefined();
  });

  it("keeps one row per canton when BFS lists a canton twice", async () => {
    const result = await call("get_vote_details", { id: 3050 });
    const names = result.cantons.map((c: { canton: string }) => c.canton);
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeLessThanOrEqual(26);
  });

  it("explains that 1848 has no canton figures", async () => {
    const result = await call("get_vote_details", { id: 10 });
    expect(result.cantons).toEqual([]);
    expect(result.note).toMatch(/starts in 1866/);
  });

  it("lists the matches when a date has several votes", async () => {
    const result = await call("get_vote_details", { date: "2026-11-29" });
    expect(result.total_matches).toBe(2);
    expect(result.matches.map((m: { id: number }) => m.id).sort()).toEqual([6920, 6930]);
    expect(result.hint).toMatch(/id of one/);
  });

  it("finds a single vote by title and date, in Italian", async () => {
    const result = await call("get_vote_details", { vote_title: "aerei da combattimento", date: "2020-09-27", lang: "it" });
    expect(result.id).toBe(6350);
    expect(result.title).toMatch(/aerei da combattimento/);
  });

  it("explains what to pass when nothing is given or nothing matches", async () => {
    await expect(call("get_vote_details", {})).rejects.toThrow(/Give id, vote_title or date/);
    await expect(call("get_vote_details", { id: 1 })).rejects.toThrow(/No national vote matches/);
  });

  it("adds one municipality's result, matched by name without accents or case", async () => {
    const result = await call("get_vote_details", { id: 6930, municipality: "aigle" });
    expect(result.municipality).toEqual({
      name: "Aigle",
      canton: "Vaud",
      counted: true,
      accepted: true,
      yes_percent: 54.02,
      yes_count: 1170,
      no_count: 996,
      turnout_percent: 41.87,
      eligible_voters: 5433,
    });
    expect(result.cantons).toHaveLength(26);
    expect(result.source).toMatch(/VoteInfo/);
    expect((await call("get_vote_details", { id: 6930, municipality: "ZURICH" })).municipality.name).toBe("Zürich");
  });

  it("takes a unique prefix and lists the choices when a name is ambiguous", async () => {
    expect((await call("get_vote_details", { id: 6930, municipality: "Buchs (S" })).municipality.canton).toBe("St. Gallen");
    await expect(call("get_vote_details", { id: 6930, municipality: "Buchs" })).rejects.toThrow(
      /Several municipalities match "Buchs": Buchs \(ZH\), Buchs \(SG\)/
    );
    await expect(call("get_vote_details", { id: 6930, municipality: "Atlantis" })).rejects.toThrow(/official municipality name/);
  });

  it("explains when there are no municipality results for the vote day", async () => {
    const result = await call("get_vote_details", { id: 6350, municipality: "Aigle" });
    expect(result.municipality).toBeUndefined();
    expect(result.note).toMatch(/since June 1981; none for 2020-09-27/);
  });

  it("reads vote days from file names and, for older files, from the title", () => {
    const [recent, , old] = mockVoteInfoPackage.result.resources;
    expect(resourceDate(recent)).toBe("2026-11-29");
    expect(resourceDate(old)).toBe("1981-06-14");
  });

  it("stays well under the 50K response limit", async () => {
    const raw = await handleVoting("get_vote_details", { id: 6930 });
    expect(raw.length).toBeLessThan(10_000);
  });
});

describe("get_live_vote_results", () => {
  const DAY_URL = "sd-t-17-02-20261129-eidgAbstimmung.json";

  /** The real 2026-11-29 file, rewound to mid-afternoon or to the morning. */
  function dayAt(stage: "counting" | "morning") {
    const day = structuredClone(mockVoteDay) as typeof mockVoteDay;
    const vote = day.schweiz.vorlagen[0] as Record<string, unknown> & { kantone: Array<{ resultat: Record<string, unknown> }> };
    vote.vorlageBeendet = false;
    vote.vorlageAngenommen = null;
    vote.kantone.forEach((k, i) => {
      if (stage === "morning" || i > 0) k.resultat = { gebietAusgezaehlt: false };
    });
    if (stage === "morning") vote.resultat = { gebietAusgezaehlt: false };
    return JSON.stringify(day);
  }

  it("picks today's vote day, else the next one, else the latest", () => {
    const days = ["2026-09-27", "2026-11-29", "2027-03-07"];
    expect(pickVoteDay(days, "2026-11-29")).toBe("2026-11-29");
    expect(pickVoteDay(days, "2026-11-30")).toBe("2027-03-07");
    expect(pickVoteDay(days, "2027-04-01")).toBe("2027-03-07");
  });

  it("reports a finished vote day with the national result and every canton", async () => {
    const result = await call("get_live_vote_results", { date: "2026-11-29" });
    expect(result).toMatchObject({ vote_day: "2026-11-29", status: "complete", previous_vote_day: "2026-09-27", count: 1 });
    expect(result.votes[0]).toMatchObject({
      id: 6930,
      title: "Amendment to the War Materiel Act",
      status: "complete",
      accepted: true,
      provisional: true,
      yes_percent: 54.29,
      cantonal_majority_required: false,
      cantons_counted: 3,
      cantons_total: 3,
    });
    expect(result.votes[0].cantons[0]).toEqual({ canton: "Zürich", counted: true, yes_percent: 54.09 });
    expect(result.source).toMatch(/VoteInfo/);
  });

  it("shows the count in progress on a voting Sunday", async () => {
    installFetch((url) => (url.endsWith(DAY_URL) ? { body: dayAt("counting") } : undefined));
    const vote = (await call("get_live_vote_results", { date: "2026-11-29" })).votes[0];
    expect(vote).toMatchObject({ status: "counting", accepted: null, cantons_counted: 1, cantons_total: 3 });
    expect(vote.cantons.map((c: { counted: boolean }) => c.counted)).toEqual([true, false, false]);
  });

  it("lists what is on the ballot before counting starts, without empty canton rows", async () => {
    installFetch((url) => (url.endsWith(DAY_URL) ? { body: dayAt("morning") } : undefined));
    const result = await call("get_live_vote_results", { date: "2026-11-29", lang: "fr" });
    expect(result.status).toBe("not_started");
    expect(result.votes[0].title).toMatch(/matériel de guerre/);
    expect(result.votes[0].cantons).toBeUndefined();
  });

  it("names the available days for a date without a file, and rejects a malformed date", async () => {
    await expect(call("get_live_vote_results", { date: "2026-12-06" })).rejects.toThrow(/No vote-day file for 2026-12-06.*2026-11-29/);
    await expect(call("get_live_vote_results", { date: "29.11.2026" })).rejects.toThrow(/YYYY-MM-DD/);
  });
});

describe("handleVoting", () => {
  it("rejects an unknown tool name", async () => {
    await expect(handleVoting("nope", {})).rejects.toThrow(/Unknown voting tool/);
  });
});

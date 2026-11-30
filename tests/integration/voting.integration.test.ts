// Integration tests for the voting module: hit the live BFS federal vote exports.
// Run with: npm run test:integration

import { describe, it, expect } from "vitest";
import { handleVoting } from "../../src/modules/voting.js";

const call = async (name: string, args: Record<string, unknown>) => JSON.parse(await handleVoting(name, args));

describe("voting (live BFS federal vote exports)", () => {
  it("lists recent national votes with plausible national results", async () => {
    const result = await call("get_voting_results", { limit: 5 });
    expect(result.count).toBe(5);
    expect(result.source).toMatch(/Federal Statistical Office/);
    for (const vote of result.votes) {
      expect(vote.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(vote.title.length).toBeGreaterThan(5);
      expect(typeof vote.accepted).toBe("boolean");
      expect(vote.yes_percent).toBeGreaterThan(0);
      expect(vote.yes_percent).toBeLessThan(100);
      expect(vote.eligible_voters).toBeGreaterThan(3_000_000);
    }
    // BFS updates the files within hours of each vote; four votes a year.
    expect(Date.now() - Date.parse(result.votes[0].date)).toBeLessThan(200 * 86_400_000);
  }, 70000);

  it("finds a well-known vote in German, French and English", async () => {
    for (const query of ["Kampfflugzeuge", "avions de combat", "fighter aircraft"]) {
      const result = await call("search_votes", { query });
      expect(result.votes.some((v: { date: string }) => v.date === "2020-09-27")).toBe(true);
    }
  }, 70000);

  it("breaks the 2020 fighter jets vote down by all 26 cantons, adding up to the national totals", async () => {
    const found = await call("search_votes", { query: "neuer Kampfflugzeuge" });
    const result = await call("get_vote_details", { id: found.votes[0].id });
    expect(result.national).toMatchObject({ date: "2020-09-27", accepted: true });
    expect(result.cantons).toHaveLength(26);
    const yes = result.cantons.reduce((t: number, c: { yes_count: number }) => t + c.yes_count, 0);
    expect(yes).toBe(result.national.yes_count);
    expect(JSON.stringify(result).length).toBeLessThan(50_000);
  }, 130000);

  it("gives one municipality's result from the VoteInfo vote-day file", async () => {
    const found = await call("search_votes", { query: "neuer Kampfflugzeuge" });
    const result = await call("get_vote_details", { id: found.votes[0].id, municipality: "Aigle" });
    expect(result.municipality).toMatchObject({ name: "Aigle", canton: "Vaud", counted: true });
    expect(result.municipality.yes_count + result.municipality.no_count).toBeGreaterThan(1000);
    expect(result.municipality.yes_percent).toBeGreaterThan(0);
  }, 130000);

  it("reports the current or latest vote day from the live VoteInfo feed", async () => {
    const result = await call("get_live_vote_results", {});
    expect(result.vote_day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(["not_started", "counting", "complete"]).toContain(result.status);
    expect(result.votes.length).toBeGreaterThan(0);
    for (const vote of result.votes) {
      expect(vote.title.length).toBeGreaterThan(5);
      if (vote.status === "complete") expect(vote.cantons_counted).toBe(26);
    }
    expect(JSON.stringify(result).length).toBeLessThan(50_000);
  }, 130000);

  it("keeps the 50-vote list under the response limit", async () => {
    const raw = await handleVoting("get_voting_results", { limit: 50 });
    expect(raw.length).toBeLessThan(50_000);
  }, 70000);
});

import { fetchText } from "../utils/http.js";
import { cached } from "../utils/cache.js";
import { swissToday } from "../utils/date.js";
import {
  clearVoteInfoCache,
  getVoteDay,
  listVoteDays,
  VOTEINFO_DATA_URL,
  type DayVote,
  type FeedResult,
} from "./voteinfo.js";

/**
 * Federal popular votes from the Federal Statistical Office (BFS): every
 * national vote since 1848 with national totals, and the per-canton results
 * since 1866.
 *
 * BFS publishes three CSVs behind stable DAM asset ids; the content is
 * replaced in place after each vote (provisional results on the evening of
 * the vote), so the ids don't change. The CKAN metadata lags behind the
 * files, so trust the files' `daten_stand`.
 * Dataset: https://opendata.swiss/en/dataset/eidgenossische-abstimmungsresultate
 *
 * Approach ported from netadvanced/mcp-swiss-ng by Pierre Christen (MIT).
 */

const BFS_ASSET = "https://dam-api.bfs.admin.ch/hub/api/dam/assets";
const NATIONAL_CSV_URL = `${BFS_ASSET}/33707795/master`;
const CANTON_CSV_URL = `${BFS_ASSET}/33707737/master`;
const META_CSV_URL = `${BFS_ASSET}/33707794/master`;

const DATA_URL = "https://opendata.swiss/en/dataset/eidgenossische-abstimmungsresultate";
const SOURCE = "Federal Statistical Office (BFS), federal popular votes";

/** The per-canton file is ~10 MB; the default 30 s is not enough on a slow link. */
const CANTON_TIMEOUT_MS = 120_000;

/** BFS replaces the files after each vote (about four times a year). */
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

const LANGS = ["en", "de", "fr", "it", "rm"] as const;
type Lang = (typeof LANGS)[number];

const MAX_QUERY_LENGTH = 200;
const MAX_MATCHES = 20;

// ── CSV parsing ───────────────────────────────────────────────────────────────

type Row = Record<string, string>;

/**
 * Minimal RFC 4180 reader for the BFS exports: headers are quoted, and canton
 * names such as "Graubünden / Grigioni / Grischun" can carry commas inside
 * quotes. Fields are sliced rather than built char by char, which keeps the
 * 10 MB canton file at about 50 MB of memory instead of about 240 MB.
 */
export function parseCsv(text: string): Row[] {
  const body = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  const n = body.length;
  let i = 0;

  while (i < n) {
    let field: string;
    if (body[i] === '"') {
      i++;
      field = "";
      for (;;) {
        const q = body.indexOf('"', i);
        if (q === -1) {
          field += body.slice(i);
          i = n;
          break;
        }
        field += body.slice(i, q);
        i = q + 1;
        if (body[i] === '"') {
          field += '"';
          i++;
        } else {
          break;
        }
      }
    } else {
      const start = i;
      while (i < n && body[i] !== "," && body[i] !== "\n") i++;
      field = body.slice(start, i);
      if (field.endsWith("\r")) field = field.slice(0, -1);
    }

    row.push(field);
    if (i >= n || body[i] === "\n") {
      rows.push(row);
      row = [];
    } else if (body[i] === "\r" && body[i + 1] === "\n") {
      i++;
      rows.push(row);
      row = [];
    }
    i++;
  }

  const [header, ...data] = rows;
  if (!header) return [];
  return data
    .filter((r) => r.some((v) => v !== ""))
    .map((r) => Object.fromEntries(header.map((name, k) => [name, r[k] ?? ""])));
}

// ── Cached files ──────────────────────────────────────────────────────────────

/** A 200 with an HTML error page or an empty body must not read as "no votes". */
function load(url: string, timeoutMs?: number): () => Promise<Row[]> {
  return async () => {
    const rows = parseCsv(await fetchText(url, timeoutMs ? { timeoutMs } : undefined));
    if (rows.length === 0 || !("vorlage_id" in rows[0])) {
      throw new Error("The Federal Statistical Office sent vote data in an unexpected format. Try again later.");
    }
    return rows;
  };
}

const national = cached(CACHE_TTL_MS, load(NATIONAL_CSV_URL));
/** Only get_vote_details needs this one, so the common path stays light. */
const canton = cached(CACHE_TTL_MS, load(CANTON_CSV_URL, CANTON_TIMEOUT_MS));
const meta = cached(CACHE_TTL_MS, load(META_CSV_URL));

/** For tests: forget the cached files. */
export function clearVotingCache(): void {
  national.clear();
  canton.clear();
  meta.clear();
  clearVoteInfoCache();
}

// ── Row helpers ───────────────────────────────────────────────────────────────

/** Empty means "not reported": votes before 1866 have no popular counts. */
function num(value: string | undefined): number | null {
  if (value === undefined || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function round(value: number | null, digits = 2): number | null {
  if (value === null) return null;
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

/** Falls back to German: Romansh titles are blank on many older votes. */
function title(row: Row, lang: Lang): string {
  return row[`vorlage_titel_${lang}`]?.trim() || row.vorlage_titel_de?.trim() || "Unknown";
}

function asOf(rows: Row[]): string | undefined {
  return rows[0]?.daten_stand?.slice(0, 10) || undefined;
}

function toNationalVote(row: Row, lang: Lang) {
  return {
    id: Number(row.vorlage_id),
    title: title(row, lang),
    date: row.urnengang_datum ?? "",
    accepted: row.vorlage_angenommen === "1",
    yes_percent: round(num(row.ja_prozent)),
    yes_count: num(row.stimmen_ja),
    no_count: num(row.stimmen_nein),
    turnout_percent: round(num(row.stimmbeteiligung)),
    eligible_voters: num(row.stimmberechtigte),
    cantons_yes: num(row.staende_ja),
    cantons_no: num(row.staende_nein),
    // null when no cantonal majority was required (an ordinary law or referendum)
    cantonal_majority: row.staendemehr ? row.staendemehr === "1" : null,
    ...(row.provisorisch === "1" ? { provisional: true as const } : {}),
  };
}

/** Accent- and case-insensitive. */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** True when the keyword appears in any official-language title. */
function matchesTitle(row: Row, needle: string): boolean {
  return LANGS.some((l) => fold(row[`vorlage_titel_${l}`] ?? "").includes(needle));
}

function normaliseLang(value: unknown): Lang {
  return LANGS.includes(value as Lang) ? (value as Lang) : "en";
}

/** A zero or negative limit must not reach slice(), where -1 means "all but one". */
function clampLimit(value: unknown, fallback: number, max: number): number {
  const n = Math.floor(Number(value ?? fallback));
  return Number.isFinite(n) ? Math.max(1, Math.min(n, max)) : fallback;
}

function byDateDesc(a: { date: string }, b: { date: string }): number {
  return b.date.localeCompare(a.date);
}

/**
 * BFS lists some cantons twice for votes between 1960 and 1981 (the rows differ
 * only in a detail such as the electorate). Keep one row per canton: the
 * variant, first or last, whose yes and no counts add up to the national result.
 */
export function onePerCanton(rows: Row[], vote: Row): { rows: Row[]; reconciled: boolean } {
  const first = new Map<string, Row>();
  const last = new Map<string, Row>();
  for (const r of rows) {
    if (!first.has(r.kanton_nummer)) first.set(r.kanton_nummer, r);
    last.set(r.kanton_nummer, r);
  }
  if (first.size === rows.length) return { rows, reconciled: true };

  const sum = (m: Map<string, Row>, col: string) => [...m.values()].reduce((t, r) => t + (num(r[col]) ?? 0), 0);
  const adds = (m: Map<string, Row>) =>
    sum(m, "stimmen_ja") === num(vote.stimmen_ja) && sum(m, "stimmen_nein") === num(vote.stimmen_nein);

  if (adds(first)) return { rows: [...first.values()], reconciled: true };
  return { rows: [...last.values()], reconciled: adds(last) };
}

// ── Tool definitions ──────────────────────────────────────────────────────────

const LANG_PARAM = {
  type: "string",
  enum: LANGS,
  description: "Title language: en (default), de, fr, it or rm",
};

export const votingTools = [
  {
    name: "get_voting_results",
    description:
      "Swiss national popular vote (referendum, initiative) results since 1848: whether it passed, yes %, turnout and how many cantons said yes. Newest first, the latest within hours of the vote.",
    inputSchema: {
      type: "object",
      properties: {
        year: { type: "number", description: "e.g. 2024 (omit for the most recent)" },
        limit: { type: "number", description: "max 50", default: 10 },
        lang: LANG_PARAM,
      },
    },
  },
  {
    name: "search_votes",
    description: "Search Swiss national popular votes by a title keyword in any official language (e.g. AHV, CO2, Covid).",
    inputSchema: {
      type: "object",
      required: ["query"],
      properties: {
        query: { type: "string", description: "Title keyword, e.g. CO2, AHV, Kampfjets" },
        limit: { type: "number", description: "max 20", default: 5 },
        lang: LANG_PARAM,
      },
    },
  },
  {
    name: "get_vote_details",
    description:
      "One national popular vote in detail: totals, type, themes and the result in each of the 26 cantons, or in one municipality. Give id from search_votes, or vote_title and/or date.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "number", description: "Vote id from search_votes or get_voting_results" },
        vote_title: { type: "string", description: "Partial title, e.g. CO2-Gesetz" },
        date: { type: "string", description: "Vote date, YYYY-MM-DD" },
        municipality: { type: "string", description: 'Municipality (Gemeinde) name, e.g. "Aigle" or "Buchs (SG)": adds its result (votes since June 1981)' },
        lang: LANG_PARAM,
      },
    },
  },
  {
    name: "get_live_vote_results",
    description:
      "Today's or the next Swiss voting Sunday: what is on the ballot and, while votes are counted, the live national and canton results. For past votes use get_voting_results.",
    inputSchema: {
      type: "object",
      properties: {
        date: { type: "string", description: "Vote day, YYYY-MM-DD (default: today, else the next one, else the latest)" },
        lang: LANG_PARAM,
      },
    },
  },
];

// ── Municipality results (VoteInfo vote-day files, 1981 onwards) ──────────────

function areaResult(r: FeedResult) {
  const yes = r.jaStimmenInProzent ?? null;
  return {
    counted: r.gebietAusgezaehlt === true,
    accepted: yes === null ? null : yes > 50,
    yes_percent: round(yes),
    yes_count: r.jaStimmenAbsolut ?? null,
    no_count: r.neinStimmenAbsolut ?? null,
    turnout_percent: round(r.stimmbeteiligungInProzent ?? null),
    eligible_voters: r.anzahlStimmberechtigte ?? null,
  };
}

/** Exact name first (accents and case ignored), then a unique prefix such as "Buchs (S". */
export function pickMunicipality<T extends { name: string }>(all: T[], query: string): T {
  const q = fold(query.trim());
  const exact = all.filter((m) => fold(m.name) === q);
  if (exact.length === 1) return exact[0];
  const prefix = all.filter((m) => fold(m.name).startsWith(q));
  if (prefix.length === 1) return prefix[0];
  const candidates = (prefix.length ? prefix : all.filter((m) => fold(m.name).includes(q))).map((m) => m.name);
  if (candidates.length) {
    throw new Error(
      `Several municipalities match "${query}": ${candidates.slice(0, 8).join(", ")}${candidates.length > 8 ? ", …" : ""}. Repeat with the full name.`
    );
  }
  throw new Error(
    `No municipality named "${query}" in this vote's results. Use the official municipality name (e.g. "Buchs (AG)"); municipalities that merged since are listed under their name at the time.`
  );
}

interface LocalResult {
  municipality?: { name: string; canton: string } & ReturnType<typeof areaResult>;
  note?: string;
}

async function municipalityResult(voteId: number, date: string, query: string): Promise<LocalResult> {
  const day = await getVoteDay(date);
  const vote = day?.votes.find((v) => v.id === voteId);
  if (!vote) return { note: `Municipality results are available for votes since June 1981; none for ${date}.` };
  const m = pickMunicipality(vote.municipalities, query);
  return { municipality: { name: m.name, canton: m.canton, ...areaResult(m.result) } };
}

// ── Live vote day ─────────────────────────────────────────────────────────────

type DayStatus = "not_started" | "counting" | "complete";

/** Half cantons count 0.5, so a tally with a missing part is not a tally yet. */
function tally(full?: number | null, half?: number | null): number | null {
  return typeof full === "number" && typeof half === "number" ? full + half / 2 : null;
}

function liveVote(v: DayVote, lang: Lang) {
  const counted = v.cantons.filter((c) => c.result.gebietAusgezaehlt === true).length;
  const started = v.result.jaStimmenAbsolut != null || counted > 0;
  const status: DayStatus = v.finished ? "complete" : started ? "counting" : "not_started";
  return {
    id: v.id,
    title: v.titles[lang] || v.titles.de || "Unknown",
    status,
    accepted: v.accepted,
    ...(v.provisional ? { provisional: true as const } : {}),
    yes_percent: round(v.result.jaStimmenInProzent ?? null),
    yes_count: v.result.jaStimmenAbsolut ?? null,
    no_count: v.result.neinStimmenAbsolut ?? null,
    turnout_percent: round(v.result.stimmbeteiligungInProzent ?? null),
    cantonal_majority_required: v.cantonalMajorityRequired,
    cantons_yes: tally(v.staende.jaStaendeGanz, v.staende.jaStaendeHalb),
    cantons_no: tally(v.staende.neinStaendeGanz, v.staende.neinStaendeHalb),
    cantons_counted: counted,
    cantons_total: v.cantons.length,
    ...(v.mainVoteId ? { main_vote_id: v.mainVoteId } : {}),
    ...(status === "not_started"
      ? {}
      : {
          cantons: v.cantons.map((c) => ({
            canton: c.name,
            counted: c.result.gebietAusgezaehlt === true,
            yes_percent: round(c.result.jaStimmenInProzent ?? null),
          })),
        }),
  };
}

/** Today's vote day, else the next one, else the most recent. */
export function pickVoteDay(days: string[], today: string): string | undefined {
  return days.find((d) => d >= today) ?? days[days.length - 1];
}

export async function handleGetLiveVoteResults(params: { date?: string; lang?: string }): Promise<string> {
  const lang = normaliseLang(params.lang);
  const days = await listVoteDays();
  const today = swissToday();
  const asked = typeof params.date === "string" ? params.date.trim() : "";
  if (asked && !/^\d{4}-\d{2}-\d{2}$/.test(asked)) throw new Error("date must be YYYY-MM-DD, e.g. 2026-11-29.");
  const date = asked || pickVoteDay(days, today);
  const day = date ? await getVoteDay(date) : undefined;
  if (!date || !day) {
    const recent = days.slice(-4).join(", ");
    throw new Error(
      `No vote-day file for ${asked}. Recent and upcoming vote days: ${recent}. For older votes use get_voting_results or search_votes.`
    );
  }

  const votes = day.votes.map((v) => liveVote(v, lang));
  const status: DayStatus = votes.every((v) => v.status === "complete")
    ? "complete"
    : votes.every((v) => v.status === "not_started")
      ? "not_started"
      : "counting";
  const next = days.find((d) => d > date);
  const previous = [...days].reverse().find((d) => d < date);

  return JSON.stringify({
    vote_day: date,
    status,
    ...(next ? { next_vote_day: next } : {}),
    ...(previous ? { previous_vote_day: previous } : {}),
    ...(date < today && !next
      ? { hint: "No upcoming vote day is published yet; the Federal Chancellery lists it a few weeks ahead." }
      : {}),
    count: votes.length,
    votes,
    data_timestamp: day.dataTimestamp,
    source: "VoteInfo vote-day file (Federal Chancellery, BFS); updated every few minutes on a voting Sunday",
    data_url: VOTEINFO_DATA_URL,
  });
}

// ── Handlers ──────────────────────────────────────────────────────────────────

export async function handleGetVotingResults(params: { year?: number; limit?: number; lang?: string }): Promise<string> {
  const limit = clampLimit(params.limit, 10, 50);
  const lang = normaliseLang(params.lang);
  const rows = await national.get();

  const matching = params.year ? rows.filter((r) => r.urnengang_datum?.startsWith(String(params.year))) : rows;
  const votes = matching.map((r) => toNationalVote(r, lang)).sort(byDateDesc).slice(0, limit);

  return JSON.stringify({
    count: votes.length,
    votes,
    ...(votes.length === 0
      ? { hint: `No national vote in ${params.year}. National votes run since 1848; omit year for the most recent.` }
      : {}),
    as_of: asOf(rows),
    source: SOURCE,
    data_url: DATA_URL,
  });
}

export async function handleSearchVotes(params: { query: string; limit?: number; lang?: string }): Promise<string> {
  const keyword = typeof params.query === "string" ? params.query.trim() : "";
  if (!keyword) {
    throw new Error("query is required: a keyword from the vote title, in any official language (e.g. AHV, CO2).");
  }
  if (keyword.length > MAX_QUERY_LENGTH) {
    throw new Error(`query is too long (max ${MAX_QUERY_LENGTH} characters). Use one or two keywords.`);
  }

  const limit = clampLimit(params.limit, 5, 20);
  const lang = normaliseLang(params.lang);
  const needle = fold(keyword);
  const rows = await national.get();
  const all = rows.filter((r) => matchesTitle(r, needle));
  const votes = all.map((r) => toNationalVote(r, lang)).sort(byDateDesc).slice(0, limit);

  return JSON.stringify({
    query: keyword,
    count: votes.length,
    total_matches: all.length,
    votes,
    ...(votes.length === 0
      ? { hint: "Try a shorter keyword. Titles are the official wording in German, French, Italian, Romansh and English." }
      : {}),
    as_of: asOf(rows),
    source: SOURCE,
    data_url: DATA_URL,
  });
}

export async function handleGetVoteDetails(params: {
  id?: number;
  vote_title?: string;
  date?: string;
  municipality?: string;
  lang?: string;
}): Promise<string> {
  const needle = typeof params.vote_title === "string" ? fold(params.vote_title.trim()) : "";
  const date = typeof params.date === "string" ? params.date.trim() : "";
  const wantedId = params.id === undefined || params.id === null ? undefined : String(params.id);
  if (!needle && !date && wantedId === undefined) {
    throw new Error("Give id, vote_title or date (YYYY-MM-DD). Use search_votes to find the id.");
  }
  if (needle.length > MAX_QUERY_LENGTH) {
    throw new Error(`vote_title is too long (max ${MAX_QUERY_LENGTH} characters).`);
  }

  const lang = normaliseLang(params.lang);
  const rows = await national.get();
  const matched = rows.filter(
    (r) =>
      (wantedId === undefined || r.vorlage_id === wantedId) &&
      (!needle || matchesTitle(r, needle)) &&
      (!date || r.urnengang_datum === date)
  );

  if (matched.length === 0) {
    throw new Error(
      "No national vote matches. Use search_votes to find the exact id, or pass the vote date as YYYY-MM-DD."
    );
  }

  // A busy vote day or a broad keyword matches several votes: let the caller pick.
  if (matched.length > 1) {
    return JSON.stringify({
      total_matches: matched.length,
      matches: matched
        .map((r) => ({ id: Number(r.vorlage_id), title: title(r, lang), date: r.urnengang_datum }))
        .sort(byDateDesc)
        .slice(0, MAX_MATCHES),
      hint: "Several votes match. Repeat with the id of one, or a more distinctive vote_title.",
      as_of: asOf(rows),
      source: SOURCE,
    });
  }

  const row = matched[0];
  const id = row.vorlage_id;
  const town = typeof params.municipality === "string" ? params.municipality.trim() : "";
  if (town.length > MAX_QUERY_LENGTH) throw new Error(`municipality is too long (max ${MAX_QUERY_LENGTH} characters).`);
  const [metaRows, cantonRows, local] = await Promise.all([
    meta.get(),
    canton.get(),
    town ? municipalityResult(Number(id), row.urnengang_datum, town) : Promise.resolve<LocalResult>({}),
  ]);

  const metaRow = metaRows.find((m) => m.vorlage_id === id);
  const metaText = (key: string) => metaRow?.[`${key}_${lang}`]?.trim() || metaRow?.[`${key}_de`]?.trim() || undefined;
  const themes = [1, 2, 3].map((k) => metaText(`thema${k}_name`)).filter((t): t is string => Boolean(t));

  const { rows: perCanton, reconciled } = onePerCanton(
    cantonRows.filter((c) => c.vorlage_id === id),
    row
  );
  const cantons = perCanton
    .sort((a, b) => Number(a.kanton_nummer) - Number(b.kanton_nummer))
    .map((c) => ({
      canton: c.kanton_bezeichnung,
      accepted: (num(c.ja_prozent) ?? 0) > 50,
      yes_percent: round(num(c.ja_prozent)),
      yes_count: num(c.stimmen_ja),
      no_count: num(c.stimmen_nein),
      turnout_percent: round(num(c.stimmbeteiligung)),
      eligible_voters: num(c.stimmberechtigte),
    }));

  let note = local.note;
  if (!note && cantons.length === 0) note = "No per-canton figures for this vote: the BFS canton series starts in 1866.";
  else if (!note && !reconciled) note = "The BFS canton rows for this vote don't add up to the national totals; trust `national`.";

  return JSON.stringify({
    id: Number(id),
    title: title(row, lang),
    date: row.urnengang_datum,
    type: metaText("typ_bfs_name"),
    themes,
    national: toNationalVote(row, lang),
    ...(local.municipality ? { municipality: local.municipality } : {}),
    cantons,
    ...(note ? { note } : {}),
    as_of: asOf(rows),
    source: local.municipality ? `${SOURCE}; municipality: VoteInfo vote-day file (Federal Chancellery, BFS)` : SOURCE,
    data_url: local.municipality ? VOTEINFO_DATA_URL : DATA_URL,
  });
}

export async function handleVoting(name: string, args: Record<string, unknown>): Promise<string> {
  switch (name) {
    case "get_voting_results":
      return handleGetVotingResults(args as { year?: number; limit?: number; lang?: string });
    case "search_votes":
      return handleSearchVotes(args as { query: string; limit?: number; lang?: string });
    case "get_vote_details":
      return handleGetVoteDetails(args as { id?: number; vote_title?: string; date?: string; municipality?: string; lang?: string });
    case "get_live_vote_results":
      return handleGetLiveVoteResults(args as { date?: string; lang?: string });
    default:
      throw new Error(`Unknown voting tool: ${name}`);
  }
}

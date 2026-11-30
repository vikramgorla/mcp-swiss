import { fetchJSON } from "../utils/http.js";
import { cached, type CachedValue } from "../utils/cache.js";
import { swissToday } from "../utils/date.js";

/**
 * The Federal Chancellery / BFS "VoteInfo" vote-day files: one JSON file per
 * federal vote day since 1981, with the result of every vote for Switzerland,
 * each canton and each municipality. On a voting Sunday the current file is
 * republished every few minutes while the cantons count.
 *
 * The list of files comes from the opendata.swiss dataset that links them.
 * The opendata.swiss/api host rejects scripted clients, so we use the CKAN host.
 * Dataset: https://opendata.swiss/en/dataset/echtzeitdaten-am-abstimmungstag-zu-eidgenoessischen-abstimmungsvorlagen
 */

const DATASET_URL =
  "https://ckan.opendata.swiss/api/3/action/package_show?id=echtzeitdaten-am-abstimmungstag-zu-eidgenoessischen-abstimmungsvorlagen";
export const VOTEINFO_DATA_URL =
  "https://opendata.swiss/en/dataset/echtzeitdaten-am-abstimmungstag-zu-eidgenoessischen-abstimmungsvorlagen";

/** Results move by the minute on a voting Sunday; past days never change. */
const LIVE_TTL_MS = 60 * 1000;
const PAST_TTL_MS = 6 * 60 * 60 * 1000;
const DAYS_TTL_MS = 60 * 60 * 1000;
/** Each file is 2-4 MB; only a slim copy is kept, for the last few days asked. */
const MAX_DAYS_CACHED = 6;

// ── Feed shape (only the parts read here) ────────────────────────────────────

export interface FeedResult {
  gebietAusgezaehlt?: boolean;
  jaStimmenInProzent?: number | null;
  jaStimmenAbsolut?: number | null;
  neinStimmenAbsolut?: number | null;
  stimmbeteiligungInProzent?: number | null;
  anzahlStimmberechtigte?: number | null;
}

interface FeedArea {
  geoLevelnummer: string;
  geoLevelname: string;
  resultat?: FeedResult;
}

interface FeedCanton extends FeedArea {
  gemeinden?: FeedArea[];
}

interface FeedVote {
  vorlagenId: number;
  vorlagenTitel?: { langKey: string; text: string }[];
  vorlageBeendet?: boolean;
  provisorisch?: boolean;
  vorlageAngenommen?: boolean | null;
  hauptvorlagenId?: number | null;
  doppeltesMehr?: boolean | null;
  staende?: {
    jaStaendeGanz?: number | null;
    neinStaendeGanz?: number | null;
    jaStaendeHalb?: number | null;
    neinStaendeHalb?: number | null;
  };
  resultat?: FeedResult;
  kantone?: FeedCanton[];
}

interface Feed {
  abstimmtag?: string;
  timestamp?: string;
  schweiz?: { vorlagen?: FeedVote[] };
}

// ── Slim copy kept in memory ─────────────────────────────────────────────────

export interface DayVote {
  id: number;
  titles: Record<string, string>;
  finished: boolean;
  provisional: boolean;
  accepted: boolean | null;
  mainVoteId: number | null;
  cantonalMajorityRequired: boolean | null;
  staende: NonNullable<FeedVote["staende"]>;
  result: FeedResult;
  cantons: Array<{ number: number; name: string; result: FeedResult }>;
  municipalities: Array<{ name: string; canton: string; result: FeedResult }>;
}

export interface VoteDay {
  date: string;
  dataTimestamp?: string;
  votes: DayVote[];
}

function slim(feed: Feed): VoteDay["votes"] {
  const votes = feed.schweiz?.vorlagen;
  if (!Array.isArray(votes)) {
    throw new Error("The VoteInfo vote-day file has an unexpected format. Try again later.");
  }
  return votes.map((v) => ({
    id: v.vorlagenId,
    titles: Object.fromEntries((v.vorlagenTitel ?? []).map((t) => [t.langKey, t.text?.trim() ?? ""])),
    finished: v.vorlageBeendet === true,
    provisional: v.provisorisch === true,
    accepted: v.vorlageAngenommen ?? null,
    mainVoteId: v.hauptvorlagenId ?? null,
    cantonalMajorityRequired: v.doppeltesMehr ?? null,
    staende: v.staende ?? {},
    result: v.resultat ?? {},
    cantons: (v.kantone ?? [])
      .map((k) => ({ number: Number(k.geoLevelnummer), name: k.geoLevelname, result: k.resultat ?? {} }))
      .sort((a, b) => a.number - b.number),
    municipalities: (v.kantone ?? []).flatMap((k) =>
      (k.gemeinden ?? []).map((g) => ({ name: g.geoLevelname, canton: k.geoLevelname, result: g.resultat ?? {} }))
    ),
  }));
}

// ── Vote days ────────────────────────────────────────────────────────────────

interface Resource {
  download_url?: string;
  url?: string;
  title?: unknown;
}

/** Recent files are named by date; older ones (BFS DAM assets) only carry it in the title. */
export function resourceDate(resource: Resource): string | undefined {
  const url = resource.download_url ?? resource.url ?? "";
  const byName = /sd-t-17-02-(\d{4})(\d{2})(\d{2})-eidgAbstimmung\.json$/.exec(url);
  if (byName) return `${byName[1]}-${byName[2]}-${byName[3]}`;
  const byTitle = /(\d{2})\.(\d{2})\.(\d{4})/.exec(JSON.stringify(resource.title ?? ""));
  return byTitle ? `${byTitle[3]}-${byTitle[2]}-${byTitle[1]}` : undefined;
}

/** YYYY-MM-DD -> file URL, for every federal vote day with a VoteInfo file. */
const voteDays = cached(DAYS_TTL_MS, async (): Promise<Map<string, string>> => {
  const pkg = await fetchJSON<{ result?: { resources?: Resource[] } }>(DATASET_URL, { timeoutMs: 60_000 });
  const days = new Map<string, string>();
  for (const r of pkg.result?.resources ?? []) {
    const url = r.download_url ?? r.url;
    const date = resourceDate(r);
    if (url && date) days.set(date, url);
  }
  if (days.size === 0) {
    throw new Error("opendata.swiss lists no VoteInfo vote-day files right now. Try again later.");
  }
  return days;
});

export async function listVoteDays(): Promise<string[]> {
  return [...(await voteDays.get()).keys()].sort();
}

const dayCache = new Map<string, CachedValue<VoteDay>>();

/** The slim vote-day data, or undefined when there is no file for that date. */
export async function getVoteDay(date: string): Promise<VoteDay | undefined> {
  const url = (await voteDays.get()).get(date);
  if (!url) return undefined;
  let entry = dayCache.get(date);
  if (!entry) {
    const ttl = date >= swissToday() ? LIVE_TTL_MS : PAST_TTL_MS;
    entry = cached(ttl, async () => {
      const feed = await fetchJSON<Feed>(url, { timeoutMs: 60_000 });
      return { date, dataTimestamp: feed.timestamp, votes: slim(feed) };
    });
    if (dayCache.size >= MAX_DAYS_CACHED) dayCache.delete(dayCache.keys().next().value as string);
    dayCache.set(date, entry);
  }
  return entry.get();
}

/** For tests: forget the day list and cached days. */
export function clearVoteInfoCache(): void {
  voteDays.clear();
  dayCache.clear();
}

import { buildUrl, fetchJSON } from "../utils/http.js";
import { cached } from "../utils/cache.js";

/**
 * BAFU (FOEN) flood danger at river and lake gauging stations: the official
 * danger level (1 no or low danger to 5 very high) that BAFU derives from the
 * latest measurement and each station's thresholds. It is the "danger levels"
 * map on hydrodaten.admin.ch, served as GeoJSON in LV95, keyless and updated
 * every 10 minutes.
 */

const STATIONS_URL = "https://www.hydrodaten.admin.ch/web-hydro-maps/hydro_sensor_warn_level.geojson";
const SEARCH_URL = "https://api3.geo.admin.ch/rest/services/api/SearchServer";
const SOURCE = "Source: FOEN/BAFU hydrological data, flood danger levels at gauging stations (hydrodaten.admin.ch)";
const MORE = "https://www.hydrodaten.admin.ch/en/current-situation";
const NEARBY_KM = 15;
const MAX_MATCHES = 10;

export const floodDangerTools = [
  {
    name: "get_flood_danger",
    description:
      "Flood danger now (level 1 low to 5 very high) at official river and lake gauges, for a river, lake, town or station id; with nothing given, any gauges above level 1 in Switzerland. Use get_water_level for raw level and temperature readings.",
    inputSchema: {
      type: "object",
      properties: {
        location: {
          type: "string",
          description: 'River, lake, town or place ("Aare", "Thunersee", "Basel", "Sion"); gauges within 15 km of a town are used if none is named after it',
        },
        station: { type: "string", description: 'BAFU station id, e.g. "2135" (Aare, Bern) as used by get_water_level' },
      },
    },
  },
];

// ── Data ─────────────────────────────────────────────────────────────────────

interface StationFeature {
  geometry?: { coordinates?: unknown } | null;
  properties?: Record<string, unknown>;
}

interface FeatureCollection {
  features?: StationFeature[];
}

export interface Station {
  id: string;
  name: string;
  water: string;
  kind: string;
  level: number | null;
  status: string;
  e: number | null;
  n: number | null;
  props: Record<string, unknown>;
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** "river_level_3" → 3; "river_missing" and "lake_not_applicable" → null. */
function levelFromIcon(icon: string): number | null {
  const m = icon.match(/_level_([1-5])$/);
  return m ? Number(m[1]) : null;
}

function statusFromIcon(icon: string, level: number | null): string {
  if (level !== null) return "ok";
  if (icon.endsWith("_not_applicable")) return "no_danger_levels";
  return "no_current_data";
}

export function toStations(data: FeatureCollection): Station[] {
  if (!Array.isArray(data?.features)) {
    throw new Error("BAFU changed the flood danger data format; please report this issue.");
  }
  return data.features.flatMap((f) => {
    const p = f.properties ?? {};
    const id = str(p.key);
    if (!id) return [];
    const icon = str(p.icon);
    const level = levelFromIcon(icon);
    const coords = Array.isArray(f.geometry?.coordinates) ? (f.geometry?.coordinates as unknown[]) : [];
    const e = typeof coords[0] === "number" ? coords[0] : null;
    const n = typeof coords[1] === "number" ? coords[1] : null;
    return [
      {
        id,
        name: str(p.label) || str(p.name) || id,
        water: str(p.hydro_body_name),
        kind: str(p.kind) || (icon.startsWith("lake") ? "lake" : "river"),
        level,
        status: statusFromIcon(icon, level),
        e,
        n,
        props: p,
      },
    ];
  });
}

const stations = cached(10 * 60 * 1000, async () => toStations(await fetchJSON<FeatureCollection>(STATIONS_URL)));

export function resetFloodDangerCache(): void {
  stations.clear();
}

// ── Formatting ───────────────────────────────────────────────────────────────

// The five levels of the Swiss natural hazards scale (natural-hazards.ch).
const LEVEL_LABELS: Record<number, string> = {
  1: "no or minor danger",
  2: "moderate danger",
  3: "considerable danger",
  4: "high danger",
  5: "very high danger",
};

const STATUS_NOTES: Record<string, string> = {
  no_danger_levels: "BAFU sets no flood danger levels for this station.",
  no_current_data: "No current measurement, so no danger level right now.",
};

function measurement(p: Record<string, unknown>) {
  const value = Number(str(p.last_value));
  if (!str(p.last_value) || !Number.isFinite(value)) return null;
  return { value, unit: str(p.unit) || str(p.unit_short) || null, at: str(p.last_measured_at) || null };
}

function thresholds(p: Record<string, unknown>) {
  const out: Record<string, string> = {};
  for (let i = 1; i <= 4; i++) {
    const t = str(p[`wl_${i}`]);
    if (t) out[`level_${i + 1}_from`] = t;
  }
  return Object.keys(out).length ? out : null;
}

function describe(s: Station, distanceKm?: number) {
  return {
    id: s.id,
    station: s.name,
    water: s.water || null,
    kind: s.kind,
    danger_level: s.level,
    danger: s.level === null ? null : LEVEL_LABELS[s.level],
    ...(STATUS_NOTES[s.status] ? { note: STATUS_NOTES[s.status] } : {}),
    measured: measurement(s.props),
    thresholds: thresholds(s.props),
    ...(distanceKm !== undefined ? { distance_km: Math.round(distanceKm * 10) / 10 } : {}),
    ...(str(s.props.failure_text) ? { station_notice: str(s.props.failure_text) } : {}),
  };
}

function brief(s: Station) {
  return { id: s.id, station: s.name, water: s.water || null, danger_level: s.level };
}

// ── Lookup ───────────────────────────────────────────────────────────────────

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Gauge labels use local names ("Rhein - Basel", "Lac Léman - St-Prex").
// Map the common English and other-language names onto them.
const PHRASES: [RegExp, string][] = [
  [/\b(lake geneva|lac de geneve|genfersee|lago lemano|lago di ginevra)\b/g, "lac leman"],
  [/\b(lake lucerne|lac des quatre cantons|lago dei quattro cantoni)\b/g, "vierwaldstattersee"],
  [/\b(lake constance|lac de constance|lago di costanza)\b/g, "bodensee"],
  [/\b(lac de bienne|lake biel)\b/g, "bielersee"],
  [/\b(lac de morat|lake murten)\b/g, "murtensee"],
];
const WORDS: Record<string, string> = { rhine: "rhein", geneva: "geneve", lucerne: "luzern", basle: "basel", berne: "bern" };
const FILLER = new Set(["lake", "river", "the", "at", "in", "near", "of", "flood", "floods", "danger", "fluss", "see"]);

function queryWords(query: string): string[] {
  let q = fold(query);
  for (const [re, to] of PHRASES) q = q.replace(re, to);
  return q
    .split(" ")
    .filter((w) => w && !FILLER.has(w))
    .map((w) => WORDS[w] ?? w);
}

/** Stations whose name, river or lake has a word starting with each query word. */
export function matchStations(all: Station[], query: string): Station[] {
  const words = queryWords(query);
  if (!words.length) return [];
  return all.filter((s) => {
    const haystack = ` ${fold(`${s.name} ${s.water}`)} `;
    return words.every((w) => haystack.includes(` ${w}`));
  });
}

interface SearchResponse {
  fuzzy?: string;
  results?: { attrs?: { label?: string; x?: number; y?: number } }[];
}

async function locate(query: string): Promise<{ label: string; e: number; n: number; fuzzy: boolean } | null> {
  const url = buildUrl(SEARCH_URL, {
    searchText: query,
    type: "locations",
    origins: "zipcode,gg25,gazetteer",
    sr: 2056,
    limit: 1,
  });
  const data = await fetchJSON<SearchResponse>(url);
  const attrs = data.results?.[0]?.attrs;
  // SearchServer in LV95: y is east, x is north.
  if (!attrs || typeof attrs.x !== "number" || typeof attrs.y !== "number") return null;
  return { label: (attrs.label ?? query).replace(/<[^>]+>/g, ""), e: attrs.y, n: attrs.x, fuzzy: data.fuzzy === "true" };
}

const byDanger = (a: Station, b: Station) => (b.level ?? 0) - (a.level ?? 0) || a.name.localeCompare(b.name);

// ── Handler ──────────────────────────────────────────────────────────────────

export async function handleFloodDanger(name: string, args: Record<string, unknown>): Promise<string> {
  if (name !== "get_flood_danger") throw new Error(`Unknown flood danger tool: ${name}`);
  const location = typeof args.location === "string" ? args.location.trim() : "";
  const stationId = typeof args.station === "string" || typeof args.station === "number" ? String(args.station).trim() : "";

  const all = await stations.get();
  const source = { provider: SOURCE, more: MORE };

  if (stationId) {
    const station = all.find((s) => s.id === stationId);
    if (!station) {
      throw new Error(
        `No flood danger levels for station "${stationId}". Only about ${all.length} BAFU gauges have them; pass a river, lake or town as location instead, or use list_hydro_stations.`
      );
    }
    return JSON.stringify({ ...describe(station), source });
  }

  if (location) {
    const named = matchStations(all, location).sort(byDanger);
    if (named.length) {
      return JSON.stringify({
        query: location,
        highest_level: highest(named),
        matches: named.length,
        stations: named.slice(0, MAX_MATCHES).map((s) => describe(s)),
        ...(named.length > MAX_MATCHES
          ? { note: `Showing the ${MAX_MATCHES} gauges with the highest danger of ${named.length}. Add a town to narrow it down ("Aare Bern").` }
          : {}),
        source,
      });
    }

    const place = await locate(location);
    if (!place) {
      throw new Error(`No river, lake, gauge or Swiss place found for "${location}". Try a river name ("Reuss"), a lake or a town.`);
    }
    const nearby = all
      .filter((s) => s.e !== null && s.n !== null)
      .map((s) => ({ s, km: Math.hypot((s.e as number) - place.e, (s.n as number) - place.n) / 1000 }))
      .filter((x) => x.km <= NEARBY_KM)
      .sort((a, b) => a.km - b.km)
      .slice(0, 5);
    if (!nearby.length) {
      throw new Error(
        `No flood gauge within ${NEARBY_KM} km of ${place.label}. Ask for the nearest river or lake by name, or call get_flood_danger with no arguments for the national picture.`
      );
    }
    return JSON.stringify({
      query: location,
      place: place.label,
      highest_level: highest(nearby.map((x) => x.s)),
      stations: nearby.map((x) => describe(x.s, x.km)),
      note: `No gauge is named after "${location}"; these are the gauges within ${NEARBY_KM} km, nearest first.${place.fuzzy ? " The place match was not exact; check it is the one meant." : ""}`,
      source,
    });
  }

  const byLevel: Record<string, number> = {};
  for (const s of all) {
    const key = s.level === null ? "unknown" : String(s.level);
    byLevel[key] = (byLevel[key] ?? 0) + 1;
  }
  const raised = all.filter((s) => (s.level ?? 0) > 1).sort(byDanger);
  return JSON.stringify({
    scope: "Switzerland",
    highest_level: highest(all),
    stations_by_level: byLevel,
    raised: raised.map(brief),
    note: raised.length
      ? "Gauges above danger level 1. Pass location or station for measurements and thresholds."
      : "No or low flood danger (level 1) at every gauge with a current measurement.",
    source,
  });
}

function highest(list: Station[]): number | null {
  const levels = list.map((s) => s.level).filter((l): l is number => l !== null);
  return levels.length ? Math.max(...levels) : null;
}

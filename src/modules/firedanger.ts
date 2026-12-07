import { buildUrl, fetchJSON } from "../utils/http.js";
import { cached } from "../utils/cache.js";
import { geometryContains, wgs84ToLv95, type PolygonGeometry } from "../utils/geo.js";

/**
 * BAFU (FOEN) forest fire danger: the daily danger level (1 low to 5 very
 * high) for each of ~140 warning regions, and the fire measures the cantons
 * have in force there (no measures, a warning, or a ban on fires in or near
 * the forest). Both layers are GeoJSON in LV95 on data.geo.admin.ch, keyless,
 * and share the same region ids. They change at most a few times a day.
 */

const DANGER_URL =
  "https://data.geo.admin.ch/ch.bafu.gefahren-waldbrand_warnung/gefahren-waldbrand_warnung/gefahren-waldbrand_warnung_2056.geojson";
const MEASURES_URL =
  "https://data.geo.admin.ch/ch.bafu.gefahren-waldbrand_praeventionsmassnahmen_kantone/gefahren-waldbrand_praeventionsmassnahmen_kantone/gefahren-waldbrand_praeventionsmassnahmen_kantone_2056.geojson";
const SEARCH_URL = "https://api3.geo.admin.ch/rest/services/api/SearchServer";
const SOURCE = "Source: FOEN/BAFU forest fire danger and cantonal fire measures (map.geo.admin.ch)";
const MORE = "https://www.waldbrandgefahr.ch";

const LANGUAGES = ["en", "de", "fr", "it"] as const;
type Language = (typeof LANGUAGES)[number];

export const fireDangerTools = [
  {
    name: "get_fire_danger",
    description:
      "Forest fire danger today (level 1 low to 5 very high) and any cantonal fire ban, for a Swiss town, postcode, coordinates or canton; with no place, the regions with raised danger or measures in force. Use before a barbecue or campfire outdoors.",
    inputSchema: {
      type: "object",
      properties: {
        location: { type: "string", description: 'Town, postcode or place ("Locarno", "3920", "Monte Generoso")' },
        lat: { type: "number", description: "Latitude (WGS84), instead of location" },
        lon: { type: "number", description: "Longitude (WGS84), with lat" },
        canton: { type: "string", description: 'Two-letter canton code ("TI", "VS") to list all its warning regions' },
        language: { type: "string", enum: LANGUAGES, description: "Region names and texts in en (default), de, fr or it" },
      },
    },
  },
];

// ── Data ─────────────────────────────────────────────────────────────────────

type Texts = Record<string, unknown>;

interface RegionFeature {
  properties?: Texts;
  geometry?: PolygonGeometry | null;
}

interface FeatureCollection {
  features?: RegionFeature[];
}

interface Region {
  id: number;
  canton: string;
  level: number;
  texts: Texts;
  geometry: PolygonGeometry | null;
}

interface Measures {
  level: number;
  texts: Texts;
}

function toRegions(data: FeatureCollection, layer: string): Region[] {
  if (!Array.isArray(data?.features)) {
    throw new Error(`BAFU changed the ${layer} data format; please report this issue.`);
  }
  return data.features.flatMap((f) => {
    const p = f.properties ?? {};
    const id = Number(p.region_id);
    const level = Number(p.level);
    if (!Number.isFinite(id) || !Number.isFinite(level)) return [];
    return [{ id, canton: String(p.canton ?? ""), level, texts: p, geometry: f.geometry ?? null }];
  });
}

const layers = cached(30 * 60 * 1000, async () => {
  const [danger, measures] = await Promise.all([
    fetchJSON<FeatureCollection>(DANGER_URL),
    fetchJSON<FeatureCollection>(MEASURES_URL),
  ]);
  const measuresById = new Map<number, Measures>(
    toRegions(measures, "fire measures").map((r) => [r.id, { level: r.level, texts: r.texts }])
  );
  return { regions: toRegions(danger, "forest fire danger"), measuresById };
});

export function resetFireDangerCache(): void {
  layers.clear();
}

// ── Formatting ───────────────────────────────────────────────────────────────

function text(texts: Texts, field: string, lang: Language): string | undefined {
  const value = texts[`${field}_${lang}`] ?? texts[`${field}_en`] ?? texts[`${field}_de`];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function describe(region: Region, measures: Measures | undefined, lang: Language) {
  return {
    region: { id: region.id, name: text(region.texts, "name", lang) ?? String(region.id), canton: region.canton },
    danger: { level: region.level, label: text(region.texts, "title", lang) ?? null },
    fire_measures: measures
      ? {
          level: measures.level,
          in_force: measures.level > 1,
          label: text(measures.texts, "title", lang) ?? null,
          details: text(measures.texts, "description", lang) ?? null,
        }
      : null,
    valid_from: typeof region.texts.valid_from === "string" ? region.texts.valid_from : null,
  };
}

function brief(region: Region, measures: Measures | undefined, lang: Language) {
  return {
    name: text(region.texts, "name", lang) ?? String(region.id),
    canton: region.canton,
    danger_level: region.level,
    measures: measures && measures.level > 1 ? (text(measures.texts, "short_title", lang) ?? text(measures.texts, "title", lang) ?? null) : null,
  };
}

// ── Place lookup ─────────────────────────────────────────────────────────────

interface SearchResponse {
  fuzzy?: string;
  results?: { attrs?: { label?: string; x?: number; y?: number } }[];
}

async function locate(query: string): Promise<{ label: string; e: number; n: number; fuzzy: boolean }> {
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
  if (!attrs || typeof attrs.x !== "number" || typeof attrs.y !== "number") {
    throw new Error(`No Swiss place found for "${query}". Try a postcode, a town name or lat/lon.`);
  }
  return { label: (attrs.label ?? query).replace(/<[^>]+>/g, ""), e: attrs.y, n: attrs.x, fuzzy: data.fuzzy === "true" };
}

// ── Handler ──────────────────────────────────────────────────────────────────

export async function handleFireDanger(name: string, args: Record<string, unknown>): Promise<string> {
  if (name !== "get_fire_danger") throw new Error(`Unknown fire danger tool: ${name}`);
  const lang: Language = LANGUAGES.includes(args.language as Language) ? (args.language as Language) : "en";
  const location = typeof args.location === "string" ? args.location.trim() : "";
  const lat = args.lat as number | undefined;
  const lon = args.lon as number | undefined;
  const canton = typeof args.canton === "string" ? args.canton.trim().toUpperCase() : "";

  if ((lat === undefined) !== (lon === undefined)) throw new Error("Give both lat and lon, or a location instead.");

  const { regions, measuresById } = await layers.get();
  const source = { provider: SOURCE, more: MORE };

  if (location || lat !== undefined) {
    let place: string | undefined;
    let note: string | undefined;
    let e: number;
    let n: number;
    if (lat !== undefined && lon !== undefined) {
      [e, n] = wgs84ToLv95(lat, lon);
    } else {
      const found = await locate(location);
      ({ e, n } = found);
      place = found.label;
      if (found.fuzzy) note = `No exact match for "${location}"; this is the closest place found. Check it is the one meant.`;
    }
    const region = regions.find((r) => geometryContains(r.geometry, e, n));
    if (!region) {
      throw new Error(
        "No forest fire warning region covers this point: it may be outside Switzerland and Liechtenstein, or on a lake. Try a nearby town, or a canton."
      );
    }
    return JSON.stringify({
      ...(place ? { place } : {}),
      ...describe(region, measuresById.get(region.id), lang),
      ...(note ? { note } : {}),
      source,
    });
  }

  if (canton) {
    const inCanton = regions.filter((r) => r.canton === canton);
    if (!inCanton.length) {
      const known = [...new Set(regions.map((r) => r.canton))].sort().join(", ");
      throw new Error(`Unknown canton "${canton}". Use a two-letter code: ${known}.`);
    }
    inCanton.sort((a, b) => b.level - a.level || a.id - b.id);
    return JSON.stringify({
      canton,
      highest_level: Math.max(...inCanton.map((r) => r.level)),
      measures_in_force: inCanton.some((r) => (measuresById.get(r.id)?.level ?? 1) > 1),
      regions: inCanton.map((r) => brief(r, measuresById.get(r.id), lang)),
      source,
    });
  }

  const byLevel: Record<string, number> = {};
  for (const r of regions) byLevel[r.level] = (byLevel[r.level] ?? 0) + 1;
  const notable = regions
    .filter((r) => r.level > 1 || (measuresById.get(r.id)?.level ?? 1) > 1)
    .sort((a, b) => b.level - a.level || a.canton.localeCompare(b.canton) || a.id - b.id);
  return JSON.stringify({
    scope: "Switzerland and Liechtenstein",
    highest_level: regions.length ? Math.max(...regions.map((r) => r.level)) : null,
    regions_by_level: byLevel,
    raised_or_restricted: notable.map((r) => brief(r, measuresById.get(r.id), lang)),
    note: notable.length
      ? "Regions with danger above 1 (low) or cantonal fire measures in force. Pass location or canton for details."
      : "Low forest fire danger and no cantonal fire measures anywhere.",
    source,
  });
}

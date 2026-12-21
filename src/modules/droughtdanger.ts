import { fetchJSON } from "../utils/http.js";
import { cached } from "../utils/cache.js";
import { geometryContains, wgs84ToLv95, type PolygonGeometry } from "../utils/geo.js";
import { findPlace } from "../utils/place.js";

/**
 * BAFU (FOEN) drought warning map: the current drought danger for each of
 * about 38 Swiss regions, from a weekly expert assessment by MeteoSwiss and
 * FOEN of rain, soil moisture and river flow. Only levels 1 (no or minor),
 * 2 (moderate) and 4 (high) are issued. GeoJSON in LV95 on data.geo.admin.ch,
 * keyless, updated about once a week.
 */

const DROUGHT_URL =
  "https://data.geo.admin.ch/ch.bafu.trockenheitswarnkarte/trockenheitswarnkarte/trockenheitswarnkarte_2056.json";
const SOURCE = "Source: FOEN/BAFU drought warning map (trockenheit.admin.ch)";
const MORE = "https://www.trockenheit.admin.ch";

const LANGUAGES = ["en", "de", "fr", "it"] as const;
type Language = (typeof LANGUAGES)[number];

export const droughtDangerTools = [
  {
    name: "get_drought_danger",
    description:
      "Drought danger this week (level 1 none or minor, 2 moderate, 4 high) for a place in Switzerland, coordinates or a drought region; with no place, the regions with raised danger. Weekly FOEN/MeteoSwiss assessment of rain, soil moisture and river flow.",
    inputSchema: {
      type: "object",
      properties: {
        location: {
          type: "string",
          description: 'Town, postcode, place or drought region name ("Sion", "8400", "Sottoceneri", "Goms")',
        },
        lat: { type: "number", description: "Latitude (WGS84), instead of location" },
        lon: { type: "number", description: "Longitude (WGS84), with lat" },
        language: { type: "string", enum: LANGUAGES, description: "Region names and labels in en (default), de, fr or it" },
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

interface DroughtMap {
  features?: RegionFeature[];
  creation_time?: string;
}

export interface DroughtRegion {
  id: number;
  level: number;
  texts: Texts;
  geometry: PolygonGeometry | null;
}

function toRegions(data: DroughtMap): DroughtRegion[] {
  if (!Array.isArray(data?.features)) {
    throw new Error("BAFU changed the drought warning map format; please report this issue.");
  }
  return data.features.flatMap((f) => {
    const p = f.properties ?? {};
    const id = Number(p.ID ?? p.id);
    const level = Number(p.warnlevel ?? p.level);
    if (!Number.isFinite(id) || !Number.isFinite(level)) return [];
    return [{ id, level, texts: p, geometry: f.geometry ?? null }];
  });
}

/** "17.12.2026 17:00" (Swiss local time) to "2026-12-17T17:00"; anything else passes through. */
function issuedAt(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const m = value.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{2}):(\d{2}))?$/);
  if (!m) return value.trim();
  return `${m[3]}-${m[2]}-${m[1]}${m[4] ? `T${m[4]}:${m[5]}` : ""}`;
}

// The map changes about once a week; three hours keeps it fresh enough.
const layer = cached(3 * 60 * 60 * 1000, async () => {
  const data = await fetchJSON<DroughtMap>(DROUGHT_URL);
  return { regions: toRegions(data), issued: issuedAt(data.creation_time) };
});

export function resetDroughtDangerCache(): void {
  layer.clear();
}

// ── Formatting ───────────────────────────────────────────────────────────────

const LABELS: Record<number, string> = { 1: "no or minor danger", 2: "moderate danger", 3: "considerable danger", 4: "high danger", 5: "very high danger" };

function text(texts: Texts, field: string, lang: Language): string | undefined {
  const value = texts[`${field}_${lang}`] ?? texts[`${field}_en`] ?? texts[`${field}_de`];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function regionName(r: DroughtRegion, lang: Language): string {
  return text(r.texts, "name", lang) ?? String(r.id);
}

function label(r: DroughtRegion, lang: Language): string {
  return text(r.texts, "info", lang) ?? LABELS[r.level] ?? `level ${r.level}`;
}

function describe(r: DroughtRegion, lang: Language) {
  return {
    region: { id: r.id, name: regionName(r, lang) },
    danger: { level: r.level, label: label(r, lang) },
    valid_from: typeof r.texts.valid_from === "string" ? r.texts.valid_from : null,
  };
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** A drought region whose name in any language equals the query. */
function regionByName(regions: DroughtRegion[], query: string): DroughtRegion | undefined {
  const q = fold(query);
  if (!q) return undefined;
  return regions.find((r) =>
    ["de", "en", "fr", "it", "rm"].some((l) => {
      const v = r.texts[`name_${l}`];
      return typeof v === "string" && fold(v) === q;
    })
  );
}

// ── Handler ──────────────────────────────────────────────────────────────────

export async function handleDroughtDanger(name: string, args: Record<string, unknown>): Promise<string> {
  if (name !== "get_drought_danger") throw new Error(`Unknown drought danger tool: ${name}`);
  const lang: Language = LANGUAGES.includes(args.language as Language) ? (args.language as Language) : "en";
  const location = typeof args.location === "string" ? args.location.trim() : "";
  const lat = args.lat as number | undefined;
  const lon = args.lon as number | undefined;

  if ((lat === undefined) !== (lon === undefined)) throw new Error("Give both lat and lon, or a location instead.");

  const { regions, issued } = await layer.get();
  const source = { provider: SOURCE, more: MORE };

  if (location || lat !== undefined) {
    let place: string | undefined;
    let note: string | undefined;
    let region = location ? regionByName(regions, location) : undefined;
    if (!region) {
      let e: number;
      let n: number;
      if (lat !== undefined && lon !== undefined) {
        [e, n] = wgs84ToLv95(lat, lon);
      } else {
        const found = await findPlace(location);
        if (!found) throw new Error(`No Swiss place found for "${location}". Try a postcode, a town name or lat/lon.`);
        ({ e, n } = found);
        place = found.label;
        if (found.fuzzy) note = `No exact match for "${location}"; this is the closest place found. Check it is the one meant.`;
      }
      region = regions.find((r) => geometryContains(r.geometry, e, n));
      if (!region) {
        throw new Error(
          "No drought warning region covers this point: it may be outside Switzerland or on a lake. Try a nearby town."
        );
      }
    }
    return JSON.stringify({
      ...(place ? { place } : {}),
      ...describe(region, lang),
      issued,
      ...(note ? { note } : {}),
      source,
    });
  }

  const byLevel: Record<string, number> = {};
  for (const r of regions) byLevel[r.level] = (byLevel[r.level] ?? 0) + 1;
  const raised = regions
    .filter((r) => r.level > 1)
    .sort((a, b) => b.level - a.level || regionName(a, lang).localeCompare(regionName(b, lang)));
  return JSON.stringify({
    scope: "Switzerland",
    highest_level: regions.length ? Math.max(...regions.map((r) => r.level)) : null,
    regions_by_level: byLevel,
    raised: raised.map((r) => ({ id: r.id, name: regionName(r, lang), level: r.level, label: label(r, lang) })),
    note: raised.length
      ? "Regions with drought danger above level 1. Pass a location for one region."
      : "No or minor drought danger in every region.",
    issued,
    valid_from: typeof regions[0]?.texts.valid_from === "string" ? regions[0].texts.valid_from : null,
    source,
  });
}

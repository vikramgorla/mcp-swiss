import { buildUrl, fetchJSON, fetchLatin1Text } from "../utils/http.js";
import { cached, type CachedValue } from "../utils/cache.js";
import { parseCsv, type CsvRow } from "../utils/csv.js";
import { wgs84ToLv95 } from "../utils/geo.js";
import { findPlace } from "../utils/place.js";
import { findPoint, forecastPoints } from "./forecast.js";

/**
 * Climate normals: the typical weather by month at MeteoSwiss's 29 climate
 * stations (Swiss National Basic Climatological Network, NBCN), from their
 * homogenised monthly series (Open Government Data, collection
 * ch.meteoschweiz.ogd-nbcn on data.geo.admin.ch, keyless).
 *
 * The normals are the 1991-2020 averages of the homogenised monthly values,
 * which is how MeteoSwiss defines its norm 9120 (the file's own deviation
 * columns, th9120mv etc., are measured against the same numbers). How recent
 * months compare with normal comes straight from those deviation columns.
 * One file per station, about 200 KB, updated monthly.
 */

const BASE = "https://data.geo.admin.ch/ch.meteoschweiz.ogd-nbcn";
const STATIONS_URL = `${BASE}/ogd-nbcn_meta_stations.csv`;
const SOURCE = "Source: MeteoSwiss, climate stations, homogeneous data series (Open Government Data)";
const MORE = "https://www.meteoswiss.admin.ch/services-and-publications/service/open-data.html";

const NORMAL_FROM = 1991;
const NORMAL_TO = 2020;
/** Years a month needs in the normal period for its average to be given. */
const MIN_YEARS = 25;
const MAX_RECENT = 24;
const DEFAULT_RECENT = 6;
/** Further than this from the nearest climate station, the place is not in Switzerland. */
const MAX_DISTANCE_KM = 60;
/** Beyond this, warn that the station's climate may differ from the place's. */
const FAR_KM = 20;
/** Station choice weighs 100 m of altitude difference like 2.5 km of distance. */
const METRES_PER_KM = 40;
const HEIGHT_URL = "https://api3.geo.admin.ch/rest/services/height";

/** Homogenised monthly columns read from the station file. */
const COLUMNS = {
  temp: "ths200m0",
  high: "ths2dymx",
  low: "ths2dymn",
  rain: "rhs150m0",
  rainDays: "rhs001m0",
  sunshine: "shs000m0", // minutes
  frostDays: "ths00nm0",
  summerDays: "ths25xm0",
  tempDeviation: "th9120mv", // °C from normal
  rainRatio: "rh9120mv", // % of normal
  sunshineRatio: "sh9120mv", // % of normal
} as const;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const climateTools = [
  {
    name: "get_climate_normals",
    description:
      "Typical weather for a Swiss place by month: 1991-2020 averages of daily highs and lows, rain, rainy days and sunshine at the nearest MeteoSwiss climate station, and how recent months compared with normal (warmer, wetter, sunnier).",
    inputSchema: {
      type: "object",
      properties: {
        location: {
          type: "string",
          description: 'Town, postcode or climate station name or code ("Lugano", "3920", "Davos", "SMA")',
        },
        lat: { type: "number", description: "Latitude (WGS84), instead of location" },
        lon: { type: "number", description: "Longitude (WGS84), with lat" },
        month: { type: "number", description: "Only this month (1-12); recent then lists the same month in past years" },
        recent: {
          type: "number",
          description: `How many recent months to compare with normal (0-${MAX_RECENT}, default ${DEFAULT_RECENT}); with month, how many past years`,
        },
      },
    },
  },
];

// ── Stations ─────────────────────────────────────────────────────────────────

export interface ClimateStation {
  abbr: string;
  name: string;
  canton: string;
  altitude_m: number | null;
  e: number;
  n: number;
}

export function toStations(rows: CsvRow[]): ClimateStation[] {
  const stations = rows.flatMap((r) => {
    const abbr = r.station_abbr?.toUpperCase();
    const e = Number(r.station_coordinates_lv95_east);
    const n = Number(r.station_coordinates_lv95_north);
    if (!abbr || !Number.isFinite(e) || !Number.isFinite(n) || !e || !n) return [];
    const altitude = Number(r.station_height_masl);
    return [
      {
        abbr,
        name: r.station_name || abbr,
        canton: r.station_canton ?? "",
        altitude_m: r.station_height_masl && Number.isFinite(altitude) ? Math.round(altitude) : null,
        e,
        n,
      },
    ];
  });
  if (!stations.length) {
    throw new Error("MeteoSwiss changed the climate station list format; please report this issue.");
  }
  return stations;
}

const stationList = cached(24 * 60 * 60 * 1000, async () =>
  toStations(parseCsv(await fetchLatin1Text(STATIONS_URL, { headers: { Accept: "text/csv" } }), { delimiter: ";", trim: true }))
);

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** A station whose code, full name or a part of its name ("Zürich / Fluntern") equals the query. */
export function stationByName(stations: ClimateStation[], query: string): ClimateStation | undefined {
  const q = fold(query);
  if (!q) return undefined;
  return (
    stations.find((s) => fold(s.abbr) === q || fold(s.name) === q) ??
    stations.find((s) => s.name.split("/").some((part) => fold(part) === q))
  );
}

/**
 * The best station for a point: the nearest one, with altitude difference
 * counted as extra distance when the point's height is known, so Interlaken
 * gets Meiringen rather than the nearer Jungfraujoch.
 */
export function nearestStation(
  stations: ClimateStation[],
  e: number,
  n: number,
  height?: number | null
): { station: ClimateStation; km: number } {
  let best = stations[0];
  let bestCost = Infinity;
  let bestKm = Infinity;
  for (const s of stations) {
    const km = Math.hypot(s.e - e, s.n - n) / 1000;
    const climb = height != null && s.altitude_m != null ? Math.abs(s.altitude_m - height) / METRES_PER_KM : 0;
    if (km + climb < bestCost) {
      best = s;
      bestCost = km + climb;
      bestKm = km;
    }
  }
  return { station: best, km: Math.round(bestKm * 10) / 10 };
}

/** Ground height in metres from swisstopo, or null if the service fails. */
async function heightAt(e: number, n: number): Promise<number | null> {
  try {
    const data = await fetchJSON<{ height?: string | number }>(
      buildUrl(HEIGHT_URL, { easting: Math.round(e), northing: Math.round(n), sr: 2056 }),
      { timeoutMs: 10_000 }
    );
    const h = Number(data?.height);
    return Number.isFinite(h) ? h : null;
  } catch {
    return null;
  }
}

// ── Monthly series ───────────────────────────────────────────────────────────

export interface MonthRow {
  year: number;
  month: number;
  values: Record<keyof typeof COLUMNS, number | null>;
}

function value(raw: string | undefined): number | null {
  if (raw === undefined || raw === "" || raw === "-") return null;
  const v = Number(raw);
  return Number.isFinite(v) ? v : null;
}

export function toMonthRows(rows: CsvRow[]): MonthRow[] {
  if (rows.length && !(COLUMNS.temp in rows[0] && COLUMNS.rain in rows[0])) {
    throw new Error("MeteoSwiss changed the climate station file format; please report this issue.");
  }
  return rows.flatMap((r) => {
    const m = (r.reference_timestamp ?? "").match(/^(\d{2})\.(\d{2})\.(\d{4})/);
    if (!m) return [];
    const values = {} as MonthRow["values"];
    for (const [key, column] of Object.entries(COLUMNS)) {
      values[key as keyof typeof COLUMNS] = value(r[column]);
    }
    return [{ year: Number(m[3]), month: Number(m[2]), values }];
  });
}

const series = new Map<string, CachedValue<MonthRow[]>>();

function monthlySeries(abbr: string): Promise<MonthRow[]> {
  let entry = series.get(abbr);
  if (!entry) {
    const code = abbr.toLowerCase();
    entry = cached(12 * 60 * 60 * 1000, async () =>
      toMonthRows(
        parseCsv(await fetchLatin1Text(`${BASE}/${code}/ogd-nbcn_${code}_m.csv`, { headers: { Accept: "text/csv" } }), {
          delimiter: ";",
          trim: true,
        })
      )
    );
    series.set(abbr, entry);
  }
  return entry.get();
}

export function resetClimateCache(): void {
  stationList.clear();
  series.clear();
}

// ── Normals ──────────────────────────────────────────────────────────────────

const round = (v: number | null, digits = 1): number | null =>
  v === null ? null : Math.round(v * 10 ** digits) / 10 ** digits;

function mean(values: (number | null)[]): number | null {
  const present = values.filter((v): v is number => v !== null);
  return present.length >= MIN_YEARS ? present.reduce((a, b) => a + b, 0) / present.length : null;
}

export interface MonthNormal {
  month: number;
  name: string;
  mean_temp_c: number | null;
  high_c: number | null;
  low_c: number | null;
  rain_mm: number | null;
  rain_days: number | null;
  sunshine_hours: number | null;
  frost_days: number | null;
  summer_days: number | null;
}

export function monthlyNormals(rows: MonthRow[]): MonthNormal[] {
  return MONTHS.map((name, i) => {
    const inPeriod = rows.filter((r) => r.month === i + 1 && r.year >= NORMAL_FROM && r.year <= NORMAL_TO);
    const avg = (key: keyof typeof COLUMNS) => mean(inPeriod.map((r) => r.values[key]));
    const sunshine = avg("sunshine");
    return {
      month: i + 1,
      name,
      mean_temp_c: round(avg("temp")),
      high_c: round(avg("high")),
      low_c: round(avg("low")),
      rain_mm: round(avg("rain"), 0),
      rain_days: round(avg("rainDays")),
      sunshine_hours: sunshine === null ? null : Math.round(sunshine / 60),
      frost_days: round(avg("frostDays")),
      summer_days: round(avg("summerDays")),
    };
  });
}

function yearNormal(normals: MonthNormal[]) {
  const all = <K extends keyof MonthNormal>(key: K) => normals.map((n) => n[key] as number | null);
  const total = (key: keyof MonthNormal, digits: number) => {
    const v = all(key);
    return v.every((x) => x !== null) ? round((v as number[]).reduce((a, b) => a + b, 0), digits) : null;
  };
  const temps = all("mean_temp_c");
  return {
    mean_temp_c: temps.every((x) => x !== null) ? round((temps as number[]).reduce((a, b) => a + b, 0) / 12) : null,
    rain_mm: total("rain_mm", 0),
    rain_days: total("rain_days", 0),
    sunshine_hours: total("sunshine_hours", 0),
    frost_days: total("frost_days", 0),
    summer_days: total("summer_days", 0),
  };
}

function describeRecent(r: MonthRow) {
  const sunshine = r.values.sunshine;
  return {
    month: `${r.year}-${String(r.month).padStart(2, "0")}`,
    mean_temp_c: r.values.temp,
    temp_vs_normal_c: r.values.tempDeviation,
    rain_mm: r.values.rain,
    rain_percent_of_normal: r.values.rainRatio,
    sunshine_hours: sunshine === null ? null : Math.round(sunshine / 60),
    sunshine_percent_of_normal: r.values.sunshineRatio,
  };
}

// ── Handler ──────────────────────────────────────────────────────────────────

function intArg(raw: unknown, name: string, min: number, max: number): number | undefined {
  if (raw === undefined || raw === null || raw === "") return undefined;
  const v = Number(raw);
  if (!Number.isInteger(v) || v < min || v > max) throw new Error(`${name} must be a whole number from ${min} to ${max}.`);
  return v;
}

export async function handleClimate(name: string, args: Record<string, unknown>): Promise<string> {
  if (name !== "get_climate_normals") throw new Error(`Unknown climate tool: ${name}`);
  const location = typeof args.location === "string" ? args.location.trim() : "";
  const lat = args.lat as number | undefined;
  const lon = args.lon as number | undefined;
  const month = intArg(args.month, "month", 1, 12);
  const recentCount = intArg(args.recent, "recent", 0, MAX_RECENT) ?? (month ? 5 : DEFAULT_RECENT);

  if ((lat === undefined) !== (lon === undefined)) throw new Error("Give both lat and lon, or a location instead.");
  if (!location && lat === undefined) {
    throw new Error('Give a location (town, postcode or climate station such as "Bern" or "SMA") or lat and lon.');
  }

  const stations = await stationList.get();
  let station = location ? stationByName(stations, location) : undefined;
  let place: string | undefined;
  let km = 0;
  let placeHeight: number | null | undefined;
  const notes: string[] = [];

  if (!station) {
    let e: number;
    let n: number;
    let height: number | null;
    if (lat !== undefined && lon !== undefined) {
      [e, n] = wgs84ToLv95(lat, lon);
      height = await heightAt(e, n);
    } else {
      // MeteoSwiss's own postcode and station points carry the town's height;
      // a municipality's centre from swisstopo can sit high above the town.
      const point = findPoint(await forecastPoints().catch(() => []), location);
      if (point) {
        [e, n] = wgs84ToLv95(point.lat, point.lon);
        height = point.height_m;
        place = point.postcode ? `${point.postcode} ${point.name}` : point.name;
      } else {
        const found = await findPlace(location);
        if (!found) throw new Error(`No Swiss place found for "${location}". Try a postcode, a town name or lat/lon.`);
        ({ e, n } = found);
        place = found.label;
        height = await heightAt(e, n);
        if (found.fuzzy) notes.push(`No exact match for "${location}"; this is the closest place found. Check it is the one meant.`);
      }
    }
    ({ station, km } = nearestStation(stations, e, n, height));
    if (km > MAX_DISTANCE_KM) {
      throw new Error("This point is not in Switzerland: climate normals cover the 29 Swiss climate stations only.");
    }
    placeHeight = height === null ? null : Math.round(height);
    const climb = height !== null && station.altitude_m !== null ? Math.abs(station.altitude_m - height) : 0;
    if (km > FAR_KM || climb > 300) {
      notes.push(
        `The closest-matching climate station is ${km} km away at ${station.altitude_m ?? "?"} m` +
          (placeHeight !== null ? ` (the place is at about ${placeHeight} m)` : "") +
          "; the place's own climate can differ, above all with altitude."
      );
    }
  }

  const rows = await monthlySeries(station.abbr);
  if (!rows.length) throw new Error(`MeteoSwiss has no monthly data for ${station.name} right now. Try again later.`);
  const normals = monthlyNormals(rows);
  const withData = rows.filter((r) => r.values.temp !== null || r.values.rain !== null);
  const latest = withData[withData.length - 1];
  const recent = (month ? withData.filter((r) => r.month === month) : withData).slice(-recentCount).reverse();

  return JSON.stringify({
    ...(place ? { place } : {}),
    ...(placeHeight != null ? { place_altitude_m: placeHeight } : {}),
    station: {
      abbr: station.abbr,
      name: station.name,
      canton: station.canton,
      altitude_m: station.altitude_m,
      ...(place || lat !== undefined ? { distance_km: km } : {}),
    },
    period: `${NORMAL_FROM}-${NORMAL_TO}`,
    normals: month ? [normals[month - 1]] : normals,
    ...(month ? {} : { year: yearNormal(normals) }),
    ...(recentCount ? { recent: recent.map(describeRecent) } : {}),
    data_until: latest ? `${latest.year}-${String(latest.month).padStart(2, "0")}` : null,
    ...(notes.length ? { note: notes.join(" ") } : {}),
    source: { provider: SOURCE, more: MORE },
  });
}

import { buildUrl, fetchJSON } from "./http.js";

/**
 * Place lookup on swisstopo's SearchServer: a postcode, municipality or named
 * place to one point in Swiss LV95, for modules that then find the map region
 * or station around it (BAFU fire and flood danger).
 */

const SEARCH_URL = "https://api3.geo.admin.ch/rest/services/api/SearchServer";

interface SearchResponse {
  fuzzy?: string;
  results?: { attrs?: { label?: string; x?: number; y?: number } }[];
}

export interface Place {
  /** SearchServer's label without its HTML tags ("Locarno (TI)"). */
  label: string;
  /** LV95 east. */
  e: number;
  /** LV95 north. */
  n: number;
  /** True when SearchServer found no exact match and returned the closest one. */
  fuzzy: boolean;
}

/** The best match for a Swiss place in LV95, or null when nothing matches. */
export async function findPlace(query: string): Promise<Place | null> {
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

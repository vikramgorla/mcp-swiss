/**
 * Coordinate and geometry helpers shared by modules that work with Swiss
 * map data (geo.admin.ch, SLF, BAFU).
 */

/**
 * WGS84 (lat, lon) to Swiss LV95 (E, N) using swisstopo's approximate
 * formula (accurate to about a metre). Not rounded.
 */
export function wgs84ToLv95(lat: number, lon: number): [number, number] {
  const latAux = (lat * 3600 - 169028.66) / 10000;
  const lonAux = (lon * 3600 - 26782.5) / 10000;
  const e =
    2600072.37 +
    211455.93 * lonAux -
    10938.51 * lonAux * latAux -
    0.36 * lonAux * latAux * latAux -
    44.54 * lonAux * lonAux * lonAux;
  const n =
    1200147.07 +
    308807.95 * latAux +
    3745.25 * lonAux * lonAux +
    76.63 * latAux * latAux -
    194.56 * lonAux * lonAux * latAux +
    119.79 * latAux * latAux * latAux;
  return [e, n];
}

/** Ray casting against one linear ring of [x, y] points. */
function inRing(x: number, y: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** True when (x, y) is inside the outer ring and outside every hole. */
export function inPolygon(x: number, y: number, rings: number[][][]): boolean {
  if (!rings.length || !inRing(x, y, rings[0])) return false;
  return !rings.slice(1).some((hole) => inRing(x, y, hole));
}

export interface PolygonGeometry {
  type?: string;
  coordinates?: unknown;
}

/**
 * True when a GeoJSON Polygon or MultiPolygon contains (x, y). The point must
 * be in the geometry's own axis order and CRS ([lon, lat] for WGS84, [E, N]
 * for LV95). Other geometry types never contain a point.
 */
export function geometryContains(geometry: PolygonGeometry | null | undefined, x: number, y: number): boolean {
  if (!geometry?.coordinates) return false;
  if (geometry.type === "Polygon") return inPolygon(x, y, geometry.coordinates as number[][][]);
  if (geometry.type === "MultiPolygon") {
    return (geometry.coordinates as number[][][][]).some((poly) => inPolygon(x, y, poly));
  }
  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// India state geometry for the 3D map
// Boundaries: DataMeet India community (github.com/datameet/maps, States/Admin2),
// CC BY 4.0 — simplified with mapshaper. See src/lib/geo/indiaStates.json.
// ─────────────────────────────────────────────────────────────────────────────

import geo from './geo/indiaStates.json';

const CENTER_LNG = 82.5;
const CENTER_LAT = 22.5;
const SCALE = 0.36;
// Longitude degrees shrink with latitude; scaling by cos(centre latitude) keeps India's proportions.
const LNG_FACTOR = Math.cos((CENTER_LAT * Math.PI) / 180);

/** Map projection: lng/lat → local map X/Y (roughly −6…+6 units). */
export function projectToMap(lng: number, lat: number): [number, number] {
  return [(lng - CENTER_LNG) * SCALE * LNG_FACTOR, (lat - CENTER_LAT) * SCALE];
}

/** A polygon as projected rings: [outer, ...holes], each a flat [x0, y0, x1, y1, …] array. */
export type ProjectedPolygon = number[][];

let cache: Record<string, ProjectedPolygon[]> | null = null;

/** Decode the delta-encoded boundary file into projected polygons per state code. */
export function getStatePolygons(): Record<string, ProjectedPolygon[]> {
  if (cache) return cache;
  const out: Record<string, ProjectedPolygon[]> = {};
  for (const [code, polygons] of Object.entries((geo as { states: Record<string, number[][][]> }).states)) {
    out[code] = polygons.map((rings) =>
      rings.map((delta) => {
        const pts = new Array<number>(delta.length);
        let lng = 0;
        let lat = 0;
        for (let i = 0; i < delta.length; i += 2) {
          lng += delta[i];
          lat += delta[i + 1];
          const [x, y] = projectToMap(lng / 100, lat / 100);
          pts[i] = x;
          pts[i + 1] = y;
        }
        return pts;
      })
    );
  }
  cache = out;
  return out;
}

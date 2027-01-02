/*! Open Historia — the places on one tile of the Atlas's street map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The bars, banks, shops and the like the street map has on a tile, out of the same tile the plots are found in (plots/plotWorker.js), so nothing more is fetched. Pure.
import { kindOfPlace } from "../../../runtime/placeKinds.js";
import { TILE_KM } from "../plots/findPlots.js";
import { WORLD_KM } from "../geometry.js";

export const PLACES_LAYER = { poi: ["name", "name:en", "name:latin", "class", "subclass", "rank"] };
const NAME_MOST = 80, LAST = 99;
/** `points`: the tile's `poi` layer (streetTile.js). Gives [{ name, kind, one, rank, u, v }], where on the tile, nought to one. Those with no name are left out, and those just over its edge, which the next tile has. */
export const placesIn = (points) => points.flatMap((one) => {
  const is = kindOfPlace(one), name = String(one["name:en"] || one["name:latin"] || one.name || "").replace(/\s+/g, " ").trim().slice(0, NAME_MOST).trim(), [u, v] = one.lines[0] || [];
  return is && name && u >= 0 && u < 1 && v >= 0 && v < 1 ? [{ name, kind: is.kind, one: is.one, ...(is.sells ? { sells: is.sells } : {}), rank: Number(one.rank) || LAST, u, v }] : [];
});
// Two of the same name this near each other are one, drawn twice (a shop with two doors).
const ONE_KM = 0.03;
/** The places on several tiles, each where it is on the map in kilometres: `tiles`: [{ x, y, places }]. */
export const placesOn = (tiles) => {
  const out = [], by = new Map();
  for (const { x, y, places } of tiles) for (const { u, v, ...one } of places) {
    const at = [(x + u) * TILE_KM - WORLD_KM / 2, (y + v) * TILE_KM - WORLD_KM / 2], key = `${one.kind}|${one.name}`, had = by.get(key) || [];
    if (had.some(([a, b]) => Math.hypot(a - at[0], b - at[1]) < ONE_KM)) continue;
    by.set(key, [...had, at]);
    out.push({ ...one, id: `${key}|${Math.round(at[0] * 1000)}|${Math.round(at[1] * 1000)}`, x: at[0], y: at[1] });
  }
  return out;
};

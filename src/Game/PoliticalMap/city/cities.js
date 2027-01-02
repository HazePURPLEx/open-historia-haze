/*! Open Historia — the cities one can look down into © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we don't need to render the whole map every city but when you zoom in major city like london you see this" (HazePURPLEx, 2027-01-01). A city here is one line: its name as
// the game's own list of towns has it, where its middle is, and how far from there still counts as it, in kilometres on the ground. London first; others once he has seen it.
import { EARTH_KM, placeOf, scaleOfZoom } from "../geometry.js";

export const CITIES = Object.freeze([{ id: "london", name: "London", lng: -0.1276, lat: 51.5072, reach: 24 }]);

// From as near as this the map becomes the city, and from as far as this it is the map again. (Apart, or it would go back and forth on the edge of it.)
export const INTO_ZOOM = 12.2, OUT_ZOOM = 11.9;
export const INTO_K = scaleOfZoom(INTO_ZOOM);
// How far over he leans, by how near he is: nearly straight down where it begins, and then as from a hill.
const LEAN = [[OUT_ZOOM, 0], [12.6, 30], [14, 56], [15.5, 62]];
export const leanAt = (zoom) => {
  const next = LEAN.findIndex(([at]) => zoom < at); if (next === 0) return LEAN[0][1]; if (next < 0) return LEAN.at(-1)[1];
  const [a, low] = LEAN[next - 1], [b, high] = LEAN[next];
  return low + (high - low) * (zoom - a) / (b - a);
};
// From as near as this one is made ready, out of sight.
const READY_K = scaleOfZoom(10.6);
/** The city in the middle of a view of the flat map, { x, y, k } in its kilometres, or null. `least`: how near he has to be. */
export const cityAt = ({ x, y, k }, least = INTO_K) => {
  if (!(k >= least)) return null;
  return CITIES.find((one) => { const [cx, cy] = placeOf(one.lng, one.lat), deep = Math.cosh(cy / EARTH_KM); return Math.hypot(x - cx, y - cy) / deep < one.reach; }) || null;
};
export const cityNear = (view) => cityAt(view, READY_K);

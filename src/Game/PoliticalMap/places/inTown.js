/*! Open Historia — which places are in the town he is in, and how far from him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A place belongs to the town nearest to it, as everything on the map does (runtime/placeProperty.js nearestTown), and what is shown is that of the town he is in. Pure.
import { normalizeCharacter } from "../../../runtime/character.js";
import { earthNow } from "../../../runtime/goOnEarth.js";
import { isThere } from "../../../runtime/townPlaces.js";
import { latOf, lngOf, placeOf } from "../geometry.js";
import { nearTo } from "../round.js";

// Further from him than this, in kilometres, is another town whatever is nearest to it; and how far round him towns are looked at; and how near his home he is in it.
const REACH = 30, ROUND = 70, AT_HOME = 0.2, DEGREE = 111.32;
const kilometres = (a, b) => { const flat = Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180), wide = ((a.lng - b.lng + 540) % 360) - 180; return Math.hypot(wide * flat, a.lat - b.lat) * DEGREE; };
/** `cities`: the map's towns, { name, lng, lat }. Gives { town, list }: the town he is in, and its places, the nearest first, each with `far` in kilometres and where it is, `lng`, `lat`. */
export const inTown = (places, cities, him) => {
  if (!him) return { town: "", list: [] };
  const round = (cities || []).filter((one) => one?.name && Number.isFinite(one.lng) && Number.isFinite(one.lat) && Math.abs(one.lat - him.lat) < ROUND / DEGREE && kilometres(one, him) < ROUND);
  const nearest = (at) => round.reduce((best, one) => { const far = kilometres(one, at); return !best || far < best.far ? { one, far } : best; }, null)?.one || null, town = nearest(him), [hisX] = placeOf(him.lng, him.lat);
  const list = places.flatMap((one) => { const at = { lng: lngOf(nearTo(one.x, hisX)), lat: latOf(one.y) }, far = kilometres(at, him); return far <= REACH && nearest(at) === town ? [{ ...one, ...at, far }] : []; });
  return { town: town?.name || "", list: list.sort((a, b) => a.far - b.far) };
};
/** The same of a city he looks down into (city/cities.js), wherever he is himself: all its places are that city's. `far` is left out where nobody knows where he is. */
export const inCity = (places, { name }, him) => {
  const list = places.map((one) => { const spot = { lng: lngOf(one.x), lat: latOf(one.y) }; return { ...one, ...spot, ...(him ? { far: kilometres(spot, him) } : {}) }; });
  return { town: name, list: him ? list.sort((a, b) => a.far - b.far) : list };
};
// (In kilometres: two bars of one house stand nearer together than that, and the nearest is meant.)
const THE_SPOT = 0.03;
/** The place of the list that stands on that spot, { lng, lat }, or null. */
export const placeAt = (list, at) => list.reduce((best, one) => { const far = kilometres(one, at); return far < (best?.far ?? THE_SPOT) ? { one, far } : best; }, null)?.one || null;
/** Whether that home of his (its record's id) is the one he lives in. */
export const livesIn = (world, id) => normalizeCharacter(world?.character).possessions.some((one) => one.id === id && one.home && !one.heldBy);
/** His home or his work (`row`, `lives` where he lives there): { here, back }, whether he is there that day, and whether he went from home himself, so that he can go back. `him`: where he is, by the map. */
export const atHis = (world, row, town, him, date) => {
  const now = earthNow(world, date), back = Boolean(now?.went);
  return { here: isThere(world, row, town, date) || Boolean(row.lives && now && !back && him && kilometres(him, row) < AT_HOME), back };
};
/** What of his could be in a city and has no spot on the map: his homes and where he works. `things` and `waiting`: runtime/ownedOnMap.js. */
export const notInCity = (world, { things = [], waiting = [] }) => [...waiting.filter((one) => one.kind === "home"),
  ...normalizeCharacter(world?.character).jobs.filter((job) => job.status === "working" && !things.some((one) => one.kind === "job" && one.spot && one.id === job.id)).map(({ id, name, role }) => ({ kind: "job", look: "", id, name, detail: role }))];
/** "80 m", "1.2 km". */
export const farSaid = (far) => (far < 0.95 ? `${Math.max(10, Math.round(far * 100) * 10)} m` : `${far.toLocaleString("en-GB", { maximumFractionDigits: far < 10 ? 1 : 0 })} km`);

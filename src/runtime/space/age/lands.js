/*! Open Historia — the lands of every world, where a colony can be © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "maps of regions" (HazePURPLEx, 2026-12-27). Every world with solid ground has lands, always the same ones: { id, name, good, near, named, lng, lat, edge, beside }.
//   good    what does more there (spots.js GOODS)            near      what is beside its middle, which its ground shows (spots.js NEAR)
//   named   a real name, of a real place                     lng, lat  its middle: where a colony of his stands, and where its name goes
//   edge    [[lng, lat], …], its border, which goes on from the last point to the first and has its land on the left, looked at from above (so one round a
//           pole can't be taken for the rest of the world). Two lands beside each other have the same points between them. All of them together are the
//           whole world. Null here where they are cut as he looks at the world, from the heights it is drawn with (Game/Space/zoom/cutLands.js)
//   was     [lng, lat], on one that was moved: where it was before (homeLandings.js)
//   beside  the ids of those it has a border with, where they were cut beforehand
// Mars and the Moon were (landsMars.js, landsMoon.js, from their measured heights by scripts/space-age/make-lands.mjs), for countries have bases there, each
// where it really is. How many a world has: dials.js LAND_DIALS.
// WHERE A COLONY MAY BE IS DECIDED HERE AND NOWHERE ELSE. Nothing of a land is kept in a save but the id of one he settled. Pure.
import { SPACE_SITES } from "../../spaceSites.js";
import { placeAt } from "../places.js";
import { seedOf } from "./madeGround.js";
import * as MARS from "./landsMars.js";
import * as MOON from "./landsMoon.js";
import { slug, spotsOn } from "./spots.js";

// Those of a map that was cut: each border goes to the two it is between.
const cutFrom = ({ LANDS: rows, ARCS: arcs }) => {
  const lines = arcs.map((one) => Array.from({ length: one.length / 2 }, (_, n) => Object.freeze([one[n * 2], one[n * 2 + 1]])));
  return Object.freeze(rows.map(({ ring, beside, ...one }) => Object.freeze({ ...one, named: true, edge: Object.freeze(ring.flatMap((n) => (n < 0 ? [...lines[-1 - n]].reverse() : lines[n]).slice(0, -1))), beside: Object.freeze(beside.map((n) => rows[n].id)) })));
};
const CUT = { mars: MARS, moon: MOON }, NONE = Object.freeze([]), made = new Map();
/** All the lands of a world, the first where a ship comes down that was told no more; none in orbit, or where there is no such world. */
export const landsOn = (place) => {
  if (made.has(place)) return made.get(place);
  const all = CUT[place] ? cutFrom(CUT[place]) : spotsOn(place).map((one) => Object.freeze({ ...one, edge: null, beside: NONE })); if (!all.length) return NONE;
  if (made.size > 600) made.clear(); made.set(place, all); return all;
};

const RAD = Math.PI / 180, onBall = (lng, lat) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)];
// Whether a border goes once round a point, against the clock as seen from above it.
const round = ([x, y, z], edge) => {
  const flat = Math.hypot(x, y) || 1e-9, east = [-y / flat, x / flat, 0], north = [-z * east[1], z * east[0], x * east[1] - y * east[0]]; let sum = 0, last = null, first = null;
  for (const [lng, lat] of edge) { const [a, b, c] = onBall(lng, lat), turn = Math.atan2(a * north[0] + b * north[1] + c * north[2], a * east[0] + b * east[1]); if (last === null) first = turn; else sum += ((turn - last + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; last = turn; }
  return sum + ((first - last + 3 * Math.PI) % (2 * Math.PI)) - Math.PI > Math.PI;
};
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The land a point of a world lies in: by its borders, or where those are only cut as he looks, the one whose middle is nearest. Null on no world. */
export const landWhere = (place, lng, lat) => {
  const p = onBall(lng, lat), all = landsOn(place), near = all.reduce((best, one) => { const d = apart(p, onBall(one.lng, one.lat)); return !best || d < best.d ? { one, d } : best; }, null);
  return near ? all.find((one) => one.edge && round(p, one.edge)) || near.one : null;
};
/** One by its id or its name, also the one it had before another was given to it; with nothing said, where a ship comes down by itself. Null for any other. */
export const landAt = (place, said = "") => { const all = landsOn(place); return (said ? all.find((one) => one.id === said || one.name === said) || all.find((one) => one.id === slug(said)) : all[0]) || null; };
/** A point of a world as it is now, for one kept from before its landing places were moved out of its sea (homeLandings.js): beside where such a place was, the same way and as far from where that is today. Else the point itself. */
export const whereNow = (place, at) => {
  const land = at && landsOn(place).find(({ was }) => was && apart(onBall(at.lng, at.lat), onBall(...was)) < 0.002); if (!land) return at;
  return { ...at, lng: land.lng + ((at.lng - land.was[0]) * Math.cos(land.was[1] * RAD)) / Math.cos(land.lat * RAD), lat: land.lat + at.lat - land.was[1] };
};
const known = (at) => Boolean(at) && Number.isFinite(at.lng) && Number.isFinite(at.lat) && (at.lng !== 0 || at.lat !== 0);
/** Where a base or a colony of his stands: { land, lng, lat }, `land` null where it is in none. One from before there were lands is found by where it is, or by the name of its site; `at`: where the story put it. */
export const standsAt = (one, at = null) => {
  const own = one.land && landAt(one.place, one.land), site = SPACE_SITES[one.place]?.find(({ name }) => name === one.site), where = at || (known(one.spot) ? whereNow(one.place, one.spot) : site), land = own || (where ? landWhere(one.place, where.lng, where.lat) : landAt(one.place, one.site === placeAt(one.place)?.lands ? "" : one.site || ""));
  return { land, lng: (where || land)?.lng ?? 0, lat: (where || land)?.lat ?? 0 };
};
/** Which piece of ground a land is (Game/Space/ground/land.js), a number of its own; and that with what lies beside it, for whoever draws it. */
export const landSeed = (place, id) => 1 + (seedOf(`${place}:${id}`) % 9972);
export const landGround = (place, id) => ({ seed: landSeed(place, id), near: landAt(place, id)?.near || "" });
/** In the middle of a sentence: "Tharsis", "the long canyon". */
export const landSaid = (land) => land.name.replace(/^The /, "the ");

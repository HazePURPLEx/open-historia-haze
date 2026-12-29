/*! Open Historia — the superweapons on the one map: what stands where, and how a world goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For zoom/zoomView.js. The Errant Moon is a world of the star it stands at. The others lie beside that star, or over the world they are at work on (a Long Winter before the one it freezes, a Falling Legion over the Earth), but for a Mirror Shore, which is round the star. A Sunderer hangs beside that star, or over the world it is aimed at, and when that
// world is destroyed it is seen to happen: `filmAt` says what is to be seen so many seconds after it has begun. Pure.
import { landAt } from "../../../runtime/space/age/lands.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { moonPlace } from "../../../runtime/space/age/stars.js";

// (Those that come over a country, and are up again the same day where it only fights a movement.)
const LANDS = new Set(["legion", "storm"]);
// { gone: { place: day }, were: { place: its bars that day }, moons: [{ star, place, name, id }], ships: [{ id, name, kind, star, place, by: the world it stands at, leg: its way there within this star, or null, flared: it pulled a flare today, country: the one it was dropped on, landings: the countries it came down on and was up again from the same day, did: what it last did to a world, told apart by its day and place, with `land` where that was a region and `how` it did it }], holes: { star: day }, craters: { place: [{ lng, lat }] }, eaten: { a field, or the place of a world whose moons or field are no more: day }, roads: [{ id, name, kind, leg }] }. (One that is being built isn't there yet.)
export const weaponsSeen = (world, date) => {
  const { weapons, gone, were, holes, craters, eaten } = ageOf(world), done = weapons.filter(({ on }) => on && on <= date), here = done.filter(({ leg }) => !leg || (leg.from === leg.to && leg.place)), lately = (id) => { const row = ageOf(world).told.findLast((each) => each.id === id && each.did); return row ? { on: row.on, place: row.place, ...(row.land ? { land: landAt(row.place, row.land) } : {}), ...(row.how ? { how: row.how } : {}) } : null; }, landings = (id) => ageOf(world).told.filter((each) => each.id === id && each.landed).map(({ landed }) => landed);
  return { gone, were, holes, eaten, craters: Object.fromEntries(Object.entries(craters).map(([place, lands]) => [place, Object.keys(lands).map((land) => landAt(place, land)).filter(Boolean)])), moons: here.filter(({ kind, leg }) => kind === "moon" && !leg).map(({ id, name, at }) => ({ id, star: at, place: moonPlace(at), name })), ships: here.filter(({ kind }) => kind !== "moon").map(({ id, name, kind, at, by = "", leg = null, aim, over, work, drop, flared }) => ({ id, name, kind, star: at, place: over || (kind !== "maw" && work?.place) || (drop ? "orbit" : ""), by: aim?.place || by, leg, did: lately(id), flared: flared === date, ...(drop ? { country: drop.country } : {}), ...(LANDS.has(kind) ? { landings: landings(id) } : {}) })), roads: done.filter(({ leg }) => leg && leg.from !== leg.to).map(({ id, name, kind, leg }) => ({ id, name, kind, leg })) };
};

// Those that stand by a world, for whoever flies there (fly/arms.js): [{ id, kind, name, aimed, works }].
export const armsAt = (world, place, date) => { const at = place === "earth" ? "orbit" : place; return ageOf(world).weapons.filter(({ on, leg, by, over, work, aim }) => on && on <= date && !leg && at && [by, over, work?.place, aim?.place].includes(at)).map(({ id, kind, name, aim, work, drop }) => ({ id, kind, name, aimed: aim?.place === at, works: work?.place === at || Boolean(drop) })); };

// What has begun since he last saw the map (`was`, `are`: weaponsSeen of then and now), to be seen once from beginning to end (acts.js): { kind, star, place: over a world, or "", land: { lng, lat }, country: the one a Falling Legion comes down on, id: of one that is up again and stands elsewhere meanwhile }.
// (The Scythe, the Knell and the Grasp are seen the day they strike, and the Maw in a picture of its own: it lies beside the star. Of the Grasp, `how`: "carry" or "drop".)
const OVER_WORLDS = Object.freeze(["comets", "thief", "winter", "legion", "storm", "hush"]), STRIKES = new Set(["scythe", "knell", "grasp", "maw"]);
export const actsBegun = (was, are) => [
  ...Object.entries(are.craters).flatMap(([place, lands]) => (lands.length > (was.craters[place]?.length || 0) ? [{ kind: "stone", star: "", place, land: lands.at(-1) }] : [])),
  ...Object.keys(are.holes).filter((star) => !was.holes[star]).map((star) => ({ kind: "seed", star, place: "" })),
  ...are.ships.flatMap((one) => { const old = was.ships.find(({ id }) => id === one.id); return OVER_WORLDS.includes(one.kind) && one.place && old?.place !== one.place ? [{ kind: one.kind, star: one.star, place: one.place, ...(one.country ? { country: one.country } : {}) }] : LANDS.has(one.kind) && old && one.landings.length > old.landings.length ? [{ kind: one.kind, star: one.star, place: "orbit", country: one.landings.at(-1), id: one.id }] : one.kind === "flare" && one.flared && !old?.flared ? [{ kind: "flare", star: one.star, place: "" }] : one.did && old && (old.did?.on !== one.did.on || old.did.place !== one.did.place) && (STRIKES.has(one.kind) || !old.place) ? [{ kind: one.kind, star: one.star, place: one.kind === "maw" ? "" : one.did.place, ...(one.did.land ? { land: one.did.land } : {}), ...(one.kind === "grasp" ? { how: one.did.how || "carry" } : {}) }] : []; }),
];

// How large the Sunderer is beside a world of one, how far over the middle of that world its fore end is, and the way to it: to the left, up, and a little towards him.
const BOW = 2;
export const SHIP = Object.freeze({ small: 0.07, bow: BOW, high: BOW - 2.8 * 0.07, reach: (BOW - 0.98) / 0.07, from: Object.freeze([-0.8, 0.48, 0.32].map((v) => v / Math.hypot(0.8, 0.48, 0.32))) });
// The Long Winter before a world of one: how large, how far off, and where, on the side its star is on. (Not quite between the two as he sees them: it would hide the world.)
export const VEIL = Object.freeze({ size: 0.72, high: 1.6 });
export const veilTo = ([x, y, z]) => { const far = Math.hypot(x, y, 0.3 * z) || 1; return [x / far, y / far, (0.3 * z) / far]; };
// The others over a world of one: how large, how far off, and which way. (The first is where its shaft just reaches the ground. `rests`: where one stays, beside the others that may hang over the Earth with it.)
const way = (x, y, z) => { const far = Math.hypot(x, y, z); return Object.freeze([x / far, y / far, z / far]); };
export const HANGS = Object.freeze({ thief: { size: 0.4, high: 1.44, way: way(-0.42, 0.86, 0.3) }, legion: { size: 0.4, high: 1.62, way: way(-0.5, 0.78, 0.38) }, comets: { size: 0.42, high: 1.95, way: way(0.62, 0.6, 0.5) }, stone: { size: 0.42, high: 2.05, way: way(-0.78, 0.4, 0.48) },
storm: { size: 0.52, high: 1.6, way: way(-0.4, 0.84, 0.36), rests: way(0.06, 0.88, 0.42) }, knell: { size: 0.56, high: 1.64, way: way(-0.4, 0.8, 0.44) }, scythe: { size: 0.56, high: 1.26, way: way(0, 0.84, 0.54) }, grasp: { size: 0.46, high: 1.84, way: way(-0.46, 0.76, 0.46) }, hush: { size: 0.52, high: 1.5, way: way(-0.34, 0.9, 0.16), rests: way(0.68, 0.66, 0.3) } });
// Where on the round of the world it happens while one is seen at work: nearer to him than where it hangs at rest, for there the blow would be on the world's edge.
export const NEARER = Object.freeze({ thief: way(-0.42, 0.52, 0.74), comets: way(0.42, 0.42, 0.8), legion: way(-0.42, 0.5, 0.76), stone: way(-0.5, 0.3, 0.81), storm: way(-0.4, 0.62, 0.67), hush: way(-0.34, 0.7, 0.63), scythe: way(0, 0.5, 0.86) });
// The comets come down again and again: how far off they are, `seconds` into it, and how clearly they are seen.
export const falling = (seconds) => { const t = (seconds / 26 + 0.3) % 1; return { high: 2.45 - 1.45 * t, much: Math.min(1, t * 6, (1 - t) * 9) }; };
export const LASTS = 18.3;
// (Under Reduce motion one still picture of it, for so long.)
export const STILL = Object.freeze({ at: 11.2, lasts: 6 });
const ease = (from, over, s) => { const t = Math.max(0, Math.min(1, (s - from) / over)); return t * t * (3 - 2 * t); };
// Its blades open from 0.3 to 2.6 while its core comes up; it fires from 3 on; the cracks run from 3.6 to 7.6, then the world opens; the beam goes out by 8.1 and the blades shut, and what is left drifts and fades into the field of asteroids that stays.
// `part`: how far the world has come (look/breaking.js); `open`: its blades, `charge`: its core, `rings`: the beam, `hit`: the burst where that meets the ground, `heat`: the light of the fire on it; `off`: how far it has backed away, in the world's own size; `back`: how far he has been drawn away; `much`: what is still seen of the world, `field`: of the asteroids.
const FIRES = 1.8;
export const filmAt = (seconds) => {
  const s = seconds - FIRES, rings = ease(1.2, 0.35, s) * (1 - ease(5.9, 0.4, s)), much = 1 - ease(12.5, 3.5, s);
  return { part: s < 1.8 ? 0 : s < 5.8 ? ease(1.8, 4, s) * 0.98 : 0.98 + (s - 5.8) * 0.42, open: ease(0.3, 2.3, seconds) * (1 - ease(7.2, 2.6, s)), charge: ease(1, 2, seconds) * (1 - ease(6.1, 1.4, s)), rings, hit: ease(1.35, 0.5, s) * (1 - ease(5.7, 0.8, s)), heat: 0.4 * rings + ease(5.6, 1.6, s) * Math.exp(-Math.max(0, s - 7.2) * 0.35), off: ease(6.3, 7, s) * 2.2, back: ease(5, 7, s), much, field: ease(11, 5, s) };
};

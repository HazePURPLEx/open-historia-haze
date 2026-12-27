/*! Open Historia — the galaxies there are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One row for each, all of one shape, so that what is done with one is done with any (galaxy.js, farStars.js, wonders.js, Game/Space/galaxy/). To draw one
// more: a file like andromeda.js, a line here, and how he gets there (galaxy.js `WORKS`). A region's number says which it is in: ours are 1 to 480, those of the
// next begin at 1001, and of one after that at 2001. So a region, a star (r1012-4) and a world (p:r1012-4:3) need nobody to say whose they are. Pure.
//   key, name, said    how a sentence calls it                      index      0 for ours
//   arms, starsOf, light, edge    how it looks                      home       what the map is laid out round: the Sun, or where his people come out
//   regions, regionAt, count, places                                away       how many light years from here
import { ANDROMEDA } from "./andromeda.js";
import { ARMS, EDGE, GREAT_PLACES, REGION_COUNT, regionAt, REGIONS, starsOf, SUN } from "./galaxyShape.js";

export const MILKY = Object.freeze({ key: "milky", name: "The galaxy", said: "the galaxy", index: 0, arms: ARMS, home: SUN, edge: EDGE, count: REGION_COUNT, away: 0, regions: REGIONS, regionAt, places: GREAT_PLACES, starsOf, light: Object.freeze({ half: 17, fade: [16.3, 10.5], disc: 4.1, mid: [1.15, 7.5], warm: 1 }) });
export const GALAXIES = Object.freeze([MILKY, ANDROMEDA]);
export { ANDROMEDA };
const EACH = 1000;
// The one a region is in, by its number; and the region itself, or null.
export const galaxyOfRegion = (n) => GALAXIES[Math.floor(Number(n) / EACH)] || MILKY;
export const regionNamed = (n) => { const at = Number(n), one = GALAXIES[Math.floor(at / EACH)]; return (Number.isInteger(at) && one?.regions[at - one.index * EACH - 1]) || null; };
export const ALL_REGIONS = Object.freeze(GALAXIES.flatMap(({ regions }) => regions));
// What is kept of one in his record (record.js ageOf): { regions, towards, galaxy, … }, ours in the record itself, any other under a key of its own.
const NONE = Object.freeze({}), NOTHING = Object.freeze({ regions: NONE, towards: "", galaxy: NONE });
const parts = new WeakMap();
export const partOfAge = (age, one) => { if (!one.index) return age; const kept = age[one.key]; if (!kept) return NOTHING; if (!parts.has(kept)) parts.set(kept, { ...NOTHING, ...kept }); return parts.get(kept); };
// Whether his people have got to one yet: until then no ship goes there, by any road (roads.js).
export const reachedGalaxy = (age, one) => !one.index || Object.keys(partOfAge(age, one).regions).length > 0;
// How far one is from another, in light years.
export const betweenGalaxies = (a, b) => (a === b ? 0 : Math.max(a.away, b.away));

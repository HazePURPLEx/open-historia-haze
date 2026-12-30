/*! Open Historia — which of the great works stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read off the record alone, so that any part may ask it what a work does for it. What they are, and how they are built, is works.js's.
//
//   age.works    { <key>: { at, since, price, months, paid, still, on } }
//      at       the star it stands at ("sun" is ours)          since   the day he began it        price    all it costs, fixed that day, in thousandths of a credit
//      months   how many it takes, a part of the price each    paid    how many of them are paid  still    since when he hasn't had the money
//      wants    (the Library) what he has asked its readers to finish first       steps   the year they last finished one of the steps past the end of a line
//      on       the day it was finished                        and `{ open: day }` alone: his builders can build it since then
//
// Pure.
import { besideRegion, REGIONS } from "./galaxyShape.js";
import { ageOf } from "./record.js";
import { regionOfStar, starOf } from "./stars.js";

const REGION_OF_SUN = regionOfStar("sun");
export const regionOfWork = ({ at }) => (at === "sun" ? REGION_OF_SUN : regionOfStar(at));
// One that is finished, as it is kept, or null.
export const workDone = (world, key, date = "") => { const row = ageOf(world).works[key]; return row?.on && (!date || row.on <= date) ? row : null; };

// All that stand on a day and where, in a word: for a sum that is kept while nothing it goes by is another (kept.js), and not worked out again each month one is paid for.
const ready = new WeakMap();
export const worksSaid = (world, date = "") => { const { works } = ageOf(world); if (!ready.has(works)) ready.set(works, Object.entries(works).filter(([, row]) => row?.on).map(([key, { at, on }]) => ({ on, says: `${key} ${at}` }))); let all = ""; for (const { on, says } of ready.get(works)) if (!date || on <= date) all += `${says}|`; return all; };

// --- What some of them reach: their own region, and each that touches it -----------------------------------------------------------------------------------
export const REACHING = Object.freeze(["lighthouse", "well", "cage", "voice"]);
const around = new Map();
export const reachOf = (n) => { if (!around.has(n)) around.set(n, new Set([n, ...besideRegion(REGIONS[n - 1]).map((one) => one.n)])); return around.get(n); };
export const reaches = (world, key, n, date = "") => { const row = workDone(world, key, date); return Boolean(row) && reachOf(regionOfWork(row)).has(Number(n)); };
// The same for a world or a star, by its key; "earth" and the Sun's own are in the Sun's region.
export const inReach = (world, key, place, date = "") => Boolean(ageOf(world).works[key]?.on) && reaches(world, key, regionOfStar(starOf(place) || "sun"), date);
// The Lighthouse: no pirates there.
// (And wherever the Errant Moon stands: weapons.js.)
export const isLit = (world, n, date = "") => reaches(world, "lighthouse", n, date) || ageOf(world).weapons.some(({ kind, on, at, leg }) => kind === "moon" && on && !leg && (at === "sun" ? REGION_OF_SUN : regionOfStar(at)) === Number(n));
// The Voice, for one of those a faction holds: a region ("r12") or a colony ("colony-3").
export const hearsHim = (world, key, date = "") => {
  if (!ageOf(world).works.voice?.on) return false; const n = /^r(\d+)$/.exec(key || "")?.[1]; if (n) return reaches(world, "voice", n, date);
  const colony = ageOf(world).colonies.find((one) => one?.id === key); return Boolean(colony) && inReach(world, "voice", colony.place, date);
};

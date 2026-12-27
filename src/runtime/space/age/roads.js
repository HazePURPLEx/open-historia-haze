/*! Open Historia — how his fleets get from one place to another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A place is "earth" (its orbit too), a key of places.js, or a world round another star: `p:<star>:<n>`. A colony's id stands for where it is.
// A fleet takes the best engine he has found by the day it sets off. The four of today are orbits.js's, windows and all; the space age's own go
// straight there any day. Pure.
import { addGameDays } from "../../gameDates.js";
import { AGE_ENGINE_KEYS, AGE_ENGINES, daysAcross, journeyOf, LIGHT_YEAR_KM, straightDays } from "../orbits.js";
import { placeAt, placeSaid } from "../places.js";
import { knows } from "./knows.js";
import { ageOf } from "./record.js";
import { galaxyOfRegion, reachedGalaxy } from "./galaxies.js";
import { lightYears, regionOfStar, starOf } from "./stars.js";

export { starOf };
// Where something is, by its key or by a colony's id: "" where there is no such place.
export const placeOf = (world, key) => { if (key === "orbit" || key === "earth") return "earth"; if (placeAt(key)) return key; return ageOf(world).colonies.find((one) => one.id === key)?.place || ""; };
export const colonyAt = (world, key) => { const { colonies } = ageOf(world); return colonies.find((one) => one.id === key) || (key ? colonies.find((one) => one.place === key) : null) || null; };
// In the middle of a sentence: "the Earth", "Mars", "Ares".
export const whereSaid = (world, key) => (key === "earth" || key === "orbit" ? "the Earth" : placeAt(key) ? placeSaid(key) : colonyAt(world, key)?.name || "another star");

// What each engine of today and after needs him to have found, the slowest first.
const FOUND_BY = Object.freeze([["rocket", ""], ["nuclear", "Nuclear Engine"], ["fusion", "Fusion Engine"], ...AGE_ENGINE_KEYS.map((key) => [key, AGE_ENGINES[key].tech])]);
export const ENGINE_FINDS = Object.freeze(FOUND_BY.map(([, tech]) => tech).filter(Boolean));
export const fleetEngines = (world, date) => FOUND_BY.filter(([, tech]) => !tech || knows(world, tech, date)).map(([key]) => key);
export const bestEngine = (world, date) => fleetEngines(world, date).at(-1);

const leg = (leaves, days, engine) => ({ leaves, arrives: addGameDays(leaves, days), engine });
// The soonest road there for whoever is ready on a day: { leaves, arrives, engine }, or null. `goods`: only things go, no ships (First Wormhole).
export const roadOn = (world, from, to, date, { goods = false } = {}) => {
  if (!from || !to || from === to || [from, to].some((one) => one !== "earth" && !placeAt(one))) return null;
  // (Nowhere in another galaxy before the long door there has opened, galaxy.js.)
  if ([from, to].some((one) => starOf(one) && !reachedGalaxy(ageOf(world), galaxyOfRegion(regionOfStar(starOf(one)))))) return null;
  if (knows(world, "The Far Door", date) || (goods && knows(world, "First Wormhole", date))) return leg(date, 0, bestEngine(world, date));
  const engines = fleetEngines(world, date), star = [starOf(from), starOf(to)];
  if (star[0] || star[1]) {
    const { stars } = ageOf(world), gate = (one) => { const on = stars[one || "sun"]?.gate; return on && on <= date; };
    if (star[0] !== star[1] && gate(star[0]) && gate(star[1])) return leg(date, 0, engines.at(-1));
    const far = star[0] === star[1] ? 0 : lightYears(star[0], star[1]), engine = engines.filter((key) => AGE_ENGINES[key]).at(-1);
    // (Within one star's own planets it is as from here to Mars: a day at most by warp, days by a Torch.)
    return far === null || !engine ? null : leg(date, Math.round(daysAcross(engine, far ? far * LIGHT_YEAR_KM : 2.25e8)), engine);
  }
  const fast = engines.filter((key) => AGE_ENGINES[key]).at(-1);
  if (fast) return leg(date, straightDays(from, to, fast, date), fast);
  const near = from === "moon" ? to === "earth" : to === "moon" && from === "earth", a = near ? from : from === "moon" ? "earth" : from, b = near ? to : to === "moon" ? "earth" : to;
  return engines.map((engine) => ({ engine, ...journeyOf(a, b, engine, date) })).filter((one) => one.leaves).sort((x, y) => (x.arrives < y.arrives ? -1 : x.arrives > y.arrives ? 1 : 0)).map(({ leaves, arrives, engine }) => ({ leaves, arrives, engine }))[0] || null;
};

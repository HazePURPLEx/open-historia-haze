/*! Open Historia — how his fleets get from one place to another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A place is "earth" (its orbit too), a key of places.js, or a world round another star: `p:<star>:<n>`. A colony's id stands for where it is.
// A fleet takes the best engine he has found by the day it sets off. The four of today are orbits.js's, windows and all; the space age's own go
// straight there any day. Pure.
import { devModeOn } from "../../devMode.js";
import { addGameDays } from "../../gameDates.js";
import { AGE_ENGINE_KEYS, AGE_ENGINES, daysAcross, journeyOf, LIGHT_YEAR_KM, steadyDays, straightDays } from "../orbits.js";
import { placeAt, placeSaid } from "../places.js";
import { ruleHolds } from "../../rules/numbers.js";
import { routeOf } from "../map/lanes.js";
import { knows } from "./knows.js";
import { ageOf } from "./record.js";
import { lightYears, starOf } from "./stars.js";

export { starOf };
// Where something is, by its key or by a colony's id: "" where there is no such place.
// (By a list of the colonies' ids, as every fleet of his is looked for each time anything changes.)
const places = new WeakMap(), placesById = (colonies) => { if (!places.has(colonies)) places.set(colonies, new Map(colonies.map((one) => [one.id, one.place]))); return places.get(colonies); };
export const placeOf = (world, key) => { if (key === "orbit" || key === "earth") return "earth"; if (placeAt(key)) return key; return placesById(ageOf(world).colonies).get(key) || ageOf(world).stations.find((one) => one.id === key)?.place || ""; };
// (By a world, the first he has there. The one in a land of it is settled.js's homeAt.)
export const colonyAt = (world, key) => { const { colonies } = ageOf(world); return colonies.find((one) => one.id === key) || (key ? colonies.find((one) => one.place === key) : null) || null; };
// In the middle of a sentence: "the Earth", "Mars", "Ares".
export const whereSaid = (world, key) => (key === "earth" || key === "orbit" ? "the Earth" : placeAt(key) ? placeSaid(key) : colonyAt(world, key)?.name || "another star");

// What each engine of today and after needs him to have found, the slowest first.
const FOUND_BY = Object.freeze([["rocket", ""], ["nuclear", "Nuclear Engine"], ["fusion", "Fusion Engine"], ...AGE_ENGINE_KEYS.map((key) => [key, AGE_ENGINES[key].tech])]);
export const ENGINE_FINDS = Object.freeze(FOUND_BY.map(([, tech]) => tech).filter(Boolean));
export const fleetEngines = (world, date) => FOUND_BY.filter(([, tech]) => !tech || knows(world, tech, date)).map(([key]) => key);
export const bestEngine = (world, date) => fleetEngines(world, date).at(-1);

// Faster than light is for between the stars: from world to world round one of them a ship goes by the best engine below it. (So the Vault, which gives
// Warp One long before its time, takes nothing from the engines he still has to find.)
const inside = (engines) => engines.filter((key) => !AGE_ENGINES[key] || AGE_ENGINES[key].push);
// What his ships go by, for whoever looks whether it is still so: the best there is, and with warp the best round one star too, "warp1+torch".
export const engineKey = (world, date) => { const all = fleetEngines(world, date), own = inside(all).at(-1), best = all.at(-1); return best === own ? best : `${best}+${own}`; };
// What takes him from world to world round the Sun on a way he steers himself, and whether that takes any time at all.
export const engineByHand = (world, date) => inside(fleetEngines(world, date)).at(-1);
export const takesNoTime = (world, date) => devModeOn(world) || knows(world, "The Far Door", date);
const NEAR_DAYS = Object.freeze({ rocket: 259, nuclear: 166, fusion: 30 });
const leg = (leaves, days, engine) => ({ leaves, arrives: addGameDays(leaves, days), engine });
/** Whether fleets go from star to star along the lanes (rules/numbers.js, "n-lanes"). */
export const byLanes = (world) => ruleHolds(world, "n-lanes");
// From one star to another, in light years: along the lanes, or straight there for whoever is free of them.
const farBetween = (world, a, b, free) => { const straight = lightYears(a, b); return straight === null || free || !byLanes(world) ? straight : routeOf(a, b)?.ly ?? straight; };
// The soonest road there for whoever is ready on a day: { leaves, arrives, engine }, or null. `goods`: only things go, no ships (First Wormhole). `free`: his own ship, which flies straight to any star.
// (In Dev mode every road takes no time: devMode.js.)
// (At the Sun the Errant Moon stands among the asteroids.)
const BELT = "m:sun", spot = (place) => (place === BELT ? "ceres" : place);
export const roadOn = (world, one, other, date, { goods = false, free = false } = {}) => {
  const from = spot(one), to = spot(other); if (from && from === to && one !== other) return leg(date, 1, bestEngine(world, date));
  if (!from || !to || from === to || [from, to].some((one) => one !== "earth" && !placeAt(one))) return null;
  if (takesNoTime(world, date) || (goods && knows(world, "First Wormhole", date))) return leg(date, 0, bestEngine(world, date));
  const engines = fleetEngines(world, date), star = [starOf(from), starOf(to)];
  if (star[0] || star[1]) {
    const { stars } = ageOf(world), gate = (one) => { const on = stars[one || "sun"]?.gate; return on && on <= date; };
    if (star[0] !== star[1] && gate(star[0]) && gate(star[1])) return leg(date, 0, engines.at(-1));
    const far = star[0] === star[1] ? 0 : farBetween(world, star[0], star[1], free);
    // (Within one star's own planets it is as from here to Mars: days by a Torch, months by what came before it.)
    if (far === 0) { const engine = inside(engines).at(-1); return leg(date, AGE_ENGINES[engine] ? Math.round(daysAcross(engine, 2.25e8)) : NEAR_DAYS[engine], engine); }
    const engine = engines.filter((key) => AGE_ENGINES[key]).at(-1);
    return far === null || !engine ? null : leg(date, Math.round(daysAcross(engine, far * LIGHT_YEAR_KM)), engine);
  }
  const own = inside(engines), fast = own.filter((key) => AGE_ENGINES[key]).at(-1);
  // (With warp as well it is as long on any day, so that hundreds of rounds of a trade can be gone through together: fleets.js settledIn.)
  if (fast) return leg(date, own.length < engines.length ? steadyDays(from, to, fast) : straightDays(from, to, fast, date), fast);
  const near = from === "moon" ? to === "earth" : to === "moon" && from === "earth", a = near ? from : from === "moon" ? "earth" : from, b = near ? to : to === "moon" ? "earth" : to;
  return own.map((engine) => ({ engine, ...journeyOf(a, b, engine, date) })).filter((one) => one.leaves).sort((x, y) => (x.arrives < y.arrives ? -1 : x.arrives > y.arrives ? 1 : 0)).map(({ leaves, arrives, engine }) => ({ leaves, arrives, engine }))[0] || null;
};

/*! Open Historia — making a world green © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each world has four bars, 0 to 100: air, warmth, water and life (`worlds: { <place>: { bars, first, named } }`). What he sees of it, from space and on
// the ground, is drawn from those four numbers and from nothing else. A world nobody has touched has no row, and stands as START says. Pure.
import { ageOf } from "./record.js";

export const BARS = Object.freeze([["air", "Air"], ["warmth", "Warmth"], ["water", "Water"], ["life", "Life"]]);
// As they are found, from the plan's sums (docs/integration/space-age/sums.mjs) and the look agreed for Mars.
export const START = Object.freeze({ moon: [0, 45, 5, 0], mercury: [0, 100, 2, 0], venus: [100, 0, 2, 0], mars: [1, 30, 5, 0], ceres: [0, 10, 30, 0], jupiter: [0, 8, 40, 0], saturn: [90, 5, 25, 0], uranus: [0, 4, 40, 0], neptune: [1, 2, 40, 0], pluto: [1, 1, 40, 0] });
const NONE = Object.freeze([0, 0, 0, 0]);
export const barsOf = (world, place, _date = "") => { const raw = ageOf(world).worlds[place]?.bars; return Array.isArray(raw) && raw.length === 4 && raw.every(Number.isFinite) ? raw : START[place] || NONE; };
// The stages, in order: each is reached when all of its bars are. `gives`: what it does for every colony there.
export const WORLD_STAGES = Object.freeze([
  Object.freeze({ key: "dead", name: "Dead and frozen", needs: NONE, gives: "" }),
  Object.freeze({ key: "thin", name: "Thin air", needs: Object.freeze([20, 0, 0, 0]), gives: "Building here costs a quarter less." }),
  Object.freeze({ key: "rain", name: "First rain", needs: Object.freeze([40, 55, 35, 0]), gives: "The first sea. Nobody needs a Water district any more." }),
  Object.freeze({ key: "green", name: "Green", needs: Object.freeze([65, 75, 65, 50]), gives: "Twice the room for people." }),
  Object.freeze({ key: "earth", name: "A second Earth", needs: Object.freeze([95, 95, 90, 90]), gives: "No domes, ten times the room, and nothing to pay to keep it." }),
]);
export const stageOfWorld = (bars) => WORLD_STAGES.findLast((stage) => stage.needs.every((need, n) => bars[n] >= need)) || WORLD_STAGES[0];
const AT = Object.fromEntries(WORLD_STAGES.map(({ key }, n) => [key, n]));
// What a world as far as this gives a colony on it, for colony.js: { build, water, room, free, open }.
export const giftsOf = (bars) => { const at = AT[stageOfWorld(bars).key]; return { build: at >= AT.thin ? 0.75 : 1, water: at >= AT.rain, room: at >= AT.earth ? 10 : at >= AT.green ? 2 : 1, free: at >= AT.earth, open: at >= AT.earth }; };

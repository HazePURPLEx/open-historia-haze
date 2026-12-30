/*! Open Historia — which ore lies where, and how long it takes to get out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ores themselves, their names and what they are worth are goods.js's: here is only where they are found and how hard they are. What is `rich` on a sort of ground there (lines.js
// sortOf) is common on it here, so that a place sells what is dug on it. Nothing of a rock is kept in the save: what he has got out of it is in the hold of his ship (hold.js), a load for
// each tonne. Nothing is told to the AI. Pure.
import { goodBy } from "./goods.js";
import { withLoaded } from "./hold.js";
import { sortOf } from "./lines.js";

// `ship`: how many seconds the beam of a ship takes for a load of it; `hand`: how many one of the four pieces of a load takes with the drill in his hands.
export const HARD = Object.freeze({
  ice: { ship: 4, hand: 6 }, "ore-iron": { ship: 7, hand: 9 }, "ore-copper": { ship: 9, hand: 11 }, "ore-titanium": { ship: 13, hand: 15 },
  "ore-rare": { ship: 20, hand: 22 }, crystal: { ship: 24, hand: 26 }, "ore-platinum": { ship: 32, hand: 34 }, helium3: { ship: 38, hand: 0 },
});
/** So many pieces broken out by hand make one load. */
export const PIECES = 4;
// How often each is met, of a hundred rocks with ore in them, by the sort of ground. (Helium-3 is in no rock: it is drawn in over the clouds of a giant, `skims`.)
const ROCKS = Object.freeze({
  rock: { "ore-iron": 44, "ore-copper": 30, "ore-titanium": 18, "ore-platinum": 8 }, soil: { "ore-rare": 45, "ore-iron": 35, "ore-copper": 20 }, ice: { ice: 72, crystal: 20, "ore-iron": 8 },
  cloud: { "ore-iron": 55, "ore-copper": 45 }, gas: { ice: 55, "ore-iron": 45 }, earth: { "ore-iron": 70, "ore-copper": 30 },
});
// How many of the rocks that drift there have any: most in a belt, where they are what is left of worlds that broke, and few by a world that has swept its way clean.
const PART = 0.4, BELT = 0.75, HOME = 0.2;
const sortAt = (place) => (place === "earth" || place === "orbit" ? "earth" : sortOf(place) || "rock");
/** What can be dug at a place: [[good, how many of a hundred]], the most common first. */
export const oresAt = (place) => Object.entries(ROCKS[sortAt(place)] || ROCKS.rock).sort((a, b) => b[1] - a[1]);
export const partAt = (place) => (place === "ceres" ? BELT : sortAt(place) === "earth" ? HOME : PART);
/** One of them by a throw from 0 to 1. */
export const oreBy = (place, thrown) => { const all = oresAt(place); let left = thrown * all.reduce((sum, [, part]) => sum + part, 0); for (const [good, part] of all) { left -= part; if (left < 0) return good; } return all[0][0]; };
/** Whether the clouds there can be skimmed. */
export const skims = (place) => sortOf(place) === "gas";
/** So many loads of it come aboard: { world } or { world, problem }. */
export const withMined = (world, good, many, place) => (goodBy(good)?.kind === "mined" ? withLoaded(world, { key: good, many, from: place }) : { world });

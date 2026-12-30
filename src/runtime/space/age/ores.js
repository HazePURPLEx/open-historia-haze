/*! Open Historia — which ore lies where, and how long it takes to get out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ores themselves, their names and what they are worth are goods.js's: here is only where they are found and how hard they are. What is `rich` on a sort of ground there (lines.js
// sortOf) is common on it here, so that a place sells what is dug on it. Nothing of a rock is kept in the save: what he has got out of it is in the hold of his ship (hold.js), a load for
// each tonne. Nothing is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { goodBy } from "./goods.js";
import { holdRoom, withLoaded } from "./hold.js";
import { sortOf } from "./lines.js";
import { ageOf, withAge } from "./record.js";

// Each comes loose in pieces, and four of them make a load of a tonne (`m-pieces`). `ship`: how many seconds the beam of a ship takes for a piece; `hand`: the drill in his hands; `most`: how many
// pieces the largest rock there is has of it. With the way from rock to rock a full hold of twenty loads is about nine minutes of ice, ten of iron and half an hour of platinum. An hour of
// it earns about what an hour of trading does, the rare ones more than the common.
export const HARD = Object.freeze({
  ice: { ship: 4.5, hand: 5, most: 12 }, "ore-iron": { ship: 5.5, hand: 6, most: 12 }, "ore-copper": { ship: 6.5, hand: 7, most: 12 }, "ore-titanium": { ship: 8.5, hand: 9, most: 10 },
  "ore-rare": { ship: 12.5, hand: 13, most: 8 }, crystal: { ship: 15.5, hand: 16, most: 7 }, "ore-platinum": { ship: 20, hand: 21, most: 6 }, helium3: { ship: 36, hand: 0, most: 0 },
});
/** So many pieces make one load; so much quicker than HARD says it goes; and so many rocks lie where he lands (the Rules & AI page). */
export const loadIs = (world) => Math.max(1, Math.round(ruleNumber(world, "m-pieces")));
export const paceOf = (world) => Math.min(1e6, Math.max(0, ruleNumber(world, "m-pace")) / 100);
export const rocksOf = (world) => Math.max(0, Math.round(ruleNumber(world, "m-rocks")));
/** How many pieces are in a rock, by how large it is (0 the smallest there is, 1 the largest): never fewer than two. */
export const piecesIn = (good, large) => Math.max(2, Math.round(HARD[good].most * (0.25 + 0.75 * Math.min(1, Math.max(0, large)))));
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
// What he has of a load that isn't whole yet lies beside the hold and takes no room: `age.pilot.dug` { good: pieces }.
/** Pieces come aboard: { world, loads (that became whole) } or { world, problem } where the hold is full. */
export const withMined = (world, good, many, place) => {
  if (goodBy(good)?.kind !== "mined" || !(many > 0)) return { world, loads: 0 }; const { pilot } = ageOf(world), per = loadIs(world), all = dugOf(world, good) + many, loads = Math.floor(all / per), left = all % per, { [good]: _was, ...rest } = pilot?.dug || {};
  const { world: laden, problem } = loads ? withLoaded(world, { key: good, many: loads, from: place }) : { world }; if (problem) return { world, loads: 0, problem };
  const dug = left ? { ...rest, [good]: left } : rest; return { loads, world: withAge(laden, ({ pilot: its }) => { const { dug: _old, ...is } = its || {}; return { pilot: Object.keys(dug).length ? { ...is, dug } : is }; }) };
};
/** How many pieces of it he has that make no whole load yet. */
export const dugOf = (world, good) => Math.max(0, Math.min(loadIs(world) - 1, Math.floor(Number(ageOf(world).pilot?.dug?.[good]) || 0)));
/** How many more pieces of it fit. */
export const roomFor = (world, good) => { const room = holdRoom(world); return room === Infinity ? Infinity : room > 0 ? room * loadIs(world) - dugOf(world, good) : 0; };

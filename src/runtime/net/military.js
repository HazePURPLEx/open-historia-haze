/*! Open Historia — a country's military, once it is his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "What he can do".) Controlled, part of its army stands still. In chaos its units can't reach each other: few of them count
// for anything, and it can't go forward. That is in every war it is in, whoever's side it is on (wars.js). Siphoned, its designs make his research go
// faster, the more the better its army is. What chaos does to the country itself is numbers.js LOWERS. Pure.
import { armyOf } from "../warForces.js";
import { MILITARY } from "./numbers.js";
import { putTo, thereTo } from "./running.js";

// Its army as it is with what he does to it, for its part in a war. (`force`: warForces.js armyOf's. Nobody is lost by it: they are all there again after.)
export const standing = (world, country, force) => { const counts = world?.net ? MILITARY.counts[thereTo(world, country, "military")] ?? 1 : 1; return counts < 1 ? { ...force, size: force.size * counts } : force; };
export const cutOff = (world, country) => Boolean(world?.net) && thereTo(world, country, "military") === "chaos";

// How many times as fast his research goes with the designs he has: the best army's in full, each after it for less, as what they know is much the same.
export const fromDesigns = (world, countries = putTo(world, "military", "siphon")) => {
  const by = countries.map((country) => armyOf(world, country).quality).sort((a, b) => b - a).reduce((sum, quality, at) => sum + quality * MILITARY.designs * MILITARY.eachAfter ** at, 0);
  return Math.round((1 + by) * 1000) / 1000;
};

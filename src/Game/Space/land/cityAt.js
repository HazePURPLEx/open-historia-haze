/*! Open Historia — a place of his as he comes down to it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { asColony } from "../../../runtime/space/age/colony.js";
import { homesOn } from "../../../runtime/space/age/settled.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { cityThere } from "../walk/hisCity.js";
import { cityOf } from "../walk/plan.js";

/** `key`: a place he can land at (fly/marks.js). The same city he walks through (walk/Walk.jsx), with the ground it stands on: { city, seed, near }; `city` null where nothing of his stands. */
export const cityAt = (world, place, key, date) => {
  if (!homesOn(world, place, date).some((one) => one.id === key && !one.left)) return { city: null };
  const its = asColony(world, key, date), colony = its.id ? colonyBy(its.world, its.id) : null; if (!colony) return { city: null };
  const stands = cityThere(its.world, colony, date); return { city: cityOf(stands), seed: stands.seed, near: stands.near };
};

/*! Open Historia — what stands on the ground of a colony of his, for whoever draws it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one answer to "how is it there today", out of the save: the map draws it from the air, he walks through it (Walk.jsx) and lands beside it. Pure.
import { colonyOn } from "../../../runtime/space/age/colony.js";
import { greenOn } from "../../../runtime/space/age/green.js";
import { landGround } from "../../../runtime/space/age/lands.js";
import { homesOn } from "../../../runtime/space/age/settled.js";
import { coloniesOf } from "../../../runtime/space/age/standing.js";
import { standsOn } from "../../../runtime/space/age/plots.js";
import { groundOf } from "../colonySaid.js";
import { campedOn } from "../groundSigns.js";
import { landingsOn } from "../fly/marks.js";
import { barsNow } from "../world/worldLook.js";
import { cityOf } from "./plan.js";

/** `colony`: one of coloniesOf's. { place, seed, near, towers, plots: [{ at, what }] }, with what is being built as "site". (A dome without air still stands.) */
export const standsThere = (world, colony, date) => ({ place: colony.place, ...groundOf(colony), towers: colonyOn(world, colony, date).stage.rings >= 3, plots: colony.plots.map((one) => ({ at: one.at, what: one.lost && one.on > date ? one.what : standsOn(one, date) || "site" })) });
/** The same for somebody who stands in it: with what they landed in while there are no homes, and how much air, warmth, water and life there is by now. */
export const cityThere = (world, colony, date) => { const it = standsThere(world, colony, date); return { ...campedOn(it, { land: "", since: date, people: colony.people }, "", date), bars: barsNow(greenOn(world, colony.place, date).bars) }; };
/** For whoever comes down on a world (land/inGame.js): the place he can land at (fly/marks.js) by its key, and the city or the camp there as cityOf has it with its ground (`seed`, `near`), or null where nothing of his stands. */
export const hisCity = (world, place, key, date) => {
  const mark = landingsOn(world, place, date).find((one) => one.key === key) || null, home = homesOn(world, place, date).find((one) => one.id === key && !one.left); if (!home) return { mark, city: null };
  if (home.colony) { const its = cityThere(world, coloniesOf(world, date).find((one) => one.id === key), date); return { mark, city: cityOf(its), seed: its.seed, near: its.near }; }
  return { mark, city: cityOf({ ...campedOn({ plots: [] }, home, home.land, date), bars: barsNow(greenOn(world, place, date).bars), towers: false }), ...landGround(place, home.land) };
};

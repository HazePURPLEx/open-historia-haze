/*! Open Historia — what stands on the ground of a colony of his, for whoever draws it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one answer to "how is it there today", out of the save: the map draws it from the air, he walks through it (Walk.jsx) and lands beside it. Pure.
import { colonyOn } from "../../../runtime/space/age/colony.js";
import { greenOn } from "../../../runtime/space/age/green.js";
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
/** For whoever comes down on a world (land/scene.js): the place he can land at (fly/marks.js) by its key, and the city there as cityOf has it, or null where nothing of his stands. */
export const hisCity = (world, place, key, date) => { const mark = landingsOn(world, place, date).find((one) => one.key === key) || null, colony = coloniesOf(world, date).find((one) => one.place === place && (one.id === key || one.base === key)); return { mark, city: colony ? cityOf(cityThere(world, colony, date)) : null }; };

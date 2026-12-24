/*! Open Historia — what his watching satellites see © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everybody is told of an army in words ("a small army, poor"). With a satellite of his watching (space/atWork.js) he has it in numbers, as the wars reckon it
// (warForces.js): how many soldiers, how good, how fresh. Nothing without one. Pure.
import { armyOf } from "../warForces.js";
import { satellitesOn } from "./atWork.js";

const soldiers = (thousands) => (Math.round(thousands * 10) * 100).toLocaleString("en-GB");
// { soldiers, more (called up beside them), good (of 100, an ordinary army 50), fresh (percent), nuclear } or null.
export const seenFromAbove = (world, country, date = "") => {
  if (!country || !satellitesOn(world, date).watch) return null;
  const army = armyOf(world, country);
  return { soldiers: soldiers(army.size), ...(army.called >= 0.1 ? { more: soldiers(army.called) } : {}), good: Math.round(army.quality), fresh: Math.round(army.condition), nuclear: army.nuclear };
};
export const seenSaid = (seen) => (seen ? `${seen.soldiers} soldiers${seen.more ? ` and ${seen.more} called up` : ""}, ${seen.good} out of 100 for skill and weapons, ${seen.fresh}% fresh.` : "");

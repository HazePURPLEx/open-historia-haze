/*! Open Historia — whether one of his fleets was just sent to another star © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the sound of the hyperdrive: a fleet has an order it did not have, and the order takes it to another star than the one it is at; or it is at another
// star already, as the best engines are in the same moment.
import { fleetAt, fleetsOf } from "../../runtime/space/age/fleets.js";
import { placeOf } from "../../runtime/space/age/roads.js";
import { starOf } from "../../runtime/space/age/stars.js";

const starAt = (world, id, date) => starOf(fleetAt(world, id, date)?.from || "");
export const sentToStar = (before, after, date) => {
  const had = new Map(fleetsOf(before).map((one) => [one.id, JSON.stringify(one.order || null)]));
  return fleetsOf(after).filter((one) => had.has(one.id)).some((one) => {
    const from = starAt(before, one.id, date);
    return starAt(after, one.id, date) !== from || Boolean(one.order?.to && had.get(one.id) !== JSON.stringify(one.order) && starOf(placeOf(after, one.order.to)) !== from);
  });
};

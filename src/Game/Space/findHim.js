/*! Open Historia — where "Find me" goes on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On another world: that world. On his way: his ship, with all of its road in the picture, or the fleet he flies with; the road alone where neither is his. Pure.
import { himOn } from "../../runtime/space/age/him.js";
import { OWN_SHIP, ownAsFleet } from "../../runtime/space/age/ownWay.js";
import { shipWithHim } from "../../runtime/space/age/shipStays.js";
import { flagshipOf, heIsOn, worldOf } from "../../runtime/space/age/whereHe.js";
import { roadFrom, whereFleet } from "./theirWay.js";

/** What openSpace is given as `place`, or null while he is on the Earth or over it. */
export const findHim = (world, date) => {
  const on = heIsOn(world, date); if (on) return on === "earth" ? null : on;
  const now = himOn(world, date), leg = shipWithHim(world, date) ? ownAsFleet(world, date)?.leg : null; if (leg) return { ...roadFrom(leg.from, leg.to), page: "fleets", pick: OWN_SHIP };
  if (now?.at === "flagship" && now.state === "there") { const { id } = flagshipOf(world); return { ...whereFleet(world, id, date), page: "fleets", pick: id }; }
  const goes = now && worldOf(world, now.at, date); return !now ? null : now.state === "coming" ? roadFrom(goes, "earth") : roadFrom(worldOf(world, now.from || "", date), goes);
};

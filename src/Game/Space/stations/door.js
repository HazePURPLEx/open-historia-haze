/*! Open Historia — what the small card on the map says of a station, and how he gets into it from there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For near/nearSaid.js and StationsHere.jsx. Pure; whose it is, what it does and whom it lets in are runtime/space/age/stations.js's.
import { himOn } from "../../../runtime/space/age/him.js";
import { isYou, partyOf } from "../../../runtime/space/age/parties.js";
import { fliesRound, flownShip, shipAt } from "../../../runtime/space/age/pilot.js";
import { letsIn, monthOfStation, sizeOf, stationBy } from "../../../runtime/space/age/stations.js";
import { peopleSaid } from "../colonySaid.js";
import { creditSaid, daySaid } from "../spaceView.js";

/** How he gets in, by pressing: "aboard" (he is docked, and it has a street), "counters" (docked at one without), "dock" (his ship is over the same world, and brings itself in), or "" where he has to come there first or isn't let in. `seat`: what he is in with the map open over it, "ship" or "foot". */
export const doorOf = (world, one, date, { player = "", seat = "" } = {}) => {
  if (!one || one.since > date) return "";
  const him = himOn(world, date), there = him?.at === one.id && him.state === "there", ship = flownShip(world) ? shipAt(world, date) : null, out = there && ship && !ship.landed;
  if (there && !out) return !sizeOf(one).walk ? "counters" : seat === "foot" ? "" : "aboard";
  return flownShip(world) && seat !== "foot" && fliesRound(world, date) === one.place && letsIn(world, one.id, date, player).in ? "dock" : "";
};
/** Where the flight brings him for it: Flight.jsx `wish.to`. */
export const dockAt = (one) => ({ place: one.place, name: one.name, to: one.id, spot: null, dock: true });

const ACTS = { aboard: { key: "station:aboard", icon: "walk", label: "Go aboard" }, dock: { key: "station:dock", icon: "ship", label: "Dock" } };
/** The one he has pressed, where `pick` is a station: as nearSaid gives it. Null for anything else. */
export const stationNear = (world, player, pick, date, { seat = "" } = {}) => {
  const one = pick ? stationBy(world, pick) : null; if (!one) return null;
  const yours = isYou(one.owner), open = one.since <= date, can = letsIn(world, one.id, date, player), door = doorOf(world, one, date, { player, seat }), month = yours && open ? monthOfStation(world, one) : 0, whose = yours ? "Your station" : partyOf(world, one.owner)?.name || "A station";
  const says = !open ? `${whose}, opens on ${daySaid(one.since)}` : !can.in ? can.why : `${whose}${one.people ? `, ${peopleSaid(one.people)}` : ""}`;
  return { says, brings: month > 0 ? { text: `Brings you ${creditSaid(month)} a month`, good: true } : null, acts: door === "counters" ? [{ key: one.id, icon: "goods", label: "Counters" }] : door ? [ACTS[door]] : [] };
};

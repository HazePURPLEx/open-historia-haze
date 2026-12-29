/*! Open Historia — what is picked on the map of space, as somewhere to get to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { landAt } from "../../runtime/space/age/lands.js";
import { homesOn } from "../../runtime/space/age/settled.js";
import { isGone } from "../../runtime/space/age/gone.js";
import { himOn, spotsOn, wayFor } from "../../runtime/space/age/him.js";
import { boundFor, fliesRound, flownShip, shipAt, wayToFly } from "../../runtime/space/age/pilot.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { stationBy } from "../../runtime/space/age/stations.js";
import { worldOf } from "../../runtime/space/age/whereHe.js";

// Where that is: { place, name, to: a place of his there, spot: { lng, lat } }.
export const pickedOn = (world, { place, spot, colony, pick }, date) => {
  const station = place && !spot && !colony && pick ? stationBy(world, pick, date) : null; if (station) return { place: station.place, name: station.name, to: station.id, spot: null };
  const key = place === "orbit" ? "earth" : place, homes = key === "earth" ? [] : homesOn(world, place, date).filter((one) => !one.left), home = homes.find((one) => one.id === colony) || (spot && homes.find((one) => one.land === spot)), land = home || (spot && landAt(place, spot));
  return { place: key, name: home?.name || land?.name || "", to: home?.id || "", spot: land ? { lng: land.lng, lat: land.lat } : null };
};
/** Everything that can be done to get to what is picked: { here, going, by, problem, ship, go, fly, mine, walk }. `seat`: what he is in just now, with the map open over it: "ship" or "foot" (Space/seat/). Up in his ship he is over a world and in none of its cities, and he gets out of it to walk. `mine`: his own ship is there already. */
export const waysTo = (world, at, date, { seat = "" } = {}) => {
  if (isGone(world, at.place)) return { here: false };
  const goal = pickedOn(world, at, date), him = himOn(world, date), stands = him?.state === "there" ? him.at : him?.state === "waiting" ? him.from || "" : "", colony = stands ? coloniesOf(world, date).find((one) => one.id === stands || one.base === stands) : null, ids = [stands, colony?.id, colony?.base].filter(Boolean);
  const up = seat === "ship" && !shipAt(world, date)?.landed, here = Boolean(stands) && (goal.to ? !up && ids.includes(goal.to) : !goal.spot && worldOf(world, stands, date) === goal.place), moving = ["going", "coming"].includes(him?.state);
  const spots = goal.place === "earth" ? [] : spotsOn(world, goal.place, date), to = spots.find(({ key }) => key === goal.to)?.key || spots.find(({ key }) => key !== him?.at)?.key || "", way = !here && !moving && to && !(up && ids.includes(goal.to)) ? wayFor(world, to, date) : null;
  const sails = flownShip(world) && fliesRound(world, date) ? wayToFly(world, goal.place, date, goal.to) : null, fly = sails && !sails.problem && (!sails.here || (goal.spot && !here)) ? { ...goal, name: goal.name || (goal.place === "earth" ? "the Earth" : sails.name) } : null;
  // (On his way, only the world he is on his way to says so.)
  return { here, him: him?.state || "", on: moving && boundFor(world, date) === goal.place ? (him.state === "coming" ? him.back.due : him.due) : "", heads: moving ? him.to : "", mine: Boolean(sails?.here) && !fly && !moving, by: way?.problem ? "" : way?.arrives || (fly ? sails.arrives : ""), problem: way?.problem || "", ship: Boolean(way?.ship), go: way && !way.problem ? to : "", fly, walk: here && colony && !seat ? colony.id : "" };
};

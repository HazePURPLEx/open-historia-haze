/*! Open Historia — stopping what is on its way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Stop" on the card of his ship or of a fleet (near/). What hasn't left yet stays where it is. Nothing stands still in the empty space between two worlds, so what is under way
// stops at the world that is nearest to it, and the button says which: "Stop at Mars". Where that is the world it is bound for anyway, there is nothing to stop.
//   → { place, label, change } or null. `change`: (world) => { world, problem }, written down with its Undo as an order of his is.
// The same orders as by hand (ownShip.js, runtime/space/age/fleets.js), so the days and the road are those of any other. Pure.
import { fleetAt, fleetNamed, withOrder } from "../../../runtime/space/age/fleets.js";
import { OWN_HELM } from "../../../runtime/space/age/helm.js";
import { himOn, withHimHome, withHisDays } from "../../../runtime/space/age/him.js";
import { fliesRound, flownShip } from "../../../runtime/space/age/pilot.js";
import { withAgeOn } from "../../../runtime/space/age/record.js";
import { placeOf, whereSaid } from "../../../runtime/space/age/roads.js";
import { shipWithHim } from "../../../runtime/space/age/shipStays.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { planetAt } from "../../../runtime/space/orbits.js";
import { shareOf } from "../../../runtime/space/age/aloft.js";
import { ownSent, planet, spotOn } from "./ownShip.js";

const ROUND_THE_SUN = Object.freeze(["mercury", "venus", "earth", "mars", "ceres", "jupiter", "saturn", "uranus", "neptune", "pluto"]);
const at = (world, place, change) => ({ place, label: `Stop at ${whereSaid(world, place)}`, change });

/** His own ship. From one star to another it can only turn round for home ("Turn back"). */
export const ownStop = (world, when) => {
  const { date } = when, now = flownShip(world) && shipWithHim(world, date) ? himOn(world, date) : null; if (!now || now.state === "there") return null;
  // (He hasn't left: from the Earth it is only called off, and elsewhere he is still at the place he was.)
  if (now.state === "waiting") return { place: fliesRound(world, date), label: "Stop", change: (was) => { const { him } = was.hisSpace.age; return !him.from ? withHimHome(was, when) : { world: withHisDays(withAgeOn(was, date, () => { const { from, back: _back, by: _by, on: _on, off: _off, ...rest } = him; return { him: { ...rest, at: from, left: date, due: date, there: true } }; }), date) }; } };
  const road = OWN_HELM.road(world, date); if (!road || [road.from, road.to].some(starOf)) return null;
  const is = spotOn(road, date), all = ROUND_THE_SUN.map((place) => { const lies = planetAt(place, date); return lies && { place, far: Math.hypot(lies.x - is.x, lies.y - is.y) }; }).filter(Boolean).sort((a, b) => a.far - b.far);
  for (const { place } of all) { if (place === planet(road.to)) return null; const its = ownSent(world, { place: place === "earth" ? "orbit" : place }, when); if (its?.state === "goes" && its.acts[0].change) return at(world, place, its.acts[0].change); }
  return null;
};

/** A fleet of his: with an order it is given no other, and one on its way ends it at the nearer of the two worlds it is between. */
export const fleetStop = (world, player, id, when) => {
  const { date } = when, fleet = fleetNamed(world, id), now = fleet && fleetAt(world, id, date); if (!now) return null;
  const none = (was) => withOrder(was, player, id, {}, when); /* (A way that took no day is behind it already, whatever the map still shows of it.) */ if (now.state !== "flying") return fleet.order && !(fleet.order.do === "go" && placeOf(world, fleet.order.to) === now.from) ? { place: now.from, label: "Stop", change: none } : null;
  if (shareOf(fleet.leg, date) < 0.5) return at(world, now.from, (was) => withOrder(was, player, id, now.from === "earth" ? { do: "home" } : { do: "go", to: now.from }, when));
  const ends = !fleet.order || (["go", "home"].includes(fleet.order.do) && placeOf(world, fleet.order.to || "earth") === now.to);
  return ends ? null : at(world, now.to, none);
};

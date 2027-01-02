/*! Open Historia — sending his own ship on the map: press it, press where it goes with the right button © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner, 29 December 2026: "my ship should be easily clickable and fly where needed". The same as a fleet (send/fleet.js), and the same trip as "Fly there" on the card of a world: he goes along
// in it, in as many days (runtime/space/age/pilot.js, withOwnTrip). Pure.
//   On its way round the Sun it turns where it is, and goes straight there from that spot, as when he steers it himself (fly/system/inGame.js).
//   On its way to a star, or from one, it can turn round for home, and goes on anywhere else once it is there.
import { addGameDays, diffGameDays } from "../../../runtime/gameDates.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { OWN_HELM } from "../../../runtime/space/age/helm.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { OWN_SHIP } from "../../../runtime/space/age/ownWay.js";
import { boundFor, fliesRound, flownShip, withLanding, withOwnCourse, withOwnTrip, withShipFlown } from "../../../runtime/space/age/pilot.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { engineByHand, takesNoTime, whereSaid } from "../../../runtime/space/age/roads.js";
import { shipStays, shipWithHim } from "../../../runtime/space/age/shipStays.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { stoppedOf } from "../../../runtime/space/age/stopped.js";
import { AU_KM, daysByHand, planetAt } from "../../../runtime/space/orbits.js";
import { worldOf } from "../../../runtime/space/age/whereHe.js";
import { pickedOn } from "../../Getting/pickedOn.js";
import { wayOf } from "../ships/formation.js";
import { daySaid } from "../spaceView.js";
import { worldMeant } from "./fleet.js";
import { isLongWay } from "./longWay.js";

const upper = (text) => text.replace(/^the /, "The ");
export const planet = (key) => (key === "moon" ? "earth" : key);
// Where it is on its road, in AU from the Sun; and how many days it takes from there to a world, straight on.
export const spotOn = (road, date) => wayOf(road)?.(road.share) || planetAt(planet(road.from), date);
const daysFrom = (world, at, to, date) => {
  if (takesNoTime(world, date)) return 1; const engine = engineByHand(world, date), dials = { rocket: ruleNumber(world, "w-rocket"), nuclear: ruleNumber(world, "w-nuclear") }; let days = 1;
  for (let turn = 0; turn < 6; turn += 1) { const goal = planetAt(planet(to), addGameDays(date, days)); if (!goal) return null; days = Math.max(1, Math.round(daysByHand(engine, Math.hypot(goal.x - at.x, goal.y - at.y) * AU_KM, dials))); }
  return days;
};
// Whether he is at a place of his there already, by the key him.js has for it: a colony goes by the base it grew from as well.
const standsAt = (world, now, key) => now?.at === key || ageOf(world).colonies.some((one) => [one.id, one.base].includes(key) && [one.id, one.base].includes(now?.at));
// What a press there would do for it (movers.js, `sees`). `on`: { place, spot } or { star }; from the list of his ships (ShipsPanel.jsx) also `to`, the very place there by its key (him.js),
// and `ship`, which of his he takes: he changes to it as he sets off.
export const ownSent = (world, on, when, player = "") => {
  const { date } = when, to = flownShip(world) ? worldMeant(world, on, date) : ""; if (!flownShip(world)) return null;
  if (!to) return { state: "no", to: "", problem: "Your ship can't go there." };
  const said = { to, name: whereSaid(world, to) }, round = fliesRound(world, date), now = himOn(world, date), road = OWN_HELM.road(world, date);
  if (!shipWithHim(world, date)) return { ...said, state: "no", problem: `Your ship waits for you at ${whereSaid(world, shipStays(world).place)}` };
  if (round === to && now?.state !== "waiting" && (!on.to || standsAt(world, now, on.to))) return { ...said, state: "there" };
  if (boundFor(world, date) === to || (now?.state === "waiting" && worldOf(world, now.at, now.due) === to)) return { ...said, state: "told" };
  const changes = Boolean(on.ship) && on.ship !== flownShip(world).id, taken = (was) => (changes ? withShipFlown(was, on.ship, when) : { world: was });
  // (The Earth he has stopped catches up as he comes home, in the ordinary skip: he is asked first.)
  if (to === "earth" && !on.to && stoppedOf(world)) return { ...said, state: "goes", due: date, days: 0, first: "", plan: null, asks: true, note: "The Earth catches up with everything it missed, in one skip", acts: [{ key: "home", label: "Fly home", home: true, ...(changes ? { first: taken } : {}) }] };
  const goal = on.to ? on.to : on.place && on.spot ? pickedOn(world, { place: on.place, spot: on.spot }, date).to : "", at = road && ![road.from, to, road.to].some(starOf) ? spotOn(road, date) : null, days = at ? daysFrom(world, at, to, date) : null;
  if (!round && !days && !(to === "earth" && now?.state === "going")) return { ...said, state: "no", problem: `You are on your way to ${whereSaid(world, road?.to || boundFor(world, date))}. Your ship can go on from there` };
  const sails = (was) => (days ? withOwnCourse(was, to, days, when, null, [at.x, at.y]) : on.to ? withLanding(was, on.to, when, player) : withOwnTrip(was, to, when, goal)), change = (was) => { const one = taken(was); return one.problem ? one : sails(one.world); }, tried = change(world); if (tried.problem) return { ...said, state: "no", problem: tried.problem };
  const due = tried.due || (on.to && himOn(tried.world, date)?.due) || date, way = OWN_HELM.road(tried.world, due > date ? date : due), left = himOn(tried.world, date)?.left;
  const plan = days ? { from: road.from, to, engine: engineByHand(world, date), leaves: date, arrives: due, by: [at.x, at.y] } : { from: way?.from || round || road?.to || "earth", to, engine: way?.engine || "", leaves: left && left > date ? left : date, arrives: due, free: true };
  const lasts = Math.max(0, diffGameDays(date, due));
  return { ...said, state: "goes", due, days: lasts, first: "", asks: isLongWay(lasts), plan: round === to ? null : { ...plan, leavesSaid: "", arrivesSaid: `${upper(said.name)}, ${daySaid(due)}`, aim: true }, acts: [{ key: "go", label: "Fly there", change }] };
};
// Pressed on the map. (Where it goes is said as the card says it: the place he goes to, not the world that is on.)
export const ownMover = (world, player, at, when) => {
  if (at.page !== "fleets" || at.pick !== OWN_SHIP || !flownShip(world)) return null;
  const { date } = when, now = himOn(world, date), bound = shipWithHim(world, date) ? boundFor(world, date) : "", road = bound ? OWN_HELM.road(world, date) : null;
  return { key: OWN_SHIP, kind: "own", name: "Your ship", keep: { page: "fleets", pick: OWN_SHIP }, going: !bound ? "" : now.state === "going" ? now.to : whereSaid(world, bound), ...(!bound && now?.state === "waiting" && shipWithHim(world, date) ? { leaves: { to: now.to, on: now.left } } : {}), back: !road ? null : ![road.from, road.to].some(starOf) ? { place: road.from } : now?.state === "going" ? { place: "earth" } : null, sees: (on) => ownSent(world, on, when, player) };
};

/*! Open Historia — sending a fleet on the map: press the fleet, press where it goes with the right button © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner, 28 December 2026: "The fleet commands should be you seelect the ship and tell it where it goes". What is under the pointer is tried on a copy first, so the road and
// the day on the map are those it will have. It is the same order as "Go somewhere" on its card (runtime/space/age/fleets.js, withOrder). Pure.
import { diffGameDays } from "../../../runtime/gameDates.js";
import { fleetAt, fleetNamed, roadFor, withOrder } from "../../../runtime/space/age/fleets.js";
import { placeOf, whereSaid } from "../../../runtime/space/age/roads.js";
import { coloniesOf } from "../../../runtime/space/age/standing.js";
import { starOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { daySaid } from "../spaceView.js";
import { flightOf } from "../theirWay.js";
import { isLongWay } from "./longWay.js";

// Which world a press means. `on`: { place } or { star }. At a star it is where people of his live, or the first world there; at the Sun, the Earth. "" where a ship can't go.
export const worldMeant = (world, on, date) => (on?.place ? placeOf(world, on.place) : on?.star === "sun" ? "earth" : on?.star ? coloniesOf(world, date).find((one) => starOf(one.place) === on.star)?.place || worldsRound(on.star)[0]?.key || "" : "");

// What a press there would do for the fleet he has picked (movers.js, `sees`), with the `order` it is. A ship on its way doesn't always turn round: `first` is the world it comes to before.
export const sentBy = (world, player, id, on, when) => {
  const { date } = when, fleet = fleetNamed(world, id), to = fleet && worldMeant(world, on, date); if (!fleet) return null;
  if (!to) return { state: "no", to: "", problem: "Your ships can't go there." };
  const now = fleetAt(world, id, date), said = { to, name: whereSaid(world, to) };
  if (now.state === "port" && now.from === to) return { ...said, state: "there" };
  if (fleet.order?.do === "go" && placeOf(world, fleet.order.to) === to) return { ...said, state: "told" };
  const order = { do: "go", to }, tried = withOrder(world, player, id, order, when); if (tried.problem) return { ...said, state: "no", problem: tried.problem };
  const next = fleetAt(tried.world, id, date), port = next.next || next.to, due = next.due || date;
  const then = port === to ? null : roadFor(tried.world, fleetNamed(tried.world, id), port, to, due), last = then ? then.arrives : due;
  const plan = then ? { from: port, to, engine: then.engine, leaves: then.leaves, arrives: then.arrives } : flightOf(tried.world, id, date) || (now.state === "port" && now.from !== to ? { from: now.from, to, engine: "", leaves: date, arrives: date } : null);
  const days = Math.max(0, diffGameDays(date, last));
  return { ...said, state: "goes", order, due: last, days, asks: isLongWay(days), first: then ? whereSaid(world, port) : "", plan: plan && { ...plan, leavesSaid: "", arrivesSaid: `${said.name.replace(/^the /, "The ")}, ${daySaid(last)}`, aim: true }, acts: [{ key: "go", label: "Go there", change: (was) => withOrder(was, player, id, order, when) }] };
};
// The fleet he has opened, on the map or on its card.
export const fleetMover = (world, player, at, when) => {
  const fleet = at.page === "fleets" && at.pick ? fleetNamed(world, at.pick) : null; if (!fleet) return null;
  const now = fleetAt(world, fleet.id, when.date);
  return { key: fleet.id, kind: "fleet", name: fleet.name, keep: { page: "fleets", pick: fleet.id }, going: now.state === "flying" ? whereSaid(world, now.to) : "", back: now.state === "flying" && now.from !== "earth" ? { place: now.from } : null, ...(now.state === "loading" && now.next && now.left > when.date ? { leaves: { to: whereSaid(world, now.next), on: now.left } } : {}), sees: (on) => sentBy(world, player, fleet.id, on, when) };
};

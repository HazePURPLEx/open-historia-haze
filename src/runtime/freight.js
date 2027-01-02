/*! Open Historia — what is on its way to a rocket: deliveries and the flights they are booked on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A delivery is ordered, goes to the launch site, and is aboard if it got there before loading closed; if not, it is booked on the next flight. Nothing is
// guessed or drawn by lot here: what was sent, when and how says it all. Whoever asks what came of one reads it here, never which button was pressed.
//
// world.freight:
//   orders   [{ id, for, by, what, to, job, made, first, flight, goes, there, state, missed: [{ flight, on }], hands: [{ who, what, on }] }]
//            `for` who pays, `by` who carries, `job` the job of his it came of; `first` the flight it was booked on first, never changed; `goes` "" till
//            somebody says how, then "ordinary" or "express"; `there` the day it reaches the site; `state` ordered, on the way, at the site, flown
//   flights  [{ id, owner, closes, leaves, state }]   `closes` the last day to load; `state` planned or gone
//
// Within one day: goods arrive, loading closes, flights leave. The same however the days are cut. Pure, and nothing of it is told to the AI.
import { addGameDays, compareGameDates, isGameDate } from "./gameDates.js";

// The last of these that are over are kept; how long till the next flight, and how long each way of sending takes.
export const KEPT = 12, NEXT_FLIGHT = 28, TAKES = Object.freeze({ ordinary: 7, express: 1 }), LOADS = 6;
export const ORDER_STATES = Object.freeze(["ordered", "on the way", "at the site", "flown"]);
const list = (value) => (Array.isArray(value) ? value : []);
const text = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const by = (a, b) => compareGameDates(a, b) <= 0;

export const freightRead = (raw) => {
  const flights = list(raw?.flights).filter((one) => one?.id && isGameDate(one.closes) && isGameDate(one.leaves)).map((one) => ({ id: text(one.id), owner: text(one.owner), closes: one.closes, leaves: one.leaves, state: one.state === "gone" ? "gone" : "planned" })), known = new Set(flights.map((one) => one.id));
  const orders = list(raw?.orders).filter((one) => one?.id && isGameDate(one.made) && known.has(text(one.flight))).map((one) => ({ id: text(one.id), for: text(one.for), by: text(one.by), what: text(one.what), to: text(one.to), job: text(one.job), made: one.made, first: text(one.first), flight: text(one.flight),
    goes: TAKES[one.goes] ? one.goes : "", there: isGameDate(one.there) ? one.there : "", state: ORDER_STATES.includes(one.state) ? one.state : "ordered",
    missed: list(one.missed).filter((each) => isGameDate(each?.on)).map((each) => ({ flight: text(each.flight), on: each.on })), hands: list(one.hands).filter((each) => isGameDate(each?.on)).map((each) => ({ who: text(each.who), what: text(each.what), on: each.on })) }));
  return { orders, flights };
};
export const orderOf = (world, id) => freightRead(world?.freight).orders.find((one) => one.id === id) || null;
export const flightOf = (world, order) => freightRead(world?.freight).flights.find((one) => one.id === order?.flight) || null;
const withOrder = (world, id, change) => { const kept = freightRead(world?.freight); return { ...world, freight: { ...kept, orders: kept.orders.map((one) => (one.id === id ? { ...one, ...change(one) } : one)) } }; };

/** What is made on `date`, and the flight it is booked on: loading closes in six days and it leaves the day after. */
export const withOrderMade = (world, { id, job = "", owner, what, to = "", date }) => {
  const kept = freightRead(world?.freight), flight = { id: `flight-${id}`, owner, closes: addGameDays(date, LOADS), leaves: addGameDays(date, LOADS + 1), state: "planned" };
  if (kept.orders.some((one) => one.id === id)) return world;
  const order = { id, for: owner, by: owner, what, to, job, made: date, first: flight.id, flight: flight.id, goes: "", there: "", state: "ordered", missed: [], hands: [] };
  return { ...world, freight: { orders: [...kept.orders, order], flights: [...kept.flights, flight] } };
};
/** It is sent, "ordinary" or "express", from that day. `who`: whoever said so. */
export const withOrderSent = (world, id, how, { date, who = "" }) => withOrder(world, id, (one) => (one.state === "ordered" ? { goes: how, there: addGameDays(how === "express" ? date : one.made, TAKES[how]), state: "on the way", hands: [...one.hands, { who, what: how, on: date }] } : {}));
/** The launch site holds the flight of it for that many days. */
export const withFlightHeld = (world, id, days) => { const order = orderOf(world, id), kept = freightRead(world?.freight); return { ...world, freight: { ...kept, flights: kept.flights.map((one) => (one.id === order?.flight && one.state === "planned" ? { ...one, closes: addGameDays(one.closes, days), leaves: addGameDays(one.leaves, days) } : one)) } }; };

/** The days to `to` have passed. One nobody has said anything about goes the ordinary way, as it would have from the start. */
export const settleFreight = (world, to) => {
  if (!world?.freight || !isGameDate(to)) return world;
  const kept = freightRead(world.freight), flights = [...kept.flights];
  const orders = kept.orders.map((given) => {
    let one = given;
    while (one.state !== "flown") {
      const at = flights.findIndex((each) => each.id === one.flight), flight = flights[at];
      if (!one.goes && by(addGameDays(flight.closes, -1), to)) one = { ...one, goes: "ordinary", there: addGameDays(one.made, TAKES.ordinary), state: "on the way" };
      if (one.goes && by(one.there, to)) one = { ...one, state: "at the site" };
      if (!by(flight.closes, to)) break;
      if (by(one.there, flight.closes)) { if (!by(flight.leaves, to)) break; one = { ...one, state: "flown" }; break; }
      // (It missed this one, which flies all the same, and is booked on the next.)
      const next = { id: `${flight.id}-next`, owner: flight.owner, closes: addGameDays(flight.closes, NEXT_FLIGHT), leaves: addGameDays(flight.leaves, NEXT_FLIGHT), state: "planned" };
      if (!flights.some((each) => each.id === next.id)) flights.push(next);
      one = { ...one, flight: next.id, missed: [...one.missed, { flight: flight.id, on: flight.closes }] };
    }
    return one;
  });
  const open = orders.filter((one) => one.state !== "flown"), over = orders.filter((one) => one.state === "flown").slice(-KEPT), keeps = new Set([...open, ...over].flatMap((one) => [one.flight, one.first, ...one.missed.map((each) => each.flight)]));
  return { ...world, freight: { orders: orders.filter((one) => open.includes(one) || over.includes(one)), flights: flights.filter((one) => keeps.has(one.id)).map((one) => (by(one.leaves, to) ? { ...one, state: "gone" } : one)) } };
};

/** What he decided about a delivery taken back (recordChanges.js): each he had a hand in since stands as it did, and so does its flight. */
export const freightBack = (now, was) => {
  const kept = freightRead(now), before = freightRead(was), undone = new Map(before.orders.filter((one) => { const at = kept.orders.find((each) => each.id === one.id); return at && at.hands.length > one.hands.length; }).map((one) => [one.id, one]));
  const flights = new Map([...undone.values()].map((one) => before.flights.find((each) => each.id === one.flight)).filter(Boolean).map((one) => [one.id, one]));
  return { orders: kept.orders.map((one) => undone.get(one.id) || one), flights: kept.flights.map((one) => flights.get(one.id) || one) };
};
export const freightMoved = (before, after) => { const had = new Map(freightRead(before).orders.map((one) => [one.id, one.hands.length])); return freightRead(after).orders.filter((one) => one.hands.length > (had.get(one.id) ?? 0)).map((one) => `Delivery: ${one.what}`); };

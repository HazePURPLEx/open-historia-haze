/*! Open Historia — his ships, his fleets, and what he has told them to do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A ship is begun and paid for by a press, and is finished on its day at the dock over the Earth (or at a shipyard of a colony). A fleet has a
// name, somebody to lead it and one order, and goes on with that by itself till he gives it another. Nothing is lost and nothing goes wrong.
//
//   yards     [{ id, at, what, count, since, on, fleet }]       `count` still to come; `on` the day the next is finished, on the first of a place's
//             own line only: the others wait for it; `fleet`: the one they are for
//   fleets    [{ id, name, colour, lead, ships, at, order: { do, from, to }, leg, aboard, … }]
//      at       where it is, or was last                leg      { from, to, left, due, engine }: `left` may be ahead (loading, or the planets have yet
//               to line up). Taken on by a faster ship, or turned round: `on` that day, and `had` how much of the road it had behind it
//      came     the day it last came into port          knew     the best engine he had when it was last looked over
//      round    how many days its trade's round takes   trips    how many times it has been there and back; `brought`: people it has carried
//      joining  [{ on, ships }], ships that are on their way to it
//
// Where one is on a day is read off those dates. EVERY PRICE AND SIZE HERE IS A FIRST GUESS but those of plan.md. Nothing is told to the AI. Pure.
import { fortuneOf, withMoneyOut } from "../../character.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { techAtWork } from "../../techAtWork.js";
import { baseOn, clean, fold, normalizeSpace } from "../atWork.js";
import { placeAt } from "../places.js";
import { knows } from "../program.js";
import { withKind } from "./colony.js";
import { foundOn } from "./knows.js";
import { runnerOf, runnerSaid } from "./people.js";
import { withColony, withPeople } from "./colony.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";
import { bestEngine, colonyAt, ENGINE_FINDS, placeOf, roadOn, starOf, whereSaid } from "./roads.js";
import { withSeen } from "./starMap.js";

const list = (value) => (Array.isArray(value) ? value : []);
const count = (value) => Math.round(value).toLocaleString("en-GB");
const three = (value) => (value > 0 ? Number(value.toPrecision(3)) : 0);
const MONTH = 365 / 12;
const lower = (text) => text.slice(0, 1).toLowerCase() + text.slice(1);

// --- The ships ---------------------------------------------------------------------------------------------------------------------------------
// `days`: how long one takes to build, one after another. `keep`: pounds a month.
const ship = (label, many, price, days, tech, does) => Object.freeze({ label, many, price, days, keep: price * 0.004, tech, does });
export const SHIPS = Object.freeze({
  scout: ship("Scout", "Scouts", 5e7, 10, "Orbital Dock", "Finds what is there, and is the first to any star."),
  freighter: ship("Freighter", "Freighters", 1.2e8, 20, "Orbital Dock", "Carries goods both ways, and earns money."),
  builder: ship("Builder", "Builders", 2e8, 30, "Builder Ships", "Puts up districts twice as fast, and carries what makes a world green."),
  cruiser: ship("Cruiser", "Cruisers", 6e8, 40, "Cruisers", "For war."),
  ark: ship("Ark", "Arks", 1e9, 60, "Ark Ships", "Takes settlers."),
  flagship: ship("Flagship", "Flagships", 5e9, 180, "The Flagship", "Your own, to live on with whoever you like. There is only one."),
});
export const SHIP_KEYS = Object.freeze(Object.keys(SHIPS));
export const shipsSaid = (ships) => { const all = SHIP_KEYS.filter((key) => ships?.[key]).map((key) => `${count(ships[key])} ${ships[key] === 1 ? SHIPS[key].label : SHIPS[key].many}`); return all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0] || ""; };
export const howMany = (ships) => SHIP_KEYS.reduce((sum, key) => sum + (ships?.[key] || 0), 0);
const added = (a, b) => Object.fromEntries(SHIP_KEYS.map((key) => [key, (a?.[key] || 0) + (b?.[key] || 0)]).filter(([, many]) => many > 0));
const whole = (ships) => added(Object.fromEntries(SHIP_KEYS.map((key) => [key, Math.max(0, Math.floor(Number(ships?.[key])) || 0)])), {});
// What each is worth in numbers on a day: soldiers a Cruiser counts for, settlers an Ark takes.
export const soldiersEach = (world, date) => (knows(world, "Star Lances", date) ? 10000 : knows(world, "Shields", date) ? 2000 : 500);
export const settlersEach = (world, date) => (knows(world, "Worldships", date) ? 1e6 : knows(world, "Great Arks", date) ? 20000 : 1000);

// --- The orders --------------------------------------------------------------------------------------------------------------------------------
// `needs`: the ship that does it. `to`: a place, a colony of his, or a country.
export const ORDERS = Object.freeze({
  go: { label: "Go somewhere", to: "place" },
  trade: { label: "Trade", to: "place", needs: "freighter", round: true },
  carry: { label: "Carry people", to: "colony", needs: "ark", round: true }, // (or to a world round another star where nobody lives yet: they found a colony there)
  green: { label: "Make a world green", to: "world", needs: "builder" },
  fight: { label: "Fight", to: "country", needs: "cruiser" },
  guard: { label: "Guard a country", to: "country", needs: "cruiser" },
  stand: { label: "Stand over a country", to: "country", needs: "cruiser" },
  home: { label: "Come home", to: "" },
});
const OVER = new Set(["fight", "guard", "stand"]);
export const orderSaid = (world, order) => {
  if (!ORDERS[order?.do]) return "Waiting for you";
  const from = whereSaid(world, order.from), to = whereSaid(world, order.to);
  return { go: `Going to ${to}`, trade: `Trading between ${from} and ${to}`, carry: `Carrying people from ${from} to ${to}`, green: `Making ${to} green`, fight: `Fighting over ${order.to}`, guard: `Guarding ${order.to}`, stand: `Standing over ${order.to}`, home: "Coming home" }[order.do];
};

// What a Freighter brings from a place each time it has been there and back, in pounds.
const LOAD = Object.freeze({ moon: 3e6, venus: 2e7, mars: 2.5e7, mercury: 3.5e7, ceres: 4e7, jupiter: 5e7, saturn: 6e7, uranus: 7.5e7, neptune: 7.5e7, pluto: 9e7 });
const loadOf = (world, a, b) => Math.max(...[a, b].map((key) => { const place = placeOf(world, key); return starOf(place) ? 1.5e8 : LOAD[place] || 0; }));
// Where there is something to trade: the Earth, wherever people of his live, and the asteroids once he mines them.
export const tradePlaces = (world, date) => {
  const { bases } = normalizeSpace(world?.hisSpace), had = new Set(), all = ["earth", ...ageOf(world).colonies.map(({ id }) => id), ...bases.filter((base) => base.place !== "orbit" && baseOn(base, date)).map(({ place }) => place), ...(knows(world, "Asteroid Mines", date) ? ["ceres"] : [])];
  return all.filter((key) => { const place = placeOf(world, key); return place && !had.has(place) && had.add(place); });
};

// --- His fleets as they are read ----------------------------------------------------------------------------------------------------------------
const read = new WeakMap();
const fleetOf = (raw) => { if (!read.has(raw)) { const made = { ...raw, name: raw.name || "Fleet", ships: whole(raw.ships), at: raw.at || "earth", order: ORDERS[raw.order?.do] ? raw.order : null, leg: raw.leg?.due && raw.leg?.left ? raw.leg : null }; read.set(raw, made); read.set(made, made); } return read.get(raw); };
export const fleetsOf = (world) => ageOf(world).fleets.map(fleetOf);
export const fleetNamed = (world, id) => fleetsOf(world).find((one) => one.id === id) || null;
// (Saved without what is empty.)
const tidy = (fleet) => Object.fromEntries(Object.entries(fleet).filter(([key, value]) => key === "ships" || (value !== null && value !== undefined && value !== "" && value !== 0 && !(Array.isArray(value) && !value.length))));
const saved = new WeakMap(), tidied = (fleets) => fleets.map((fleet) => { if (!saved.has(fleet)) saved.set(fleet, tidy(fleet)); return saved.get(fleet); });
const flying = (fleet, date) => Boolean(fleet.leg) && fleet.leg.left <= date && fleet.leg.due > date;
const shareOf = (leg, date, part = 0) => { const from = leg.on || leg.left, had = leg.had || 0, days = diffGameDays(from, leg.due); return Math.min(1, had + (1 - had) * (days > 0 ? Math.min(1, Math.max(0, (diffGameDays(from, date) + part) / days)) : 1)); };
// Where one is on a day, `part` of it gone: { from, to, part, state, over, left, due, engine }.
//   state   "port" (part 0, from and to the same) | "loading" (in port, and leaves on `left`) | "flying"
export const fleetAt = (world, id, date, part = 0) => {
  const fleet = fleetNamed(world, id);
  if (!fleet) return null;
  const over = fleet.at === "earth" && OVER.has(fleet.order?.do) ? fleet.order.to : "", { leg } = fleet;
  if (!leg || leg.due <= date) return { from: leg ? leg.to : fleet.at, to: leg ? leg.to : fleet.at, part: 0, state: "port", over };
  if (leg.left > date) return { from: fleet.at, to: fleet.at, part: 0, state: "loading", over: "", next: leg.to, left: leg.left, due: leg.due, engine: leg.engine };
  return { from: leg.from, to: leg.to, part: shareOf(leg, date, part), state: "flying", over: "", left: leg.left, due: leg.due, engine: leg.engine };
};
// Those over a country: [{ id, name, do, cruisers, soldiers }].
export const fleetsOver = (world, country, date) => fleetsOf(world).filter((one) => OVER.has(one.order?.do) && fold(one.order.to) === fold(country) && one.ships.cruiser && fleetAt(world, one.id, date).over).map((one) => ({ id: one.id, name: one.name, do: one.order.do, cruisers: one.ships.cruiser, soldiers: one.ships.cruiser * soldiersEach(world, date) }));
// How many of a kind stand at a place on a day, those told to make it green only where `green`: for the ground (colony.js) and the works (green.js).
export const shipsAt = (world, place, what, date, { green = false } = {}) => fleetsOf(world).filter((one) => { const now = fleetAt(world, one.id, date); return now.state !== "flying" && now.from === place && (!green || one.order?.do === "green"); }).reduce((sum, one) => sum + (one.ships[what] || 0), 0);

// --- Prices -----------------------------------------------------------------------------------------------------------------------------------------
export const priceOfShip = (world, what, date = "") => (SHIPS[what] ? three(SHIPS[what].price * techAtWork(world).making.cost * (knows(world, "Moon Mines", date) ? 2 / 3 : 1)) : 0);
const keepShare = (world, date) => (knows(world, "Robot Crews", date) ? 0.5 : 1) * (knows(world, "Sun Swarm", date) ? 0.5 : 1);
// (Fuel made where a fleet goes: a colony with Water at either end of its order saves it a tenth of what it costs to run, and more Water more, up to a third.)
const waterAt = (world, fleet, date) => { const ends = new Set([fleet.order?.from, fleet.order?.to].map((key) => key && placeOf(world, key)).filter(Boolean)); return ends.size ? withKind(world, "water", date).filter((one) => ends.has(one.place)).reduce((sum, one) => sum + one.does, 0) : 0; };
export const fuelShare = (world, fleet, date) => Math.max(2 / 3, 1 - 0.1 * waterAt(world, fleet, date));
export const keepOf = (world, ships, date) => SHIP_KEYS.reduce((sum, key) => sum + (ships?.[key] || 0) * SHIPS[key].keep, 0) * keepShare(world, date);
const paid = (world, player, amount, text, date) => { const holds = fortuneOf(world, player); return Number.isFinite(holds) && holds !== null && holds < amount ? { problem: `That costs £${count(amount)}, and you have £${count(holds)}.` } : { world: withMoneyOut(world, player, { amount, text, date }).world }; };

// --- On the move -------------------------------------------------------------------------------------------------------------------------------------
// Days in port between two roads: four at home and three at the far end, two each once the fleets have one mind, and one where a colony has a Port.
const built = (world, place, what, date) => ageOf(world).colonies.some((one) => one.place === place && list(one.plots).some((plot) => plot?.what === what && plot.on && plot.on <= date));
const portDays = (world, fleet, place, date) => (built(world, place, "port", date) ? 1 : knows(world, "Fleet Mind", date) ? 2 : place === placeOf(world, fleet.order.from) ? 4 : 3);
// Where its order takes it next from where it is, or "" where it stays.
const nextPlace = (world, { at, order }) => {
  if (!order) return "";
  const to = OVER.has(order.do) || order.do === "home" ? "earth" : placeOf(world, order.to), from = placeOf(world, order.from) || "earth";
  const goal = ORDERS[order.do].round ? (at === from ? to : from) : to;
  return goal === at ? "" : goal;
};
const goodsOnly = (fleet) => ({ goods: fleet.order?.do === "trade" && howMany(fleet.ships) === fleet.ships.freighter });
// How long its trade takes, there and back and in port at both ends, for one that came home on a day.
const roundOf = (world, fleet, home, leaves) => {
  const from = placeOf(world, fleet.order.from), to = placeOf(world, fleet.order.to), out = roadOn(world, from, to, leaves, goodsOnly(fleet)), back = out && roadOn(world, to, from, addGameDays(out.arrives, portDays(world, fleet, to, out.arrives)), goodsOnly(fleet));
  return back ? Math.max(1, diffGameDays(home, back.arrives)) : 0;
};
const setOff = (world, fleet, day) => {
  const to = nextPlace(world, fleet);
  if (!to) return null;
  const turn = ORDERS[fleet.order.do].round && fleet.came ? addGameDays(fleet.came, portDays(world, fleet, fleet.at, day)) : day, ready = turn > day ? turn : day, road = roadOn(world, fleet.at, to, ready, goodsOnly(fleet));
  if (!road) return null;
  const atHome = fleet.at === placeOf(world, fleet.order.from), round = fleet.order.do === "trade" ? (atHome ? roundOf(world, fleet, fleet.came || day, ready) : fleet.round) : 0;
  return { ...fleet, leg: { from: fleet.at, to, left: road.leaves, due: road.arrives, engine: road.engine }, round, ...(fleet.order.do === "carry" && atHome ? { aboard: (fleet.ships.ark || 0) * settlersEach(world, day) } : {}) };
};
const joined = (fleet, day) => { const here = list(fleet.joining).filter((one) => one.on <= day); return here.length ? { ...fleet, ships: here.reduce((ships, one) => added(ships, one.ships), fleet.ships), joining: fleet.joining.filter((one) => one.on > day) } : fleet; };
// Come into port. What it says of itself, only where he would want to know: an order carried out, and the first round of one that goes on.
const comeIn = (world, fleet, day, out) => {
  const at = fleet.leg.to, { order } = fleet; if (starOf(at)) out.seen.push({ star: starOf(at), fleet });
  const next = { ...fleet, at, leg: null, came: day }, say = (what, says, more = {}) => out.rows.push({ on: day, what, id: fleet.id, place: at, ...more, says });
  if (!order) return next;
  if (!ORDERS[order.do].round) { if (!nextPlace(world, next)) say("reached", OVER.has(order.do) ? `${fleet.name} is over ${order.to}` : order.do === "home" ? `${fleet.name} is home` : `${fleet.name} reached ${whereSaid(world, at === placeOf(world, order.to) ? order.to : at)}`); return at === "earth" ? { ...next, aboard: 0 } : next; }
  const home = at === placeOf(world, order.from), there = at === placeOf(world, order.to);
  if (order.do === "carry" && there && next.aboard) {
    const colony = colonyAt(world, order.to);
    if (!colony) out.founded.push({ fleet, place: at, people: next.aboard });
    if (colony) { out.landed.push({ id: colony.id, people: next.aboard }); if (!next.brought) say("landed", `${fleet.name} brought ${count(next.aboard)} people to ${colony.name}`, { people: next.aboard }); }
    return { ...next, brought: (next.brought || 0) + next.aboard, aboard: 0 };
  }
  if (home && next.round) { if (!next.trips) say("traded", `${fleet.name} came back with its first load`); return { ...next, trips: (next.trips || 0) + 1 }; }
  if (home && order.do === "carry") return { ...next, trips: next.brought ? (next.trips || 0) + 1 : 0, aboard: 0 };
  return next;
};
// A better engine found since it was last looked over: every ship has it from its next port, and one on the way is fetched on by a faster one.
const refitted = (world, fleet, day, out) => {
  const knew = bestEngine(world, day);
  if (fleet.knew === knew) return fleet;
  const next = { ...fleet, knew }, { leg } = fleet;
  if (!leg || leg.due <= day) return next;
  if (leg.left > day) { const sooner = setOff(world, { ...next, leg: null }, day); return sooner && sooner.leg.due < leg.due ? sooner : next; }
  const road = roadOn(world, leg.from, leg.to, day, goodsOnly(fleet)), round = fleet.round && fleet.order?.do === "trade" ? roundOf(world, next, day, day) + portDays(world, next, placeOf(world, next.order.from), day) : fleet.round;
  if (!road || road.arrives >= leg.due) return { ...next, round };
  if (diffGameDays(road.arrives, leg.due) > 30) out.rows.push({ on: day, what: "fetched", id: fleet.id, place: leg.to, due: road.arrives, says: `${fleet.name} was fetched on by a faster ship, and is there ${diffGameDays(road.arrives, leg.due) > 800 ? `${count(diffGameDays(road.arrives, leg.due) / 365)} years` : `${count(diffGameDays(road.arrives, leg.due))} days`} sooner` });
  return { ...next, round, leg: { ...leg, due: road.arrives, engine: road.engine, had: shareOf(leg, day), on: day } };
};
// All that is due of one fleet by a day.
const moved = (world, fleet, day, out) => {
  let now = refitted(world, fleet, day, out);
  for (let turn = 0; turn < 6; turn += 1) {
    if (now.leg && now.leg.due <= day) now = comeIn(world, now, day, out);
    if (!flying(now, day)) now = joined(now, day);
    if (now.leg) break;
    const next = setOff(world, now, day);
    if (!next) break;
    now = next;
  }
  return now;
};
// The world with some fleets gone over for a day, the people they brought put down (their colony takes them in: `coming`), and what they said kept.
const withMoved = (world, day, ids = null, change = (fleet) => fleet) => {
  const out = { rows: [], landed: [], founded: [], seen: [] }, fleets = fleetsOf(world).map((fleet) => { if (ids && !ids.includes(fleet.id)) return fleet; const next = moved(world, change(fleet), day, out); return next; });
  const landed = (colony) => { const here = out.landed.filter((one) => one.id === colony.id).reduce((sum, one) => sum + one.people, 0); return here ? { ...colony, coming: [...list(colony.coming).filter((one) => one.on !== day), { people: here + list(colony.coming).filter((one) => one.on === day).reduce((sum, one) => sum + one.people, 0), on: day }] } : colony; };
  const done = { world: withAge(world, (age) => ({ fleets: tidied(fleets), ...(out.landed.length ? { colonies: age.colonies.map(landed) } : {}), ...(out.rows.length ? told(age, ...out.rows) : {}) })), happened: out.rows }, round = [];
  let next = done.world;
  const tell = (row) => { if (row) { round.push(row); next = withAge(next, (age) => told(age, row)); } };
  for (const { star, fleet } of out.seen) { const one = withSeen(next, star, fleet, day); next = one.world; tell(one.row); }
  // The first people on a world round another star. (Two Arks on one day, and the second brings hers to the first's.)
  for (const { fleet, place, people } of out.founded) {
    const there = colonyAt(next, place); if (there) { next = withPeople(next, there.id, people, day).world; continue; }
    const { name, lands, good } = placeAt(place), one = withColony(next, { name, place, site: lands, good, people }, day); next = one.world;
    tell({ on: day, what: "colony", id: one.id, place, says: `${fleet.name} brought the first ${count(people)} people to ${name}: it is a colony of yours now` });
  }
  return { world: next, happened: [...done.happened, ...round] };
};

// --- The yards ------------------------------------------------------------------------------------------------------------------------------------------
// Where he can build ships on a day: the dock over the Earth, and each colony with a Shipyard. [{ at, name }].
export const yardsOf = (world, date) => [...(knows(world, "Orbital Dock", date) ? [{ at: "earth", name: "The dock over the Earth" }] : []), ...ageOf(world).colonies.filter((one) => list(one.plots).some((plot) => plot?.what === "shipyard" && plot.on && plot.on <= date)).map((one) => ({ at: one.id, name: one.name }))];
const atOnce = (world, date) => (knows(world, "World Factories", date) ? 10 : 1);
// The day all of an order is finished, with those before it in its line.
export const yardDone = (world, id, date) => {
  const { yards } = ageOf(world), row = yards.find((one) => one.id === id);
  let at = date;
  for (const one of yards.filter((each) => each.at === row?.at)) { const turns = Math.ceil(one.count / atOnce(world, date)); at = one.on ? addGameDays(one.on, (turns - 1) * SHIPS[one.what].days) : addGameDays(at, turns * SHIPS[one.what].days); if (one.id === id) return at; }
  return "";
};
const NUMBERS = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth"];
export const FLEET_COLOURS = Object.freeze(["gold", "red", "blue", "green", "white", "orange", "teal", "brown"]);
const nameFor = (fleets, said = "") => { const had = new Set(fleets.map((one) => fold(one.name))), name = clean(said, 40); if (name && !had.has(fold(name))) return name; if (name) for (let turn = 2; ; turn += 1) if (!had.has(fold(`${name} ${turn}`))) return `${name} ${turn}`; for (let turn = 0; ; turn += 1) { const one = `${NUMBERS[turn] || `${turn + 1}th`} Fleet`; if (!had.has(fold(one))) return one; } };
const newFleet = (world, more, date) => { const fleets = fleetsOf(world), last = Number(newAgeId(world, "fleet").split("-")[1]); return { id: newAgeId(world, "fleet"), name: nameFor(fleets, more.name), colour: FLEET_COLOURS.includes(more.colour) ? more.colour : FLEET_COLOURS[(last - 1) % FLEET_COLOURS.length], at: "earth", knew: bestEngine(world, date), ...more, ...(more.name ? { name: nameFor(fleets, more.name) } : {}) }; };
// Some ships given to a fleet: at once where it is in port beside them, else when they have caught up with it.
const givenTo = (world, id, ships, place, date) => withAge(world, () => ({ fleets: tidied(fleetsOf(world).map((fleet) => {
  if (fleet.id !== id) return fleet;
  if (!flying(fleet, date) && fleet.at === place) return tidy({ ...fleet, ships: added(fleet.ships, ships) });
  const goes = flying(fleet, date) ? fleet.leg.to : fleet.at, on = goes === place ? date : roadOn(world, place, goes, date)?.arrives || date;
  return tidy({ ...fleet, joining: [...list(fleet.joining), { on, ships }] });
})) }));
// Ships of one kind begun. They are for `fleet`; or a new one is made of them the day the first is finished. { world, yard, cost } or { world, problem }.
export const withShips = (world, player, { what = "", many = 1, at = "earth", fleet = "" } = {}, when) => {
  const kind = SHIPS[what], number = Math.max(1, Math.min(1000, Math.floor(Number(many)) || 1)), yard = yardsOf(world, when.date).find((one) => one.at === at);
  if (!kind) return { world, problem: "Choose what to build." };
  if (!knows(world, "Orbital Dock", when.date)) return { world, problem: "You need the Orbital Dock first." };
  if (!knows(world, kind.tech, when.date)) return { world, problem: `You need ${kind.tech} first.` };
  if (!yard) return { world, problem: "There is no shipyard there." };
  if (fleet && !fleetNamed(world, fleet)) return { world, problem: "That fleet is not there any more." };
  if (what === "flagship" && (number > 1 || hasFlagship(world))) return { world, problem: "There is only one flagship." };
  const cost = priceOfShip(world, what, when.date) * number, done = paid(world, player, cost, shipsSaid({ [what]: number }), when.date);
  if (done.problem) return { world, problem: done.problem };
  const waits = ageOf(world).yards.some((one) => one.at === at), row = { id: newAgeId(world, "yard"), at, what, count: number, since: when.date, ...(waits ? {} : { on: addGameDays(when.date, kind.days) }), ...(fleet ? { fleet } : {}) };
  return { world: withAgeOn(done.world, when.date, (age) => ({ yards: [...age.yards, row] })), yard: row, cost };
};
export const hasFlagship = (world) => fleetsOf(world).some((one) => one.ships.flagship || list(one.joining).some((each) => each.ships?.flagship)) || ageOf(world).yards.some((one) => one.what === "flagship");
const withFinished = (world, day) => {
  let next = world;
  const rows = [];
  for (const { id } of ageOf(world).yards.filter((one) => one.on && one.on <= day)) {
    const row = ageOf(next).yards.find((one) => one.id === id), ready = Math.min(row.count, atOnce(next, day)), left = row.count - ready, ships = { [row.what]: ready }, place = placeOf(next, row.at) || "earth";
    let fleet = fleetNamed(next, row.fleet);
    if (fleet) next = givenTo(next, fleet.id, ships, place, day);
    else { fleet = newFleet(next, { at: place, ships }, day); next = withAge(next, (age) => ({ fleets: [...age.fleets, fleet] })); }
    next = withAge(next, (age) => {
      const yards = age.yards.map((one) => (one.id === id ? { ...one, count: left, fleet: fleet.id, on: addGameDays(day, SHIPS[row.what].days) } : one)).filter((one) => one.count > 0), first = left ? null : yards.find((one) => one.at === row.at && !one.on);
      return { yards: first ? yards.map((one) => (one === first ? { ...one, on: addGameDays(day, SHIPS[one.what].days) } : one)) : yards };
    });
    // (Said once all of an order is there, not for each of thirty.)
    if (!left) rows.push({ on: day, what: "built", id: fleet.id, place, says: row.what === "flagship" ? `Your flagship is finished, in ${fleet.name}` : `The last of the ${SHIPS[row.what].many} you ordered is finished, for ${fleet.name}` });
  }
  return { world: rows.length ? withAge(next, (age) => told(age, ...rows)) : next, happened: rows };
};

// --- Pressing a button ----------------------------------------------------------------------------------------------------------------------------------
// A new order. One on its way turns round, or goes on to its port first, whichever brings it there sooner; people aboard stay aboard.
export const withOrder = (world, player, id, { do: what = "", from = "earth", to = "" } = {}, when) => {
  const fleet = fleetNamed(world, id), kind = ORDERS[what], { date } = when;
  if (!fleet) return { world, problem: "That fleet is not there any more." };
  if (!kind) return { world: withAgeOn(world, date, () => ({ fleets: tidied(fleetsOf(world).map((one) => (one === fleet ? tidy({ ...fleet, order: null, round: 0, ...(flying(fleet, date) ? {} : { leg: null }) }) : one))) })) };
  if (kind.needs && !fleet.ships[kind.needs]) return { world, problem: `There is no ${SHIPS[kind.needs].label} in it.` };
  const target = kind.to === "country" ? clean(to) : kind.to ? to : "earth", goal = kind.to === "country" || !kind.to ? "earth" : placeOf(world, to), start = kind.round ? placeOf(world, from) : "";
  if (!target || !goal) return { world, problem: kind.to === "country" ? "Choose which country." : "Choose where." };
  if (kind.round && (!start || start === goal)) return { world, problem: "Choose two different places." };
  if (what === "carry" && !colonyAt(world, to) && !starOf(goal)) return { world, problem: "You have no colony there yet." };
  if (what === "trade" && ![start, goal].every((place) => tradePlaces(world, date).some((key) => placeOf(world, key) === place))) return { world, problem: "Nobody of yours is there to trade with yet." };
  if (what === "green" && (goal === "earth" || goal === "orbit")) return { world, problem: "The Earth is green already." };
  const order = { do: what, ...(kind.round ? { from } : {}), ...(kind.to ? { to: target } : {}) }, now = flying(fleet, date) ? "" : fleet.at;
  // (A round is taken up at whichever end it comes to.)
  const first = !kind.round ? goal : now ? (now === start ? goal : start) : fleet.leg.to === goal ? goal : start;
  if (now ? now !== first && !roadOn(world, now, first, date) : fleet.leg.to !== first && !roadOn(world, fleet.leg.to, first, date)) return { world, problem: "Nothing you have can reach it." };
  if (kind.round && !roadOn(world, start, goal, date)) return { world, problem: "Nothing you have can reach it." };
  const told_to = { ...fleet, order, round: 0, trips: 0, brought: 0, came: "", leg: now ? null : turned(world, fleet, first, date) };
  const done = withMoved(withAgeOn(world, date, () => ({})), date, [id], () => told_to);
  return { world: done.world, order, happened: done.happened };
};
// The road of one that is on its way, for where it is wanted now.
const turned = (world, { leg }, wanted, date) => {
  const part = shareOf(leg, date), had = leg.had || 0, full = diffGameDays(leg.on || leg.left, leg.due) / Math.max(0.001, 1 - had), back = addGameDays(date, Math.ceil(part * full)), round = { from: leg.to, to: leg.from, left: leg.left, due: back, engine: leg.engine, had: 1 - part, on: date };
  if (wanted === leg.to) return leg;
  if (wanted === leg.from) return round;
  const on = roadOn(world, leg.to, wanted, leg.due)?.arrives, off = roadOn(world, leg.from, wanted, back)?.arrives;
  return off && (!on || off < on) ? round : leg;
};
// A fleet of its own made out of ships of another (`from`), wherever that is; or one he has given another name, colour or somebody to lead it.
export const withFleet = (world, player, { id = "", from = "", ships = null, ...more } = {}, when) => {
  const lead = Object.hasOwn(more, "lead") ? runnerOf(world, more.lead, when.date) : undefined;
  if (lead === null) return { world, problem: "They can't lead it." };
  const set = (fleet, others) => tidy({ ...fleet, ...(clean(more.name, 40) ? { name: nameFor(others, more.name) } : {}), ...(FLEET_COLOURS.includes(more.colour) ? { colour: more.colour } : {}), ...(lead !== undefined ? { lead } : {}) }), fleets = fleetsOf(world);
  if (id) return fleetNamed(world, id) ? { world: withAgeOn(world, when.date, () => ({ fleets: tidied(fleets.map((one) => (one.id === id ? set(one, fleets.filter((each) => each.id !== id)) : one))) })), id } : { world, problem: "That fleet is not there any more." };
  const old = fleetNamed(world, from), taken = Object.fromEntries(Object.entries(whole(ships)).map(([key, many]) => [key, Math.min(many, old?.ships[key] || 0)]).filter(([, many]) => many));
  if (!old || !howMany(taken)) return { world, problem: "Choose which ships." };
  if (howMany(taken) === howMany(old.ships)) return { world, problem: "Leave at least one ship in the old fleet." };
  const { id: _id, name: _name, colour: _colour, lead: _lead, joining: _joining, aboard: _aboard, order: _order, round: _round, trips: _trips, brought: _brought, ...where } = old, made = set(newFleet(world, { ...where, leg: flying(old, when.date) ? old.leg : null, ships: taken }, when.date), fleets);
  const left = Object.fromEntries(SHIP_KEYS.map((key) => [key, (old.ships[key] || 0) - (taken[key] || 0)]).filter(([, many]) => many));
  return { world: withAgeOn(world, when.date, () => ({ fleets: tidied([...fleets.map((one) => (one.id === from ? { ...one, ships: left } : one)), made]) })), id: made.id };
};
// One fleet put into another: its ships fly to it from wherever they are, and it is gone.
export const withJoined = (world, player, { id = "", into = "" } = {}, when) => {
  const one = fleetNamed(world, id), other = fleetNamed(world, into), { date } = when;
  if (!one || !other || id === into) return { world, problem: "Choose two fleets." };
  const place = flying(one, date) ? one.leg.to : one.at, free = flying(one, date) ? one.leg.due : date, same = !flying(one, date) && !flying(other, date) && one.at === other.at;
  const goes = flying(other, date) ? other.leg.to : other.at, on = goes === place ? free : roadOn(world, place, goes, free)?.arrives;
  if (!on) return { world, problem: "Nothing you have can reach it." };
  return { world: withAgeOn(world, date, (age) => ({
    fleets: tidied(fleetsOf(world).filter((each) => each !== one).map((each) => (each !== other ? each : tidy(same ? { ...other, ships: added(other.ships, one.ships), joining: [...list(other.joining), ...list(one.joining)] } : { ...other, joining: [...list(other.joining), { on, ships: one.ships }, ...list(one.joining).map((row) => (row.on > on ? row : { ...row, on }))] })))),
    yards: age.yards.map((row) => (row.fleet === id ? { ...row, fleet: into } : row)),
  })), id: into };
};

// --- The part (parts.js) ------------------------------------------------------------------------------------------------------------------------------------
const soonest = (days) => days.filter(Boolean).reduce((first, one) => (!first || one < first ? one : first), "");
export const fleetPart = {
  key: "fleets",
  // (An engine his Science finds within the skip is dated already, and the fleets are looked over that day. What the space tree finds is a day of its
  // own, and the tree is worked out before the fleets.)
  begin: (world, player, from) => ({ from, best: bestEngine(world, from), finds: ENGINE_FINDS.map((name) => foundOn(world, name)).filter((day) => day > from) }),
  nextDay: (age, from, kept) => {
    const fleets = age.fleets.map(fleetOf);
    if (!fleets.length && !age.yards.length) return "";
    if (kept && from === kept.from && fleets.some((one) => one.knew !== kept.best)) return addGameDays(from, 1);
    return soonest([...age.yards.map((one) => one.on), ...fleets.flatMap((one) => [one.leg?.due, ...(flying(one, from) ? [] : list(one.joining).map((each) => each.on))]), ...list(kept?.finds).filter((day) => day > from)]);
  },
  onDay: (world, day) => {
    if (!ageOf(world).fleets.length && !ageOf(world).yards.length) return { world };
    const yards = withFinished(world, day), fleets = withMoved(yards.world, day);
    return { world: fleets.world, happened: [...yards.happened, ...fleets.happened] };
  },
  month: (world, date) => fleetsOf(world).flatMap((one) => [
    { key: one.id, fleet: one.id, name: `${one.name}: crews and fuel`, amount: -keepOf(world, list(one.joining).reduce((ships, each) => added(ships, each.ships), one.ships), date) * fuelShare(world, one, date) },
    ...(one.order?.do === "trade" && one.round && one.ships.freighter ? [{ key: `${one.id}:made`, fleet: one.id, name: one.name, amount: (one.ships.freighter * loadOf(world, one.order.from, one.order.to) * MONTH) / one.round }] : []),
  ]),
  moved: (was, now) => {
    const had = new Map(was.fleets.map((one) => [one.id, one])), has = new Set(now.fleets.map((one) => one.id)), notes = [];
    for (const row of now.yards) if (!was.yards.some((one) => one.id === row.id)) notes.push(`Being built: ${shipsSaid({ [row.what]: row.count })}`);
    for (const row of was.yards) if (!now.yards.some((one) => one.id === row.id) && now.fleets.length <= was.fleets.length && !(now.on > was.on)) notes.push(`Not being built any more: ${shipsSaid({ [row.what]: row.count })}`);
    for (const fleet of now.fleets) {
      const old = had.get(fleet.id);
      if (!old) notes.push(`${fleet.name}: a new fleet`);
      else { if (old.name !== fleet.name) notes.push(`${old.name} is called ${fleet.name} now`); if (JSON.stringify(old.order) !== JSON.stringify(fleet.order)) notes.push(`${fleet.name}: ${lower(orderSaid({ hisSpace: { age: now } }, fleet.order))}`); if (old.lead !== fleet.lead) notes.push(`${fleet.name}: somebody else leads it`); }
    }
    for (const [id, old] of had) if (!has.has(id)) notes.push(`${old.name}: no longer a fleet of its own`);
    return notes;
  },
};
export const leadSaid = (world, fleet) => runnerSaid(world, fleet?.lead);

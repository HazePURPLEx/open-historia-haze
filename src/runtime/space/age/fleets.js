/*! Open Historia — his ships, his fleets, and what he has told them to do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A ship is begun and paid for by a press, and is finished on its day at the dock over the Earth (or at a shipyard of a colony). A fleet has a
// name, somebody to lead it and one order, and goes on with that by itself till he gives it another. Nothing is lost and nothing goes wrong.
//
//   yards     [{ id, at, what, count, since, on, fleet }]       `count` still to come; `on` the day the next is finished, on the first of a place's
//             own line only: the others wait for it; `fleet`: the one they are for
//   fleets    [{ id, name, colour, lead, ships, at, order: { do, from, to }, leg, aboard, … }]
//      order    one over a country has `on` too, the day he gave it; and `war`, where he said in as many words that it begins one. One that carries
//               people to ground nobody is on yet has `land`, which of that world's (lands.js), and `call`, what its colony is to be called
//      at       where it is, or was last                leg      { from, to, left, due, engine }: `left` may be ahead (loading, or the planets have yet
//               to line up). Taken on by a faster ship, or turned round: `on` that day, and `had` how much of the road it had behind it
//      took     the day it last took people aboard at the Earth
//      came     the day it last came into port          knew     the best engine he had when it was last looked over
//      round    how many days its trade's round takes   trips    how many times it has been there and back; `brought`: people it has carried
//      joining  [{ on, ships }], ships that are on their way to it
//
// Where one is on a day is read off those dates. Its money was played over twenty years: docs/integration/space-age/numbers.md. Nothing is told to the AI. Pure.
import { devModeOn } from "../../devMode.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { techAtWork } from "../../techAtWork.js";
import { withThe } from "../../withThe.js";
import { baseOn, clean, fold, normalizeSpace } from "../atWork.js";
import { placeAt, placeName } from "../places.js";
import { added, fleetAt, fleetNamed, fleetOf, fleetsOf, flying, howMany, isAtWar, ORDERS, OVER, shareOf, SHIP_KEYS, SHIPS, whereIs, whole } from "./aloft.js";
import { builtFor, payBuilders } from "../../links/firmsBuild.js";
import { canGreen, isFinished } from "./green.js";
import { backedPeople, backedPrice } from "./backing.js";
import { EARTH_DIALS, ECONOMY_DIALS, PEOPLE_DIALS } from "./dials.js";
import { billOf, metalFor, restAt, starAt, withMetal } from "./economy.js";
import { docksAt, fillsUp } from "./exoticGifts.js";
import { lessBy, moreBy } from "./gains.js";
import { fieldsLeft, isGone } from "./gone.js";
import { leaving } from "../../links/leaving.js";
import { livedOn } from "./homes.js";
import { regionOfStar } from "./stars.js";
import { heldBy, noColony } from "./theirSpace.js";
import { foundOn, knows } from "./knows.js";
import { withFreed, withPost } from "./governed.js";
import { shareSold } from "./market.js";
import { leadsBy, nameBy } from "./named.js";
import { runnerOf, runnerSaid } from "./people.js";
import { portOf } from "./port.js";
import { withCarried } from "./carry.js";
import { withColony, withKind, withPeople } from "./colony.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";
import { withHimAboard } from "./him.js";
import { NOVA } from "./novaWorld.js";
import { homeAt } from "./settled.js";
import { landAt, landSaid } from "./lands.js";
import { colonyAt, ENGINE_FINDS, engineKey, placeOf, roadOn, starOf, whereSaid } from "./roads.js";
import { vaultSince } from "./vault.js";
import { withSeen } from "./starMap.js";
import { settledFor } from "./stands.js";
import { leftWith } from "./theirs.js";

export { fleetAt, fleetNamed, fleetsOf, fleetsOver, howMany, ORDERS, SHIP_KEYS, SHIPS, soldiersEach } from "./aloft.js";

const list = (value) => (Array.isArray(value) ? value : []);
const count = (value) => Math.round(value).toLocaleString("en-GB");
export const three = (value) => (value > 0 ? Number(value.toPrecision(3)) : 0);
const MONTH = 365 / 12;
const lower = (text) => text.slice(0, 1).toLowerCase() + text.slice(1);

// --- The ships ---------------------------------------------------------------------------------------------------------------------------------
export const shipsSaid = (ships) => { const all = SHIP_KEYS.filter((key) => ships?.[key]).map((key) => `${count(ships[key])} ${ships[key] === 1 ? SHIPS[key].label : SHIPS[key].many}`); return all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0] || ""; };
// How many settlers an Ark takes on a day.
export const settlersEach = (world, date) => (knows(world, "Worldships", date) ? 1e6 : knows(world, "Great Arks", date) ? 20000 : 1000);

// --- The orders --------------------------------------------------------------------------------------------------------------------------------
export const orderSaid = (world, order) => {
  if (!ORDERS[order?.do]) return "Waiting for you";
  const from = whereSaid(world, order.from), ground = order.land && landAt(order.to, order.land), to = ground ? `${landSaid(ground)}, on ${whereSaid(world, order.to)}` : whereSaid(world, order.to), land = withThe(order.to);
  return { go: `Going to ${to}`, trade: `Trading between ${from} and ${to}`, carry: `Carrying people from ${from} to ${to}`, green: `Making ${to} green`, fight: `Fighting ${land}`, guard: `Guarding ${land}`, stand: `Standing over ${land}`, help: `Carrying help to ${land}`, home: "Coming home" }[order.do];
};

// What a Freighter brings from a place each time it has been there and back, in thousandths of a credit.
// (At its full price: what the Earth pays falls as he brings more, market.js.)
const LOAD = Object.freeze({ moon: 2e6, venus: 1e7, mars: 1.2e7, mercury: 1.6e7, ceres: 1.8e7, jupiter: 2.2e7, saturn: 2.6e7, uranus: 3.2e7, neptune: 3.2e7, pluto: 3.8e7 }), LOAD_FAR = 6e7;
const loadOf = (world, a, b) => Math.max(...[a, b].map((key) => { const place = placeOf(world, key); return starOf(place) ? LOAD_FAR : LOAD[place] || 0; }));
// What a fleet's trade is worth a month at its full price.
const tradeOf = (world, one, date) => (one.order?.do === "trade" && one.round && one.ships.freighter ? (one.ships.freighter * loadOf(world, one.order.from, one.order.to) * MONTH * (ECONOMY_DIALS.noFuel + (1 - ECONOMY_DIALS.noFuel) * fuelledOf(world, one, date))) * leadsBy(world, one, "trade") / one.round : 0);
// Where a fleet takes its fuel, and how much the ones with something to do burn a month: for economy.js. (Nothing in Dev mode.)
const fuelsAt = (world, one) => placeOf(world, one.order?.from) || "earth";
// (All the places it calls at: at a boiling giant of his it fills up, exoticGifts.js.)
const callsAt = (world, one) => [...new Set([fuelsAt(world, one), placeOf(world, one.order?.to), one.at].filter(Boolean))];
export const fuelledOf = (world, one, date) => { const free = fillsUp(world, callsAt(world, one), date); return free + (1 - free) * restAt(world, starAt(fuelsAt(world, one)), "ships", date); };
export const burnersOf = (world) => (devModeOn(world) ? [] : fleetsOf(world)).filter((one) => one.order).map((one) => ({ id: one.id, place: fuelsAt(world, one), calls: callsAt(world, one), takes: { ships: SHIP_KEYS.reduce((sum, key) => sum + (one.ships[key] || 0) * SHIPS[key].price, 0) * ECONOMY_DIALS.shipFuel } }));
// The same in a word, for a sum that goes by it and by nothing else of his ships (kept.js): which star each burns it at, and where his Builders make a world green.
export const takesFuel = (world, date) => burnersOf(world).map((one) => `${one.id}:${one.calls.map(starAt)}:${one.takes.ships}`).concat(fleetsOf(world).filter((one) => one.ships.builder && one.order?.do === "green").map((one) => { const now = whereIs(one, date); return `${one.id}:${one.ships.builder}:${one.order.to}:${now.state === "flying" ? "" : now.from}`; })).join("|");
// Where there is something to trade: the Earth, wherever people of his live, the asteroids once he mines them, and the field each world he destroyed left.
export const tradePlaces = (world, date) => {
  const { bases } = normalizeSpace(world?.hisSpace), had = new Set(), all = ["earth", ...ageOf(world).colonies.map(({ id }) => id), ...bases.filter((base) => base.place !== "orbit" && baseOn(base, date)).map(({ place }) => place), ...(knows(world, "Asteroid Mines", date) ? ["ceres"] : []), ...fieldsLeft(world)];
  return all.filter((key) => { const place = placeOf(world, key); return place && !had.has(place) && had.add(place); });
};

// --- His fleets as they are kept ----------------------------------------------------------------------------------------------------------------
// (How they are read is aloft.js's. Saved without what is empty.)
export const tidy = (fleet) => Object.fromEntries(Object.entries(fleet).filter(([key, value]) => key === "ships" || (value !== null && value !== undefined && value !== "" && value !== 0 && !(Array.isArray(value) && !value.length))));
const saved = new WeakMap(); export const tidied = (fleets) => fleets.map((fleet) => { if (!saved.has(fleet)) saved.set(fleet, tidy(fleet)); return saved.get(fleet); });
// Those that stand over a country, told to fight it: what he said would follow (standoff.js).
export const withFleetsIn = (world, country, date, by = "") => withAge(world, () => ({ fleets: tidied(fleetsOf(world).map((one) => (one.order?.do === "stand" && fold(one.order.to) === fold(country) ? { ...one, order: { ...one.order, do: "fight", on: date, war: true, ...(by ? { by } : {}) } } : one))) }));
// How many of a kind stand at a place on a day, those told to make it green only where `green`: for the ground (colony.js) and the works (green.js).
export const shipsAt = (world, place, what, date, { green = false } = {}) => fleetsOf(world).reduce((sum, one) => { if (!one.ships[what] || (green && one.order?.do !== "green")) return sum; const now = whereIs(one, date); return now.state !== "flying" && now.from === place ? sum + one.ships[what] : sum; }, 0);

// --- Prices -----------------------------------------------------------------------------------------------------------------------------------------
// What part of its price anything built up there costs him.
export const shipPart = (world, date) => techAtWork(world).making.cost * (knows(world, "Moon Mines", date) ? 2 / 3 : 1) * backedPrice(world, date) * lessBy(world, "aloft", date) * builtFor(world);
// (In Dev mode his ships cost nothing to build and to keep, take no metal and burn no fuel, and every kind can be built: devMode.js.)
export const priceOfShip = (world, what, date = "") => (SHIPS[what] && !devModeOn(world) ? three(SHIPS[what].price * shipPart(world, date)) : 0);
// (With the metal it takes that isn't in store where it is built: economy.js.)
export const metalOfShips = (world, what, many, at, date) => { const star = starAt(placeOf(world, at) || "earth"), loads = devModeOn(world) ? 0 : SHIPS[what].price * many * ECONOMY_DIALS.shipMetal; return { star, ...metalFor(world, star, loads, date) }; };
export const priceOfShips = (world, what, many, at, date) => (SHIPS[what] ? priceOfShip(world, what, date) * many + metalOfShips(world, what, many, at, date).price : 0);
const keepShare = (world, date) => (devModeOn(world) ? 0 : 1) * (knows(world, "Robot Crews", date) ? 0.5 : 1) * (knows(world, "Sun Swarm", date) ? 0.5 : 1) * lessBy(world, "shipKeep", date);
// (Fuel made where a fleet goes: a colony with Water at either end of its order saves it a tenth of what it costs to run, and more Water more, up to a third.)
// (One that waits at a world his Builders have finished goes on filling up there, as while they worked at it.)
const waterAt = (world, fleet, date) => { const ends = new Set((fleet.order ? [fleet.order.from, fleet.order.to] : fleet.at && isFinished(world, fleet.at) ? [fleet.at] : []).map((key) => key && placeOf(world, key)).filter(Boolean)); return ends.size ? withKind(world, "water", date).filter((one) => ends.has(one.place)).reduce((sum, one) => sum + one.does, 0) : 0; };
export const fuelShare = (world, fleet, date) => Math.max(2 / 3, 1 - 0.1 * waterAt(world, fleet, date));
export const keepOf = (world, ships, date, share = keepShare(world, date)) => SHIP_KEYS.reduce((sum, key) => sum + (ships?.[key] || 0) * SHIPS[key].keep, 0) * share;

// --- On the move -------------------------------------------------------------------------------------------------------------------------------------
// Days in port between two roads: four at home and three at the far end, two each once the fleets have one mind, and one where a colony has a Port, or at the Earth where he has.
const built = (world, place, what, date) => ageOf(world).colonies.some((one) => one.place === place && list(one.plots).some((plot) => plot?.what === what && plot.on && plot.on <= date));
const portDays = (world, fleet, place, date) => (place === "earth" && portOf(world) ? EARTH_DIALS.portDays : built(world, place, "port", date) ? 1 : knows(world, "Fleet Mind", date) ? 2 : place === placeOf(world, fleet.order.from) ? 4 : 3);
// Where its order takes it next from where it is, or "" where it stays.
const nextPlace = (world, { at, order }) => {
  if (!order) return "";
  const to = OVER.has(order.do) || order.do === "home" ? "earth" : placeOf(world, order.to), from = placeOf(world, order.from) || "earth";
  const goal = ORDERS[order.do].round ? (at === from ? to : from) : to;
  return goal === at ? "" : goal;
};
const goodsOnly = (fleet) => ({ goods: fleet.order?.do === "trade" && howMany(fleet.ships) === fleet.ships.freighter });
// The road of a fleet: sooner there where whoever leads it is good at that (named.js).
export const roadFor = (world, fleet, from, to, date, how) => { const road = roadOn(world, from, to, date, how), by = road ? leadsBy(world, fleet, "speed") : 1, days = by > 1 ? diffGameDays(road.leaves, road.arrives) : 0; return days > 1 ? { ...road, arrives: addGameDays(road.leaves, Math.ceil(days / by)) } : road; };
// How long its trade takes, there and back and in port at both ends, for one that came home on a day. (The first round has as long in port as the rest.)
const roundOf = (world, fleet, home, leaves) => {
  const from = placeOf(world, fleet.order.from), to = placeOf(world, fleet.order.to), out = roadFor(world, fleet, from, to, leaves, goodsOnly(fleet)), back = out && roadFor(world, fleet, to, from, addGameDays(out.arrives, portDays(world, fleet, to, out.arrives)), goodsOnly(fleet));
  return back ? Math.max(1, diffGameDays(home, back.arrives)) : 0;
};
// Who goes aboard its Arks: from a colony of his no more than some of those who live there, and they are gone from it; from the Earth as many as have asked
// to go since it was last there. { people, id, took }: `id` the colony they leave.
const boards = (world, fleet, day) => {
  const room = Math.floor((fleet.ships.ark || 0) * settlersEach(world, day) * leadsBy(world, fleet, "people")), place = placeOf(world, fleet.order.from), from = place === "earth" ? null : colonyAt(world, fleet.order.from);
  if (!from) return { people: Math.min(room, Math.floor((PEOPLE_DIALS.earth + backedPeople(world, day)) * leaving(world).more * Math.min(PEOPLE_DIALS.waiting, fleet.took ? diffGameDays(fleet.took, day) / MONTH : PEOPLE_DIALS.waiting))), took: day };
  return { people: Math.min(room, Math.floor((from.people * PEOPLE_DIALS.aboard) / 100)), id: from.id };
};
// How short a road is, in days, for an Ark to wait for a month's people before it goes again.
const ARK_WAITS = 10;
const setOff = (world, fleet, day, out = null) => {
  const to = nextPlace(world, fleet);
  if (!to) return null;
  const atHome = fleet.at === placeOf(world, fleet.order.from), turn = ORDERS[fleet.order.do].round && fleet.came ? addGameDays(fleet.came, portDays(world, fleet, fleet.at, day)) : day, soon = turn > day ? turn : day;
  let ready = soon, road = roadFor(world, fleet, fleet.at, to, ready, goodsOnly(fleet));
  // (Where the road takes days, an Ark that has made it already waits for the people of a whole month, and leaves on the first of the next: as many go, and
  // a skip stops for each once a month and not every other day.)
  if (road && fleet.order.do === "carry" && atHome && fleet.trips && !soon.endsWith("-01") && diffGameDays(ready, road.arrives) <= ARK_WAITS) { ready = addGameDays(`${soon.slice(0, -2)}01`, 32); ready = `${ready.slice(0, -2)}01`; road = roadFor(world, fleet, fleet.at, to, ready, goodsOnly(fleet)); }
  if (!road) return null;
  const round = fleet.order.do === "trade" ? (atHome ? roundOf(world, fleet, fleet.came || addGameDays(ready, -portDays(world, fleet, fleet.at, day)), ready) : fleet.round) : 0;
  let taken = {};
  if (fleet.order.do === "carry" && atHome && !fleet.aboard) { const { people, id, took } = boards(world, fleet, day); taken = { aboard: people, ...(took ? { took } : {}) }; if (id && people) out?.left.push({ id, people }); }
  return { ...fleet, leg: { from: fleet.at, to, left: road.leaves, due: road.arrives, engine: road.engine }, round, ...taken };
};
const joined = (fleet, day) => { const here = list(fleet.joining).filter((one) => one.on <= day); return here.length ? { ...fleet, ships: here.reduce((ships, one) => added(ships, one.ships), fleet.ships), aboard: here.reduce((sum, one) => sum + (one.aboard || 0), fleet.aboard || 0), joining: fleet.joining.filter((one) => one.on > day) } : fleet; };
// The colony its people go to: the one in the land he chose, else the one he named, or the first on that world. None yet: they found it.
const theirs = (world, { to, land = "" }) => (land ? ageOf(world).colonies.find((one) => one.id === homeAt(world, to, land)?.id) : colonyAt(world, to)) || null;
// Come into port. What it says of itself, only where he would want to know: an order carried out, and the first round of one that goes on.
const comeIn = (world, fleet, day, out) => {
  const at = fleet.leg.to, { order } = fleet; if (starOf(at)) out.seen.push({ star: starOf(at), fleet });
  const next = { ...fleet, at, leg: null, came: day }, say = (what, says, more = {}) => out.rows.push({ on: day, what, id: fleet.id, place: at, ...more, says });
  if (!order) return next;
  if (!ORDERS[order.do].round) { if (!nextPlace(world, next)) say("reached", order.do === "help" ? `${fleet.name} brings help to ${withThe(order.to)}` : OVER.has(order.do) ? `${fleet.name} is over ${withThe(order.to)}` : order.do === "home" ? `${fleet.name} is home` : `${fleet.name} reached ${whereSaid(world, at === placeOf(world, order.to) ? order.to : at)}`); return at === "earth" ? { ...next, aboard: 0 } : next; }
  const home = at === placeOf(world, order.from), there = at === placeOf(world, order.to);
  if (order.do === "carry" && there && next.aboard) {
    const colony = theirs(world, order);
    // (Sent before that could not be done any more: whoever is aboard stays aboard.)
    const shut = !colony && noColony(world, at, day), lived = shut && livedOn(world, at, day), held = shut && !lived && heldBy(world, regionOfStar(starOf(at)), day); if (shut) { say("reached", `${fleet.name} reached ${whereSaid(world, at)}. ${held ? (held.name ? `It is in ${held.name} space` : "It is in the space of a people you haven't met") : lived.name ? `The ${lived.name} live there` : "Somebody lives there"}, so nobody got off`); return { ...next, order: null, round: 0 }; }
    if (!colony) out.founded.push({ fleet, place: at, land: order.land || "", people: next.aboard });
    if (colony) { out.landed.push({ id: colony.id, people: next.aboard }); if (!next.brought) say("landed", `${fleet.name} brought ${count(next.aboard)} people to ${colony.name}`, { people: next.aboard }); }
    return { ...next, brought: (next.brought || 0) + next.aboard, aboard: 0 };
  }
  if (home && next.round) { if (!next.trips) say("traded", `${fleet.name} came back with its first load`); return { ...next, trips: (next.trips || 0) + 1 }; }
  // (Whoever is still aboard where it loads gets off there: at the Earth they are among those who wait to go, at a colony of his they live there from then on.)
  if (home && order.do === "carry") {
    const colony = at === "earth" || !next.aboard ? null : colonyAt(world, order.from); if (colony) out.landed.push({ id: colony.id, people: next.aboard });
    return { ...next, trips: next.brought ? (next.trips || 0) + 1 : 0, aboard: 0 };
  }
  return next;
};
// A better engine found since it was last looked over: every ship has it from its next port, and one on the way is fetched on by a faster one.
const refitted = (world, fleet, day, out) => {
  const knew = engineKey(world, day);
  if (fleet.knew === knew) return fleet;
  const next = { ...fleet, knew }, { leg } = fleet;
  if (!leg || leg.due <= day) return next;
  if (leg.left > day) { const sooner = setOff(world, { ...next, leg: null }, day); return sooner && sooner.leg.due < leg.due ? sooner : next; }
  const road = roadFor(world, fleet, leg.from, leg.to, day, goodsOnly(fleet)), round = fleet.round && fleet.order?.do === "trade" ? roundOf(world, next, day, day) + portDays(world, next, placeOf(world, next.order.from), day) : fleet.round;
  if (!road || road.arrives >= leg.due) return { ...next, round };
  if (diffGameDays(road.arrives, leg.due) > 30) out.rows.push({ on: day, what: "fetched", id: fleet.id, place: leg.to, due: road.arrives, says: `${fleet.name} was fetched on by a faster ship, and is there ${diffGameDays(road.arrives, leg.due) > 800 ? `${count(diffGameDays(road.arrives, leg.due) / 365)} years` : `${count(diffGameDays(road.arrives, leg.due))} days`} sooner` });
  return { ...next, round, leg: { ...leg, due: road.arrives, engine: road.engine, had: shareOf(leg, day), on: day } };
};
// Freighters that have settled into their trade, on a road that takes as long on any day (from star to star, through a door or a gate, and round one star once he has warp): every round is as the one
// before it, and what they bring a month stays as it is. With such engines one is home every day or two, and in a hundred years that would be all a skip
// stops for: so it isn't stopped for, and their rounds are gone through together, each on its own day, when something else is.
const STEADY = /^warp\d\+(?:torch|antimatter)$/;
// (Not while a port or a gate at either end has still to open: a round that leaves before that day can count on it already, and is a shorter one than those before.)
const opensYet = (world, place, day) => list(ageOf(world).colonies).some((one) => one.place === place && list(one.plots).some((plot) => plot?.what === "port" && plot.on > day)) || ageOf(world).stars[starOf(place) || "sun"]?.gate > day;
const settledIn = (world, fleet, day) => {
  const { order, leg } = fleet; if (order?.do !== "trade" || !leg || !fleet.round || !(fleet.trips >= 2) || list(fleet.joining).length || !goodsOnly(fleet).goods || fleet.knew !== engineKey(world, day)) return false;
  if ([order.from, order.to].some((key) => opensYet(world, placeOf(world, key), day))) return false;
  return knows(world, "The Far Door", day) || knows(world, "First Wormhole", day) || starOf(placeOf(world, order.from)) !== starOf(placeOf(world, order.to)) || STEADY.test(fleet.knew);
};
const settled = (world, fleet, day) => {
  if (!settledIn(world, fleet, day)) return false;
  // (Gone through once more, and the round that begins then is the same.)
  const home = placeOf(world, fleet.order.from), none = { rows: [], landed: [], left: [], founded: [], seen: [] }; let next = fleet;
  for (let turn = 0; turn < 4; turn += 1) { if (!next.leg) return false; next = movedOn(world, next, next.leg.due, none); if (next.at === home && next.trips > fleet.trips) return next.round === fleet.round && Boolean(next.leg); }
  return false;
};
const caughtUp = (world, fleet, day, out) => { let now = fleet; while (now.leg?.due < day && settledIn(world, now, now.leg.due)) now = movedOn(world, now, now.leg.due, out); return now; };
const moved = (world, fleet, day, out) => movedOn(world, caughtUp(world, fleet, day, out), day, out);
// All that is due of one fleet by a day.
const movedOn = (world, fleet, day, out) => {
  let now = refitted(world, fleet, day, out);
  for (let turn = 0; turn < 6; turn += 1) {
    if (now.leg && now.leg.due <= day) now = comeIn(world, now, day, out);
    if (!flying(now, day)) now = joined(now, day);
    if (now.leg) break;
    const next = setOff(world, now, day, out);
    if (!next) break;
    now = next;
  }
  return now;
};
// One in port over a country with help, and since when.
const helpsNow = (fleet) => fleet.order?.do === "help" && fleet.at === "earth" && !fleet.leg && Boolean(fleet.ships.freighter);
const sinceOf = (fleet) => ((fleet.came || "") > (fleet.order.on || "") ? fleet.came : fleet.order.on || "");
// The world with some fleets gone over for a day, the people they brought put down (their colony takes them in: `coming`), and what they said kept.
export const withMoved = (world, day, ids = null, change = (fleet) => fleet) => {
  const out = { rows: [], landed: [], left: [], founded: [], seen: [] }, fleets = fleetsOf(world).map((fleet) => { if (ids && !ids.includes(fleet.id)) return fleet; const next = moved(world, change(fleet), day, out); return next; });
  const landed = (colony) => { const here = out.landed.filter((one) => one.id === colony.id).reduce((sum, one) => sum + one.people, 0); return here ? { ...colony, coming: [...list(colony.coming).filter((one) => one.on !== day), { people: here + list(colony.coming).filter((one) => one.on === day).reduce((sum, one) => sum + one.people, 0), on: day }] } : colony; };
  const gone = (colony) => { const went = out.left.filter((one) => one.id === colony.id).reduce((sum, one) => sum + one.people, 0); return went ? { ...colony, people: Math.max(0, colony.people - went) } : colony; };
  // (Who has had help from him, from the day after his ships began: not for a word taken back the same day.)
  const { helped } = ageOf(world), more = ids ? [] : fleets.filter((one) => helpsNow(one) && (one.came || "") <= day && sinceOf(one) <= day && (helped[one.order.to]?.ships || 0) < one.ships.freighter);
  const done = { world: withAge(world, (age) => ({ fleets: tidied(fleets), ...(more.length ? { helped: more.reduce((all, one) => ({ ...all, [one.order.to]: { on: all[one.order.to]?.on || sinceOf(one), ships: Math.max(all[one.order.to]?.ships || 0, one.ships.freighter) } }), helped) } : {}), ...(out.landed.length || out.left.length ? { colonies: age.colonies.map(gone).map(landed) } : {}), ...(out.rows.length ? told(age, ...out.rows) : {}) })), happened: out.rows }, round = [];
  let next = done.world;
  const tell = (row) => { if (row) { round.push(row); next = withAge(next, (age) => told(age, row)); } };
  for (const { star, fleet } of out.seen) { const one = withSeen(next, star, fleet, day); next = one.world; tell(one.row); }
  // The first people in a land. (Two Arks on one day, and the second brings hers to the first's; a base of his that stands there is a colony by it.)
  for (const { fleet, place, land, people } of out.founded) {
    const base = land ? homeAt(next, place, land) : null; if (base && !base.colony) next = withCarried(next, base.id, day).world;
    const there = theirs(next, { to: place, land }); if (there) { next = withPeople(next, there.id, people, day).world; continue; }
    const { name: known } = placeAt(place), at = landAt(place, land), own = at.named || ageOf(next).colonies.some((one) => fold(one.name) === fold(known)), name = fleet.order?.call || (own ? at.name : known), one = withColony(next, { name, place, site: at.name, spot: { lng: at.lng, lat: at.lat }, land: at.id, good: at.good, people }, day); next = one.world;
    tell({ on: day, what: "colony", id: one.id, place, fleet: fleet.id, says: `${fleet.name} brought the first ${count(people)} people to ${known}${own ? `, in ${landSaid(at)}` : ""}: ${name === (own ? at.name : known) ? "it" : name} is a colony of yours now` });
  }
  return { world: next, happened: [...done.happened, ...round] };
};

// --- The yards ------------------------------------------------------------------------------------------------------------------------------------------
// Where he can build ships on a day: the dock over the Earth, each colony with a Shipyard, the capital (nova.js), and each station of his with a yard (stations.js). [{ at, name }].
// Whether he can build ships at all, and one of a kind.
export const hasDock = (world, date) => devModeOn(world) || knows(world, "Orbital Dock", date);
export const canBuild = (world, what, date) => devModeOn(world) || knows(world, SHIPS[what].tech, date);
export const yardsOf = (world, date) => [...(hasDock(world, date) ? [{ at: "earth", name: "The dock over the Earth" }] : []), ...ageOf(world).colonies.filter((one) => !leftWith(world, one.id) && (one.place === ageOf(world).capital?.place || docksAt(world, one.place) > 0 || list(one.plots).some((plot) => plot?.what === "shipyard" && plot.on && plot.on <= date))).map((one) => ({ at: one.id, name: one.name })), ...ageOf(world).stations.filter((one) => one.owner === "you" && one.since <= date && list(one.parts).some(({ kind }) => kind === "yard")).map((one) => ({ at: one.id, name: one.name }))];
// How many days one takes there: fewer in the docks of a giant with vast rings (exoticGifts.js).
const daysAt = (world, at, what) => Math.max(1, Math.ceil(SHIPS[what].days / Math.max(1, docksAt(world, placeOf(world, at)))));
const atOnce = (world, date) => (devModeOn(world) ? 1000 : knows(world, "World Factories", date) ? 10 : 1);
// The day all of an order is finished, with those before it in its line.
export const yardDone = (world, id, date) => {
  const { yards } = ageOf(world), row = yards.find((one) => one.id === id);
  let at = date;
  for (const one of yards.filter((each) => each.at === row?.at)) { const turns = Math.ceil(one.count / atOnce(world, date)); at = one.on ? addGameDays(one.on, (turns - 1) * daysAt(world, one.at, one.what)) : addGameDays(at, turns * daysAt(world, one.at, one.what)); if (one.id === id) return at; }
  return "";
};
const NUMBERS = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth"];
export const FLEET_COLOURS = Object.freeze(["gold", "red", "blue", "green", "white", "orange", "teal", "brown"]);
const nth = (n) => `${n}${(n % 100 > 10 && n % 100 < 14) || !"123".includes(n % 10 || "x") ? "th" : ["st", "nd", "rd"][(n % 10) - 1]}`;
const nameFor = (fleets, said = "") => { const had = new Set(fleets.map((one) => fold(one.name))), name = clean(said, 40); if (name && !had.has(fold(name))) return name; if (name) for (let turn = 2; ; turn += 1) if (!had.has(fold(`${name} ${turn}`))) return `${name} ${turn}`; for (let turn = 0; ; turn += 1) { const one = `${NUMBERS[turn] || nth(turn + 1)} Fleet`; if (!had.has(fold(one))) return one; } };
const newFleet = (world, more, date) => { const fleets = fleetsOf(world), last = Number(newAgeId(world, "fleet").split("-")[1]); return { id: newAgeId(world, "fleet"), name: nameFor(fleets, more.name), colour: FLEET_COLOURS.includes(more.colour) ? more.colour : FLEET_COLOURS[(last - 1) % FLEET_COLOURS.length], at: "earth", knew: engineKey(world, date), ...more, ...(more.name ? { name: nameFor(fleets, more.name) } : {}) }; };
// Some ships given to a fleet: at once where it is in port beside them, else when they have caught up with it.
const givenTo = (world, id, ships, place, date) => withAge(world, () => ({ fleets: tidied(fleetsOf(world).map((fleet) => {
  if (fleet.id !== id) return fleet;
  if (!flying(fleet, date) && fleet.at === place) return tidy({ ...fleet, ships: added(fleet.ships, ships) });
  const goes = flying(fleet, date) ? fleet.leg.to : fleet.at, on = goes === place ? date : roadOn(world, place, goes, date)?.arrives || date;
  return tidy({ ...fleet, joining: [...list(fleet.joining), { on, ships }] });
})) }));
// (`post`: a governor's, whose own the new fleet is to be: governed.js.)
// Ships of one kind begun. They are for `fleet`; or a new one is made of them the day the first is finished. { world, yard, cost } or { world, problem }.
export const withShips = (world, player, { what = "", many = 1, at = "earth", fleet = "", post = "" } = {}, when) => {
  const kind = SHIPS[what], number = Math.max(1, Math.min(1000, Math.floor(Number(many)) || 1)), yard = yardsOf(world, when.date).find((one) => one.at === at);
  if (!kind) return { world, problem: "Choose what to build." };
  if (!hasDock(world, when.date)) return { world, problem: "You need the Orbital Dock first." };
  if (!canBuild(world, what, when.date)) return { world, problem: `You need ${kind.tech} first.` };
  if (!yard) return { world, problem: "There is no shipyard there." };
  if (fleet && !fleetNamed(world, fleet)) return { world, problem: "That fleet is not there any more." };
  if (what === "flagship" && (number > 1 || hasFlagship(world))) return { world, problem: "There is only one flagship." };
  const cost = priceOfShips(world, what, number, at, when.date), metal = metalOfShips(world, what, number, at, when.date), done = payBuilders(world, player, cost, shipsSaid({ [what]: number }), when.date);
  if (done.problem) return { world, problem: done.problem };
  const waits = ageOf(world).yards.some((one) => one.at === at), row = { id: newAgeId(world, "yard"), at, what, count: number, since: when.date, ...(waits ? {} : { on: addGameDays(when.date, daysAt(world, at, what)) }), ...(fleet ? { fleet } : {}), ...(post ? { post } : {}) };
  return { world: withAgeOn(withMetal(done.world, metal.star, metal.loads, when.date), when.date, (age) => ({ yards: [...age.yards, row] })), yard: row, cost };
};
export const hasFlagship = (world) => fleetsOf(world).some((one) => one.ships.flagship || list(one.joining).some((each) => each.ships?.flagship)) || ageOf(world).yards.some((one) => one.what === "flagship");
/** So many Cruisers more, a new fleet of his at a place (weapons.js: what the Maw makes of what it eats). { world, fleet } */
export const withCruisers = (world, place, many, day) => { if (!many) return { world, fleet: null }; const fleet = newFleet(world, { at: place, ships: { cruiser: many } }, day); return { world: withAge(world, (age) => ({ fleets: [...age.fleets, fleet] })), fleet }; };
// (Dev mode has every order of his finished on a day: allBuilt.js.)
export const withFinished = (world, day) => {
  let next = world;
  const rows = [];
  for (const { id } of ageOf(world).yards.filter((one) => one.on && one.on <= day)) {
    const row = ageOf(next).yards.find((one) => one.id === id), ready = Math.min(row.count, atOnce(next, day)), left = row.count - ready, ships = { [row.what]: ready }, place = placeOf(next, row.at) || "earth";
    let fleet = fleetNamed(next, row.fleet);
    if (fleet) next = givenTo(next, fleet.id, ships, place, day);
    else { fleet = newFleet(next, { at: place, ships }, day); next = withAge(next, (age) => ({ fleets: [...age.fleets, fleet] })); if (row.post) { const { id: guard } = fleet; next = withPost(next, row.post, () => ({ guard }), day); } }
    next = withAge(next, (age) => {
      const yards = age.yards.map((one) => (one.id === id ? { ...one, count: left, fleet: fleet.id, on: addGameDays(day, daysAt(next, row.at, row.what)) } : one)).filter((one) => one.count > 0), first = left ? null : yards.find((one) => one.at === row.at && !one.on);
      return { yards: first ? yards.map((one) => (one === first ? { ...one, on: addGameDays(day, daysAt(next, one.at, one.what)) } : one)) : yards };
    });
    // (Said once all of an order is there, not for each of thirty.)
    if (!left) rows.push({ on: day, what: "built", id: fleet.id, place, says: row.what === "flagship" ? `Your flagship is finished, in ${fleet.name}` : `The last of the ${SHIPS[row.what].many} you ordered is finished, for ${fleet.name}` });
  }
  return { world: rows.length ? withAge(next, (age) => told(age, ...rows)) : next, happened: rows };
};

// --- Pressing a button ----------------------------------------------------------------------------------------------------------------------------------
// A new order. One on its way turns round, or goes on to its port first, whichever brings it there sooner; people aboard stay aboard.
// (`war`: his word that it begins a war with a country that is in none. Never without it, and then only once. `call`: what a colony its people found is to
// be called, else it has the name of its land, or of its world where that has none of its own yet. `land`: which of a world's they go to; where he has a colony there already, it is hers they go to.)
export const withOrder = (world, player, id, { do: what = "", from = "earth", to = "", war = false, call = "", land = "" } = {}, when) => {
  const fleet = fleetNamed(world, id), kind = ORDERS[what], { date } = when;
  if (!fleet) return { world, problem: "That fleet is not there any more." };
  if (!kind) return { world: withHimAboard(withAgeOn(world, date, () => ({ fleets: tidied(fleetsOf(world).map((one) => (one === fleet ? tidy({ ...fleet, order: null, round: 0, ...(flying(fleet, date) ? {} : { leg: null }) }) : one))) })), date) };
  if (kind.needs && !fleet.ships[kind.needs]) return { world, problem: `There is no ${SHIPS[kind.needs].label} in it.` };
  if (kind.tech && !devModeOn(world) && !knows(world, kind.tech, date)) return { world, problem: `You need the ${kind.tech} first: a ship has to come down through the air.` };
  const target = kind.to === "country" ? clean(to) : kind.to ? to : "earth", goal = kind.to === "country" || !kind.to ? "earth" : placeOf(world, to), start = kind.round ? placeOf(world, from) : "";
  if (!target || !goal || [goal, start].some((one) => one === NOVA && !vaultSince(world, date))) return { world, problem: kind.to === "country" ? "Choose which country." : "Choose where." };
  if (kind.round && (!start || start === goal)) return { world, problem: "Choose two different places." };
  if (["carry", "green"].includes(what) && isGone(world, goal)) return { world, problem: "That world is gone. Only asteroids are left." };
  const ground = what === "carry" && land ? landAt(goal, land) : null, own = ground && homeAt(world, goal, ground.id); if (what === "carry" && land && !ground) return { world, problem: "Choose where." };
  if (what === "carry" && !(ground ? own : colonyAt(world, to)) && noColony(world, goal, date)) return { world, problem: noColony(world, goal, date) };
  if (what === "carry" && !ground && !colonyAt(world, to) && !starOf(goal)) return { world, problem: "You have no colony there yet." };
  if (what === "trade" && ![start, goal].every((place) => tradePlaces(world, date).some((key) => placeOf(world, key) === place))) return { world, problem: "Nobody of yours is there to trade with yet." };
  if (what === "green" && (goal === "earth" || goal === "orbit")) return { world, problem: "The Earth is green already." };
  if (what === "green" && isFinished(world, goal)) return { world, problem: `${placeName(goal)} is finished: there is nothing left to do for it.` };
  if (what === "green" && !canGreen(goal, world)) return { world, problem: "That world can't be made green: it takes one with soil, or a thick sky." };
  const peace = what === "fight" && !isAtWar(world, target, { fought: true });
  if (peace && !war) return { world, begins: true, problem: `You are at peace with ${target}. To fight it is to begin a war.` };
  const order = { do: what, ...(kind.round ? { from } : {}), ...(kind.to ? { to: own?.colony ? own.id : ground ? goal : target } : {}), ...(ground && !own?.colony ? { land: ground.id } : {}), ...(kind.to === "country" ? { on: date } : {}), ...(what === "carry" && clean(call, 40) && !(ground ? own : colonyAt(world, to)) ? { call: clean(call, 40) } : {}), ...(peace ? { war: true, ...(clean(player) ? { by: clean(player) } : {}) } : {}) }, now = flying(fleet, date) ? "" : fleet.at;
  // (A round is taken up at whichever end it comes to.)
  const first = !kind.round ? goal : now ? (now === start ? goal : start) : fleet.leg.to === goal ? goal : start;
  if (now ? now !== first && !roadOn(world, now, first, date) : fleet.leg.to !== first && !roadOn(world, fleet.leg.to, first, date)) return { world, problem: "Nothing you have can reach it." };
  if (kind.round && !roadOn(world, start, goal, date)) return { world, problem: "Nothing you have can reach it." };
  const told_to = { ...fleet, order, round: 0, trips: 0, brought: 0, came: "", leg: now ? null : turned(world, fleet, first, date) };
  const done = withMoved(withAgeOn(world, date, () => ({})), date, [id], () => told_to);
  return { world: withHimAboard(done.world, date), order, happened: done.happened };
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
  if (lead && nameBy(world, lead)) world = withFreed(world, lead, when.date, id); // (one of his admirals leads one thing at a time)
  const set = (fleet, others) => tidy({ ...fleet, ...(clean(more.name, 40) ? { name: nameFor(others, more.name) } : {}), ...(FLEET_COLOURS.includes(more.colour) ? { colour: more.colour } : {}), ...(lead !== undefined ? { lead } : {}) }), fleets = fleetsOf(world);
  if (id) return fleetNamed(world, id) ? { world: withAgeOn(world, when.date, () => ({ fleets: tidied(fleets.map((one) => (one.id === id ? set(one, fleets.filter((each) => each.id !== id)) : one))) })), id } : { world, problem: "That fleet is not there any more." };
  const old = fleetNamed(world, from), taken = Object.fromEntries(Object.entries(whole(ships)).map(([key, many]) => [key, Math.min(many, old?.ships[key] || 0)]).filter(([, many]) => many));
  if (!old || !howMany(taken)) return { world, problem: "Choose which ships." };
  if (howMany(taken) === howMany(old.ships)) return { world, problem: "Leave at least one ship in the old fleet." };
  const { id: _id, name: _name, colour: _colour, lead: _lead, joining: _joining, aboard: _aboard, order: _order, round: _round, trips: _trips, brought: _brought, ...where } = old, made = set(newFleet(world, { ...where, leg: flying(old, when.date) ? old.leg : null, ships: taken }, when.date), fleets);
  const left = Object.fromEntries(SHIP_KEYS.map((key) => [key, (old.ships[key] || 0) - (taken[key] || 0)]).filter(([, many]) => many));
  // (Whoever is aboard goes with the last of its Arks; and an order that needs a kind of ship is over once it has none of them.)
  const goes = old.aboard && taken.ark && !left.ark ? { aboard: old.aboard } : null, needs = old.order && ORDERS[old.order.do].needs, ends = taken[needs] && !left[needs] && !list(old.joining).some((one) => one.ships?.[needs]) ? { order: null, round: 0, ...(flying(old, when.date) ? {} : { leg: null }) } : null;
  return { world: withAgeOn(world, when.date, () => ({ fleets: tidied([...fleets.map((one) => (one.id === from ? { ...one, ships: left, ...(goes ? { aboard: 0 } : {}), ...ends } : one)), goes ? { ...made, ...goes } : made]) })), id: made.id };
};
// One fleet put into another: its ships fly to it from wherever they are, with whoever is aboard, and it is gone.
export const withJoined = (world, player, { id = "", into = "" } = {}, when) => {
  const one = fleetNamed(world, id), other = fleetNamed(world, into), { date } = when;
  if (!one || !other || id === into) return { world, problem: "Choose two fleets." };
  const place = flying(one, date) ? one.leg.to : one.at, free = flying(one, date) ? one.leg.due : date, same = !flying(one, date) && !flying(other, date) && one.at === other.at;
  const goes = flying(other, date) ? other.leg.to : other.at, on = goes === place ? free : roadOn(world, place, goes, free)?.arrives;
  if (!on) return { world, problem: "Nothing you have can reach it." };
  return { world: withAgeOn(world, date, (age) => ({
    fleets: tidied(fleetsOf(world).filter((each) => each !== one).map((each) => (each !== other ? each : tidy(same ? { ...other, ships: added(other.ships, one.ships), aboard: (other.aboard || 0) + (one.aboard || 0), joining: [...list(other.joining), ...list(one.joining)] } : { ...other, joining: [...list(other.joining), { on, ships: one.ships, ...(one.aboard ? { aboard: one.aboard } : {}) }, ...list(one.joining).map((row) => (row.on > on ? row : { ...row, on }))] })))),
    yards: age.yards.map((row) => (row.fleet === id ? { ...row, fleet: into } : row)),
  })), id: into };
};

// --- The part (parts.js) ------------------------------------------------------------------------------------------------------------------------------------
/** Whether whoever led a fleet of his (`id`) governs something now instead: told once, with the post (governors.js). The other way round with the two records turned about. */
const governsIn = ({ posts }, id) => Object.values(posts || {}).some((one) => one?.run === id);
export const leavesFor = (was, now, id) => Boolean(id) && id !== "robots" && was.fleets.some((one) => one.lead === id) && !now.fleets.some((one) => one.lead === id) && !governsIn(was, id) && governsIn(now, id);
const soonest = (days) => days.filter(Boolean).reduce((first, one) => (!first || one < first ? one : first), "");
export const fleetPart = {
  key: "fleets",
  // (An engine his Science finds within the skip is dated already, and the fleets are looked over that day. What the space tree finds is a day of its
  // own, and the tree is worked out before the fleets.)
  begin: (world, player, from) => ({ world, from, best: engineKey(world, from), finds: ENGINE_FINDS.map((name) => foundOn(world, name)).filter((day) => day > from) }),
  nextDay: (age, from, kept) => {
    const fleets = age.fleets.map(fleetOf);
    if (!fleets.length && !age.yards.length) return "";
    if (kept && from === kept.from && fleets.some((one) => one.knew !== kept.best)) return addGameDays(from, 1);
    if (fleets.some((one) => helpsNow(one) && (age.helped[one.order.to]?.ships || 0) < one.ships.freighter)) return addGameDays(from, 1);
    const now = kept && { ...kept.world, hisSpace: { ...kept.world.hisSpace, age } };
    return soonest([...age.yards.map((one) => one.on), ...fleets.flatMap((one) => [now && settled(now, one, from) ? "" : one.leg?.due, ...(flying(one, from) ? [] : list(one.joining).map((each) => each.on))]), ...list(kept?.finds).filter((day) => day > from)]);
  },
  onDay: (world, day) => {
    if (!ageOf(world).fleets.length && !ageOf(world).yards.length) return { world };
    // (The rounds put off by a fleet that gets new ships today are gone through first: with those still to join, it isn't settled in any more.)
    const out = { rows: [], landed: [], left: [], founded: [], seen: [] }, due = new Set(ageOf(world).yards.filter((one) => one.on && one.on <= day).map((one) => one.fleet)), were = fleetsOf(world), now = were.map((fleet) => (due.has(fleet.id) ? caughtUp(world, fleet, day, out) : fleet));
    const yards = withFinished(now.some((one, n) => one !== were[n]) ? withAge(world, () => ({ fleets: tidied(now) })) : world, day), fleets = withMoved(yards.world, day);
    return { world: fleets.world, happened: [...yards.happened, ...fleets.happened] };
  },
  month: (world, date) => { const fleets = fleetsOf(world), keep = keepShare(world, date), trades = new Map(fleets.map((one) => [one.id, tradeOf(world, one, date)])), share = shareSold(fleets.reduce((sum, one) => sum + trades.get(one.id), 0), "trade") * moreBy(world, "trade", date); return fleets.flatMap((one) => [
    { key: one.id, fleet: one.id, name: `${one.name}: crews and fuel`, amount: -keepOf(world, list(one.joining).reduce((ships, each) => added(ships, each.ships), one.ships), date, keep) * fuelShare(world, one, date) / leadsBy(world, one, "thrift") - billOf(world, one, date) },
    ...(trades.get(one.id) ? [{ key: `${one.id}:made`, fleet: one.id, name: one.name, amount: trades.get(one.id) * share }] : []),
  ]); },
  moved: (was, now) => {
    const had = new Map(was.fleets.map((one) => [one.id, one])), has = new Set(now.fleets.map((one) => one.id)), notes = [];
    for (const row of now.yards) if (!was.yards.some((one) => one.id === row.id)) notes.push(`Being built: ${shipsSaid({ [row.what]: row.count })}`);
    for (const row of was.yards) if (!now.yards.some((one) => one.id === row.id) && now.fleets.length <= was.fleets.length && !(now.on > was.on)) notes.push(`Not being built any more: ${shipsSaid({ [row.what]: row.count })}`);
    for (const fleet of now.fleets) {
      const old = had.get(fleet.id);
      if (!old) notes.push(`${fleet.name}: a new fleet`);
      else { if (old.name !== fleet.name) notes.push(`${old.name} is called ${fleet.name} now`); if (JSON.stringify(old.order) !== JSON.stringify(fleet.order)) notes.push(`${fleet.name}: ${lower(orderSaid({ hisSpace: { age: now } }, fleet.order))}`); if (old.lead !== fleet.lead && !settledFor(was, now, old.lead) && !leavesFor(was, now, old.lead) && !leavesFor(now, was, fleet.lead)) notes.push(`${fleet.name}: ${fleet.lead ? "somebody else" : "nobody"} leads it`); }
    }
    for (const [id, old] of had) if (!has.has(id)) notes.push(`${old.name}: no longer a fleet of its own`);
    return notes;
  },
};
export const leadSaid = (world, fleet) => runnerSaid(world, fleet?.lead);

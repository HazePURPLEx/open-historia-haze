/*! Open Historia — his ships as they stand, and what they do for the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the rest of the game asks of his fleets and of what he sells from space: read off the record, and nothing changed here. Wars, his standing in a
// country, its numbers, his demands and his factories all ask this file (it asks none of them back, so that it can be asked from anywhere). How a
// fleet is told something, built and moved is fleets.js's; how a sale is made, sales.js's. EVERY SIZE HERE IS A FIRST GUESS but those of plan.md. Pure.
import { diffGameDays } from "../../gameDates.js";
import { clean, fold, normalizeSpace } from "../atWork.js";
import { coloniesOf, soldiersOf } from "./standing.js";
import { EARTH_DIALS } from "./dials.js";
import { leftWith } from "./theirs.js";
import { moreBy } from "./gains.js";
import { knows } from "./knows.js";
import { landOfPort, portOf } from "./port.js";
import { ageOf } from "./record.js";
import { placeOf } from "./roads.js";

const list = (value) => (Array.isArray(value) ? value : []);

// --- The ships and the orders ------------------------------------------------------------------------------------------------------------------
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
export const howMany = (ships) => SHIP_KEYS.reduce((sum, key) => sum + (ships?.[key] || 0), 0);
export const added = (a, b) => Object.fromEntries(SHIP_KEYS.map((key) => [key, (a?.[key] || 0) + (b?.[key] || 0)]).filter(([, many]) => many > 0));
export const whole = (ships) => added(Object.fromEntries(SHIP_KEYS.map((key) => [key, Math.max(0, Math.floor(Number(ships?.[key])) || 0)])), {});
// Soldiers a Cruiser counts for on a day.
export const soldiersEach = (world, date) => (knows(world, "Star Lances", date) ? 10000 : knows(world, "Shields", date) ? 2000 : 500);
// `needs`: the ship that does it. `to`: a place, a colony of his, or a country.
export const ORDERS = Object.freeze({
  go: { label: "Go somewhere", to: "place" },
  trade: { label: "Trade", to: "place", needs: "freighter", round: true },
  carry: { label: "Carry people", to: "colony", needs: "ark", round: true },
  green: { label: "Make a world green", to: "world", needs: "builder" },
  fight: { label: "Fight", to: "country", needs: "cruiser" },
  guard: { label: "Guard a country", to: "country", needs: "cruiser" },
  stand: { label: "Stand over a country", to: "country", needs: "cruiser" },
  help: { label: "Carry help", to: "country", needs: "freighter", tech: "Lift Engine" },
  home: { label: "Come home", to: "" },
});
export const OVER = new Set(["fight", "guard", "stand", "help"]);
const ARMED = new Set(["fight", "guard", "stand"]);

// --- His fleets as they are read ----------------------------------------------------------------------------------------------------------------
// (A fleet that comes into port has the same ships as before.)
const ships = new WeakMap(), shipsOf = (raw) => { if (!raw || typeof raw !== "object") return whole(raw); if (!ships.has(raw)) { const made = whole(raw); ships.set(raw, made); ships.set(made, made); } return ships.get(raw); };
const read = new WeakMap();
export const fleetOf = (raw) => { if (!read.has(raw)) { const made = { ...raw, name: raw.name || "Fleet", ships: shipsOf(raw.ships), at: raw.at || "earth", order: ORDERS[raw.order?.do] ? raw.order : null, leg: raw.leg?.due && raw.leg?.left ? raw.leg : null }; read.set(raw, made); read.set(made, made); } return read.get(raw); };
const rows = new WeakMap(), rowsOf = (raw) => { if (!rows.has(raw)) rows.set(raw, raw.map(fleetOf)); return rows.get(raw); };
export const fleetsOf = (world) => [...rowsOf(ageOf(world).fleets)];
export const fleetNamed = (world, id) => rowsOf(ageOf(world).fleets).find((one) => one.id === id) || null;
export const flying = (fleet, date) => Boolean(fleet.leg) && fleet.leg.left <= date && fleet.leg.due > date;
export const shareOf = (leg, date, part = 0) => { const from = leg.on || leg.left, had = leg.had || 0, days = diffGameDays(from, leg.due); return Math.min(1, had + (1 - had) * (days > 0 ? Math.min(1, Math.max(0, (diffGameDays(from, date) + part) / days)) : 1)); };
// Where one is on a day, `part` of it gone: { from, to, part, state, over, left, due, engine }.
//   state   "port" (part 0, from and to the same) | "loading" (in port, and leaves on `left`) | "flying"
export const fleetAt = (world, id, date, part = 0) => { const fleet = fleetNamed(world, id); return fleet ? whereIs(fleet, date, part) : null; };
export const whereIs = (fleet, date, part = 0) => {
  const over = fleet.at === "earth" && OVER.has(fleet.order?.do) ? fleet.order.to : "", { leg } = fleet;
  if (!leg || leg.due <= date) return { from: leg ? leg.to : fleet.at, to: leg ? leg.to : fleet.at, part: 0, state: "port", over };
  if (leg.left > date) return { from: fleet.at, to: fleet.at, part: 0, state: "loading", over: "", next: leg.to, left: leg.left, due: leg.due, engine: leg.engine };
  return { from: leg.from, to: leg.to, part: shareOf(leg, date, part), state: "flying", over: "", left: leg.left, due: leg.due, engine: leg.engine };
};
// The soldiers of his colonies' garrisons go where his Cruisers go: as many as each fleet over a country has room for, and none of them in two places. They
// come down in ships, so it takes the Lift Engine. { <fleet id>: soldiers aboard }.
const ROOM = Object.freeze({ cruiser: 500, ark: 1000, flagship: 5000 }), landed = new WeakMap();
export const roomFor = (ships) => Object.entries(ROOM).reduce((sum, [key, each]) => sum + (ships?.[key] || 0) * each, 0);
export const inGarrisons = (world, date) => (inSpace(world) && ageOf(world).colonies.length ? coloniesOf(world, date).filter((one) => !leftWith(world, one.id)).reduce((sum, one) => sum + soldiersOf(one, date), 0) : 0);
const aboardOn = (world, date) => {
  const space = world?.hisSpace, kept = landed.get(space); if (kept?.date === date) return kept.aboard;
  let left = knows(world, "Lift Engine", date) ? inGarrisons(world, date) : 0;
  const aboard = {}; if (left) for (const one of fleetsOf(world)) { if (!ARMED.has(one.order?.do) || !one.ships.cruiser || !fleetAt(world, one.id, date).over) continue; aboard[one.id] = Math.min(left, roomFor(one.ships)); left -= aboard[one.id]; }
  landed.set(space, { date, aboard }); return aboard;
};
// Those over a country with Cruisers in them: [{ id, name, do, cruisers, landed, soldiers }]. `landed`: how many of the soldiers are from his garrisons.
export const fleetsOver = (world, country, date) => fleetsOf(world).filter((one) => ARMED.has(one.order?.do) && fold(one.order.to) === fold(country) && one.ships.cruiser && fleetAt(world, one.id, date).over).map((one) => { const own = aboardOn(world, date)[one.id] || 0; return { id: one.id, name: one.name, do: one.order.do, cruisers: one.ships.cruiser, landed: own, soldiers: one.ships.cruiser * soldiersEach(world, date) + own }; });
// The countries one of his fleets has gone to begin a war with, on his word, each with the day he said so and his name: [{ country, on, by }]. And whether he has told any to.
export const foughtFromAbove = (world, date) => fleetsOf(world).filter((one) => one.order?.do === "fight" && one.order.war && one.ships.cruiser && fleetAt(world, one.id, date).over).map((one) => ({ country: one.order.to, on: one.order.on || "", by: one.order.by || "" }));
export const toldToFight = (world, countries = null) => fleetsOf(world).some((one) => ["fight", "guard"].includes(one.order?.do) && (!countries || countries.includes(fold(one.order.to))));
// How many Freighters are carrying help to a country on a day; and how many bring metal home from the asteroids, once they have been there and back.
const helping = (world, fleet, date) => fleet.order?.do === "help" && Boolean(fleet.ships.freighter) && Boolean(fleetAt(world, fleet.id, date).over);
export const freightersHelping = (world, country, date) => fleetsOf(world).filter((one) => helping(world, one, date) && fold(one.order.to) === fold(country)).reduce((sum, one) => sum + one.ships.freighter, 0);
export const metalFreighters = (world, date) => (knows(world, "Asteroid Mines", date) ? fleetsOf(world).filter((one) => one.order?.do === "trade" && one.trips && [one.order.from, one.order.to].some((key) => placeOf(world, key) === "ceres")).reduce((sum, one) => sum + (one.ships.freighter || 0), 0) : 0);
// And how many bring goods to the Earth, from wherever they trade, once they have been there and back: they land at his port, where he has one.
export const freightersLanding = (world) => fleetsOf(world).filter((one) => one.order?.do === "trade" && one.trips && [one.order.from, one.order.to].some((key) => placeOf(world, key) === "earth")).reduce((sum, one) => sum + (one.ships.freighter || 0), 0);
// Everybody aboard, for how many people he leads (growing.js).
const CREW = 20;
export const crewsOf = (world) => fleetsOf(world).reduce((sum, one) => sum + howMany(one.ships), 0) * CREW;
// A war against somebody who holds no country on the map is the story's to tell: the game works out no day of it (wars.js).
export const isTold = (war) => !war.fight && list(war.zones).length > 0;
// The wars a country is in that are on; and whether it is in one, or (`fought`) in one the game works out, which is where ships can fight.
export const warsWith = (world, country) => list(world?.wars).filter((war) => ["active", "ceasefire"].includes(war?.status) && [...list(war.sideA), ...list(war.sideB)].some((name) => fold(name) === fold(country)));
export const isAtWar = (world, country, { fought = false } = {}) => warsWith(world, country).some((war) => !fought || !isTold(war));
// Whether it is at war with him: in a war of his own (wars.js), on the other side.
export const againstHim = (world, country) => warsWith(world, country).some((war) => war.own === true && list(war.sideB).some((name) => fold(name) === fold(country)));

// --- What countries take from him ---------------------------------------------------------------------------------------------------------------
export const SALES = Object.freeze({
  power: Object.freeze({ label: "Power from the Sun", tech: "Sun Power", need: "They run on your power from space" }),
  metal: Object.freeze({ label: "Metal from the asteroids", tech: "Asteroid Mines", need: "Their factories run on your metal" }),
});
const PORT_NEED = "Goods from space land at your port there";
const upTo = (most, half, count) => (count > 0 ? (most * count) / (count + half) : 0);
const day = (world, date) => date || normalizeSpace(world?.hisSpace).on;
export const here = (one, country) => Boolean(one.country) && fold(one.country) === fold(country);
const salesOn = (world, date) => ageOf(world).sells.filter((one) => one.country && one.on <= date);
// How many Freighters' worth of metal each of those who buy it has.
const metalEach = (world, date) => { const buyers = salesOn(world, date).filter((one) => one.what === "metal").length; return buyers ? metalFreighters(world, date) / buyers : 0; };
// What a country takes on a day: { power: stations, metal: Freighters, help: Freighters, port: Freighters that land there }.
const takes = (world, country, date) => {
  const now = day(world, date), rows = salesOn(world, now).filter((one) => here(one, country));
  return { power: rows.filter((one) => one.what === "power").reduce((sum, one) => sum + one.many, 0), metal: rows.some((one) => one.what === "metal") ? metalEach(world, now) : 0, help: freightersHelping(world, country, now), port: portOf(world) && fold(landOfPort(world)) === fold(country) ? freightersLanding(world) : 0 };
};
const inSpace = (world) => Boolean(world?.hisSpace?.age);
// What it needs him for, as a contract's is (stateContracts.js neededFor): [{ what, worth }].
export const needsFromSpace = (world, country, date = "") => {
  if (!inSpace(world)) return [];
  const { power, metal, port } = takes(world, country, date), more = moreBy(world, "needed", date);
  return [...(power ? [{ what: SALES.power.need, worth: Math.round(upTo(14, 1, power) * more) }] : []), ...(metal ? [{ what: SALES.metal.need, worth: Math.max(1, Math.round(upTo(12, 10, metal) * more)) }] : []), ...(port ? [{ what: PORT_NEED, worth: Math.max(1, Math.round(upTo(EARTH_DIALS.portNeed, EARTH_DIALS.portHalf, port) * more)) }] : [])];
};
// What the better it is for it: { "<part>": points }, as a contract's are.
export const partsFromSpace = (world, country, date = "") => {
  if (!inSpace(world)) return {};
  const { power, metal, help, port } = takes(world, country, date), one = (value) => Math.round(value * 10) / 10;
  return Object.fromEntries(Object.entries({ growth: upTo(16, 1, power), trade: upTo(12, 10, metal) + upTo(EARTH_DIALS.portTrade, EARTH_DIALS.portHalf, port), services: upTo(14, 5, help), safety: upTo(6, 5, help) }).map(([part, by]) => [part, one(by)]).filter(([, by]) => by));
};
export const countriesFromSpace = (world, date = "") => (inSpace(world) ? [...new Set([...salesOn(world, day(world, date)).map((one) => one.country), ...ageOf(world).fleets.filter((one) => one.order?.do === "help").map((one) => one.order.to), ...(portOf(world) && freightersLanding(world) ? [landOfPort(world)].filter(Boolean) : [])])] : []);
// How well he is known in a country for the help his ships carried there: the most Freighters there were, or 0.
export const helpCarried = (world, country) => (inSpace(world) ? Object.entries(ageOf(world).helped).filter(([name]) => fold(name) === fold(country)).reduce((most, [, one]) => Math.max(most, Number(one?.ships) || 0), 0) : 0);
// Whether what he has up there moves with the days of a skip for anything on Earth (skies.js).
export const touchesEarth = (world) => inSpace(world) && (ageOf(world).sells.length > 0 || Boolean(portOf(world) && ageOf(world).fleets.some((one) => one.order?.do === "trade")) || ageOf(world).fleets.some((one) => OVER.has(one.order?.do)));

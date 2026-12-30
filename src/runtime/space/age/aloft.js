/*! Open Historia — his ships as they stand, and what they do for the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the rest of the game asks of his fleets and of what he sells from space: read off the record, and nothing changed here. Wars, his standing in a
// country, its numbers, his demands and his factories all ask this file (it asks none of them back, so that it can be asked from anywhere). How a
// fleet is told something, built and moved is fleets.js's; how a sale is made, sales.js's. EVERY SIZE HERE IS A FIRST GUESS but those of plan.md. Pure.
import { diffGameDays } from "../../gameDates.js";
import { clean, fold, normalizeSpace } from "../atWork.js";
import { coloniesOf, doesOf, soldiersOf, stageOf, STAGES, wideOf } from "./standing.js";
import { ruleNumber } from "../../rules/numbers.js";
import { EARTH_DIALS, ECONOMY_DIALS, HOME_DIALS } from "./dials.js";
import { leadsBy } from "./named.js";
import { leftWith } from "./theirs.js";
import { moreBy } from "./gains.js";
import { fieldsLeft, isEaten, isGone } from "./gone.js";
import { knows } from "./knows.js";
import { landOfPort, portOf } from "./port.js";
import { ageOf } from "./record.js";
import { SALES } from "./salesKinds.js";
import { starOf } from "./stars.js";
import { placeOf } from "./roads.js";

const list = (value) => (Array.isArray(value) ? value : []);

// --- The ships and the orders ------------------------------------------------------------------------------------------------------------------
// `days`: how long one takes to build, one after another. `keep`: thousandths of a credit a month.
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
// The Errant Moon and the Rookeries, while they stand at the Sun, go with the first of his armed fleets over a country, and count as so many Cruisers more there (weapons.js).
const countOf = (world, date) => ageOf(world).weapons.reduce((sum, { kind, on, at, leg }) => sum + (["moon", "rookery"].includes(kind) && on && on <= date && !leg && at === "sun" ? ruleNumber(world, `n-${kind}-war`) : 0), 0);
const goesWith = (world, date) => (countOf(world, date) ? fleetsOf(world).find((one) => ARMED.has(one.order?.do) && one.ships.cruiser && fleetAt(world, one.id, date).over)?.id : "");
// Those over a country with Cruisers in them: [{ id, name, do, cruisers, landed, soldiers }]. `landed`: how many of the soldiers are from his garrisons.
export const fleetsOver = (world, country, date) => fleetsOf(world).filter((one) => ARMED.has(one.order?.do) && fold(one.order.to) === fold(country) && one.ships.cruiser && fleetAt(world, one.id, date).over).map((one) => { const own = aboardOn(world, date)[one.id] || 0, more = goesWith(world, date) === one.id ? countOf(world, date) : 0; return { id: one.id, name: one.name, do: one.order.do, cruisers: one.ships.cruiser, landed: own, soldiers: Math.round((one.ships.cruiser * leadsBy(world, one, "war") + more) * soldiersEach(world, date)) + own }; }).concat(legionsIn(world, country, date));
// The Falling Legion, while it is down in a country that is at war, and the Storm Crown, while it hangs over one (weapons.js, `drop`): they fight against that country, beside whoever is at war with it.
const SOLDIERS = Object.freeze({ legion: "n-legion-soldiers", storm: "n-storm-soldiers" }), isOver = ({ on, at, leg, drop }, country, date) => on && on <= date && !leg && at === "sun" && drop?.on <= date && fold(drop.country) === fold(country);
/** Whether a Hush hangs over a country: its army can't fight while it is there (wars.js). */
export const isHushed = (world, country, date) => ageOf(world).weapons.some((one) => one.kind === "hush" && isOver(one, country, date));
const legionsIn = (world, country, date) => ageOf(world).weapons.filter((one) => SOLDIERS[one.kind] && isOver(one, country, date) && isAtWar(world, country, { fought: true })).map(({ id, name, kind }) => ({ id, name, do: "fight", cruisers: 0, landed: 0, soldiers: ruleNumber(world, SOLDIERS[kind]) }));
// The countries one of his fleets has gone to begin a war with, on his word, each with the day he said so and his name: [{ country, on, by }]. And whether he has told any to.
export const foughtFromAbove = (world, date) => fleetsOf(world).filter((one) => one.order?.do === "fight" && one.order.war && one.ships.cruiser && fleetAt(world, one.id, date).over).map((one) => ({ country: one.order.to, on: one.order.on || "", by: one.order.by || "" }));
/** The last day he told a fleet to fight a country, of those that do; "" where none does. */
export const toldToFightOn = (world, country) => fleetsOf(world).filter((one) => one.order?.do === "fight" && fold(one.order.to) === fold(country)).map((one) => one.order.on || "").sort().at(-1) || "";
export const toldToFight = (world, countries = null) => fleetsOf(world).some((one) => ["fight", "guard"].includes(one.order?.do) && (!countries || countries.includes(fold(one.order.to))));
// How many Freighters are carrying help to a country on a day; and how many bring metal home from the asteroids, once they have been there and back.
const helping = (world, fleet, date) => fleet.order?.do === "help" && Boolean(fleet.ships.freighter) && Boolean(fleetAt(world, fleet.id, date).over);
export const freightersHelping = (world, country, date) => fleetsOf(world).filter((one) => helping(world, one, date) && fold(one.order.to) === fold(country)).reduce((sum, one) => sum + one.ships.freighter * leadsBy(world, one, "rescue"), 0);
export const metalFreighters = (world, date) => (knows(world, "Asteroid Mines", date) || fieldsLeft(world).length ? fleetsOf(world).filter((one) => one.order?.do === "trade" && one.trips && [one.order.from, one.order.to].some((key) => placeOf(world, key) === "ceres" || (!starOf(placeOf(world, key)) && isGone(world, placeOf(world, key)) && !isEaten(world, placeOf(world, key))))).reduce((sum, one) => sum + (one.ships.freighter || 0), 0) : 0);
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
export { SALES };
const FUEL_NEED = "Their space ships fly on your starlight fuel";
// Whether a country had starlight fuel of him this month (spareGoods.js).
const fuelled = (world, country, date) => { const on = `${date.slice(0, -2)}01`; return Object.entries(ageOf(world).fuels).some(([name, row]) => row.paid === on && fold(name) === fold(country)); };
const PORT_NEED = "Goods from space land at your port there";
const upTo = (most, half, count) => (count > 0 ? (most * count) / (count + half) : 0);
const day = (world, date) => date || normalizeSpace(world?.hisSpace).on;
// (The names of countries, the same few hundred asked for every day of a skip: each made small once.)
const small = new Map(), low = (name) => { let has = small.get(name); if (has === undefined) { if (small.size > 4000) small.clear(); small.set(name, (has = fold(name))); } return has; };
export const here = (one, country) => Boolean(one.country) && low(one.country) === low(country);
const salesOn = (world, date) => ageOf(world).sells.filter((one) => one.country && one.on <= date);
// What his colonies round the Sun have for the Earth in a month, while any Freighter lands to bring it: `metal`, what their mines and works dig beyond
// what those who live there use, in Freighters' worth; `medicine`, what their laboratories make, one of a camp as 1. Both by how much is built and how many
// live there, as the lines count it (economy.js), but for how rich the ground is and what he has found since: that file asks for half the game, and this
// one is asked for by the countries' own sums. (Asked for every country of every day of a skip: worked out once a month, for the same things up there.)
const sent = new WeakMap(), NONE_SENT = Object.freeze({ metal: 0, medicine: 0 });
export const fromColonies = (world, date) => {
  if (!freightersLanding(world)) return NONE_SENT;
  const age = ageOf(world), on = `${date.slice(0, -2)}01`, had = sent.get(age); if (had?.on === on) return had;
  const row = { on, metal: 0, medicine: 0 };
  for (const one of coloniesOf(world, on)) {
    if (starOf(one.place) || leftWith(world, one.id)) continue;
    const size = STAGES.indexOf(stageOf(one.people)), each = ECONOMY_DIALS.sizes[size], digs = Object.entries(HOME_DIALS.digs).reduce((sum, [what, share]) => sum + share * doesOf(one, what, on), 0);
    row.metal += (each * Math.max(0, wideOf(one) * digs - ECONOMY_DIALS.needs.building[size])) / HOME_DIALS.loads; row.medicine += each * wideOf(one) * doesOf(one, "lab", on);
  }
  sent.set(age, row); return row;
};
// All there is of a thing to sell on a day; and how much of it each of those who buy it has.
export const comes = (world, what, date) => (what === "metal" ? metalFreighters(world, date) + fromColonies(world, date).metal : fromColonies(world, date).medicine);
const eachOf = (world, what, date) => { const buyers = salesOn(world, date).filter((one) => one.what === what).length; return buyers ? comes(world, what, date) / buyers : 0; };
// What a country takes on a day: { power: stations, metal: Freighters, medicine: laboratories, help: Freighters, port: Freighters that land there }.
// (Who buys what on a day is put in order once for all the countries of that day.)
const bought = new WeakMap(), NOTHING = Object.freeze([]);
const boughtBy = (world, country, now) => {
  const { sells } = ageOf(world); let had = bought.get(sells);
  if (had?.now !== now) { had = { now, by: new Map() }; for (const one of salesOn(world, now)) { const key = fold(one.country); had.by.has(key) ? had.by.get(key).push(one) : had.by.set(key, [one]); } bought.set(sells, had); }
  return had.by.get(fold(country)) || NOTHING;
};
const takes = (world, country, date) => {
  const now = day(world, date), rows = boughtBy(world, country, now);
  return { power: rows.filter((one) => one.what === "power").reduce((sum, one) => sum + one.many, 0), ...Object.fromEntries(["metal", "medicine"].map((what) => [what, rows.some((one) => one.what === what) ? eachOf(world, what, now) : 0])), help: freightersHelping(world, country, now), port: portOf(world) && low(landOfPort(world)) === low(country) ? freightersLanding(world) : 0 };
};
const inSpace = (world) => Boolean(world?.hisSpace?.age);
// What it needs him for, as a contract's is (stateContracts.js neededFor): [{ what, worth }].
export const needsFromSpace = (world, country, date = "") => {
  if (!inSpace(world)) return [];
  const { power, metal, medicine, port } = takes(world, country, date), more = moreBy(world, "needed", date);
  const fuel = fuelled(world, country, day(world, date)) ? ruleNumber(world, "g-fuel-need") : 0;
  return [...(fuel ? [{ what: FUEL_NEED, worth: Math.round(fuel * more) }] : []), ...(power ? [{ what: SALES.power.need, worth: Math.round(upTo(14, 1, power) * more) }] : []), ...(metal ? [{ what: SALES.metal.need, worth: Math.max(1, Math.round(upTo(12, 10, metal) * more)) }] : []), ...(medicine ? [{ what: SALES.medicine.need, worth: Math.max(1, Math.round(upTo(HOME_DIALS.need, HOME_DIALS.half, medicine) * more)) }] : []), ...(port ? [{ what: PORT_NEED, worth: Math.max(1, Math.round(upTo(EARTH_DIALS.portNeed, EARTH_DIALS.portHalf, port) * more)) }] : [])];
};
// What the better it is for it, by what he brings: [{ name, parts: { "<part>": points } }], as a contract's are. For its card (fromSpaceSaid) and for its numbers.
const lifts = (world, country, date) => {
  if (!inSpace(world)) return [];
  const { power, metal, medicine, help, port } = takes(world, country, date); if (!power && !metal && !medicine && !help && !port) return [];
  const one = (value) => Math.round(value * 10) / 10, { power: byPower, metal: byMetal, medicine: byMedicine, half } = HOME_DIALS;
  return [
    ["Power", { growth: upTo(16, 1, power), prices: upTo(byPower.prices, 1, power) }], ["Metal", { trade: upTo(12, 10, metal), prices: upTo(byMetal.prices, 10, metal) }], ["Medicine", { services: upTo(byMedicine.services, half, medicine) }],
    ["Goods at your port", { trade: upTo(EARTH_DIALS.portTrade, EARTH_DIALS.portHalf, port) }], ["Help", { services: upTo(14, 5, help), safety: upTo(6, 5, help) }],
  ].map(([name, parts]) => ({ name, parts: Object.fromEntries(Object.entries(parts).map(([part, by]) => [part, one(by)]).filter(([, by]) => by)) })).filter(({ parts }) => Object.keys(parts).length);
};
export const partsFromSpace = (world, country, date = "") => { const sum = {}; for (const { parts } of lifts(world, country, date)) for (const [part, by] of Object.entries(parts)) sum[part] = Math.round(((sum[part] || 0) + by) * 10) / 10; return sum; };
// In words, for its card: { say: "Power and medicine", all: [{ name, say }] } (of one thing, what it does as well), or null where nothing of his comes down there.
const DOES = Object.freeze({ growth: "growth", prices: "lower prices", trade: "trade", services: "hospitals and schools", safety: "safety" });
export const fromSpaceSaid = (world, country, date = "") => {
  const all = lifts(world, country, date).map(({ name, parts }) => ({ name, say: Object.entries(parts).map(([part, by]) => `${DOES[part]} +${by}`).join(", ") })); if (!all.length) return null;
  const names = all.map(({ name }, at) => (at ? name.toLowerCase() : name)); return { say: names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : `${names[0]}: ${all[0].say}`, all };
};
export const countriesFromSpace = (world, date = "") => (inSpace(world) ? [...new Set([...salesOn(world, day(world, date)).map((one) => one.country), ...Object.keys(ageOf(world).fuels), ...ageOf(world).fleets.filter((one) => one.order?.do === "help").map((one) => one.order.to), ...(portOf(world) && freightersLanding(world) ? [landOfPort(world)].filter(Boolean) : [])])] : []);
// How well he is known in a country for the help his ships carried there: the most Freighters there were, or 0.
export const helpCarried = (world, country) => (inSpace(world) ? Object.entries(ageOf(world).helped).filter(([name]) => fold(name) === fold(country)).reduce((most, [, one]) => Math.max(most, Number(one?.ships) || 0), 0) : 0);
// Whether what he has up there moves with the days of a skip for anything on Earth (skies.js).
export const touchesEarth = (world) => inSpace(world) && (ageOf(world).sells.length > 0 || Object.keys(ageOf(world).fuels).length > 0 || Boolean(portOf(world) && ageOf(world).fleets.some((one) => one.order?.do === "trade")) || ageOf(world).fleets.some((one) => OVER.has(one.order?.do)));

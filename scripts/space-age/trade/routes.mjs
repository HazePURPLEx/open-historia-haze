// What trading brings, played by script with the game's own sums (runtime/space/age/buying.js): somebody who always loads what pays best and flies to and fro.
//   node scripts/space-age/trade/routes.mjs [years]          each route: what it brings a trip and a year, and in how many days it pays for a ship
import { marketAt, bringsOf, costOf, priceAt, withBought, withSold } from "../../../src/runtime/space/age/buying.js";
import { creditsOf, creditWorth } from "../../../src/runtime/space/age/credits.js";
import { holdRoom } from "../../../src/runtime/space/age/hold.js";
import { ownShipPrice } from "../../../src/runtime/space/age/pilot.js";
import { addGameDays } from "../../../src/runtime/gameDates.js";

const YEARS = Number(process.argv[2]) || 3, DAY = "2040-01-01", when = (date) => ({ date, round: 1 });
const station = (id, place, owner = "you", more = {}) => ({ id, name: id, size: "wheel", owner, place, since: "2039-01-01", begun: "2038-01-01", open: true, people: 2000, parts: ["dock", "market"].map((kind) => ({ kind, since: "2039-01-01" })), ...more });
const PLACES = ["earth", "moon", "mars", "venus", "ceres", "jupiter", "saturn", "neptune"];
export const game = (credits = 20000, rules = {}) => ({ builtInRules: rules, person: { name: "Alex Carter", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e7 } }, character: { settings: { fortuneStat: "fortune" } }, hisSpace: { on: DAY, age: { on: DAY, credits, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, stations: PLACES.map((place) => station(`st-${place}`, place)) } } });
// Loads the ship here with what brings most over there, a load at a time, while one more still pays.
const load = (world, here, there, date) => {
  const goods = marketAt(world, here, date).filter(({ sells }) => sells), taken = new Map();
  for (let left = holdRoom(world), money = creditsOf(world); left > 0; left -= 1) {
    const best = goods.map(({ key }) => { const n = taken.get(key) || 0, asks = costOf(world, here, key, n + 1, date) - costOf(world, here, key, n, date); return { key, asks, gains: bringsOf(world, there, key, n + 1, date) - bringsOf(world, there, key, n, date) - asks }; }).filter(({ asks, gains }) => gains > 0 && asks <= money).sort((a, b) => b.gains - a.gains)[0];
    if (!best) break; taken.set(best.key, (taken.get(best.key) || 0) + 1); money -= best.asks;
  }
  let next = world; for (const [key, many] of taken) { const got = withBought(next, { at: here, key, many }, when(date)); if (got.problem) throw Error(got.problem); next = got.world; } return { world: next, taken };
};
export const play = (route, days, { years = YEARS, credits = 20000, rules } = {}) => {
  let world = game(credits, rules), date = DAY, trips = 0, first = 0, cargo = ""; const start = creditsOf(world), end = addGameDays(DAY, Math.round(years * 365));
  for (let n = 0; date < end; n += 1) {
    const here = `st-${route[n % route.length]}`, there = `st-${route[(n + 1) % route.length]}`;
    for (const one of marketAt(world, here, date)) if (one.has) world = withSold(world, { at: here, key: one.key, many: one.has }, when(date)).world;
    if (n === 1) first = creditsOf(world) - start;
    const got = load(world, here, there, date); world = got.world; if (n < 2) cargo += `${n ? " / " : ""}${[...got.taken].map(([key, many]) => `${many} ${key}`).join(", ") || "nothing"}`; date = addGameDays(date, days); trips += 1;
  }
  for (const one of marketAt(world, `st-${route[trips % route.length]}`, date)) if (one.has) world = withSold(world, { at: `st-${route[trips % route.length]}`, key: one.key, many: one.has }, when(date)).world;
  return { trips, first, gained: creditsOf(world) - start, year: Math.round((creditsOf(world) - start) / years), cargo };
};
if (process.argv[1]?.endsWith("routes.mjs")) {
  const world = game(), ship = ownShipPrice(world) / creditWorth(world); console.log(`A ship to fly costs ${ship} cr. A load at each place:`);
  console.table(Object.fromEntries(marketAt({ ...world }, "st-earth", DAY).map(({ key }) => key).concat(["scrap", "curio", "ice", "ore-titanium"]).filter((k, n, all) => all.indexOf(k) === n).map((key) => [key, Object.fromEntries(PLACES.map((place) => [place, `${priceAt(world, `st-${place}`, key, DAY)}${({ cheap: "-", dear: "+" })[marketAt(world, `st-${place}`, DAY).find((one) => one.key === key)?.how] || ""}`]))])));
  for (const [route, days] of [[["earth", "moon"], 3], [["earth", "moon"], 30], [["earth", "mars"], 60], [["earth", "mars"], 200], [["earth", "ceres"], 90], [["earth", "jupiter"], 120], [["ceres", "jupiter"], 90], [["earth", "moon", "mars", "ceres"], 60], [["earth", "moon", "mars", "ceres", "jupiter", "saturn", "neptune", "venus"], 3]]) {
    const { first, year, trips, cargo } = play(route, days); console.log(`${route.join(" > ")}, ${days} days each: first trip ${first} cr, ${Math.round(year / (trips / YEARS))} a trip, ${year} a year, a ship in ${Math.round((ship / year) * 365)} days. ${cargo}`);
  }
}

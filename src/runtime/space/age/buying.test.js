/*! Open Historia — tests for buying and selling by the load © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/buying.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { fortuneOf } from "../../character.js";
import { creditsOf } from "./credits.js";
import { holdOf, holdUsed, withLoaded } from "./hold.js";
import { bringsOf, costOf, marketAt, mostOf, priceAt, withBought, withChanged, withSold } from "./buying.js";
import { withShips, yardsOf } from "./fleets.js";

const ME = "Zed Smith", DAY = "2040-01-10", when = { date: DAY, round: 3 }, station = (id, size, place, more) => ({ id, name: `${place} ${size}`, size, owner: "you", place, since: "2039-01-01", begun: "2038-01-01", open: true, people: 2000, parts: ["dock", "market", ...(size === "twin" ? ["yard"] : [])].map((kind) => ({ kind, since: "2039-01-01" })), ...more });
const game = (more = {}, money = 5e7) => ({
  person: { name: ME, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" }, builds: [], identities: [], businesses: [], movements: [] }, ventures: { ventures: [] }, schedule: { entries: [], plans: [] },
  hisSpace: { on: DAY, site: { name: "Kourou", lng: -52, lat: 5, own: true }, age: { on: DAY, tree: { found: ["Life Support", "Orbital Dock"].map((name) => ({ name, on: "2029-01-01" })) }, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, been: { mars: DAY, moon: DAY }, stations: [station("station-1", "wheel", "earth"), station("station-2", "twin", "mars"), station("station-3", "outpost", "moon", { parts: [{ kind: "dock", since: DAY }] })] } }, ...more,
});
const rich = (credits, more) => { const one = game(more); one.hisSpace.age.credits = credits; return one; };
test("what is grown on Mars sells for more by the Earth, and the owner of the game can change every price", () => {
  const now = game({ builtInRules: { "s-differs": "0" } }), row = (at, key) => marketAt(now, at, DAY).find((one) => one.key === key);
  assert.equal(priceAt(now, "station-1", "people", DAY), 400); assert.equal(priceAt(now, "station-2", "people", DAY), 300); assert.equal(priceAt(now, "station-3", "people", DAY), 540); assert.equal(priceAt(now, "station-1", "energy", DAY), null); assert.equal(priceAt(now, "station-9", "people", DAY), null); assert.equal(priceAt(now, "station-1", "toString", DAY), null);
  assert.equal(row("station-1", "medicine").how, "cheap"); assert.equal(row("station-1", "ore-platinum").how, "dear"); assert.equal(row("station-1", "ore-platinum").sells, false); assert.equal(row("station-1", "ice"), undefined);
  assert.equal(priceAt({ ...now, builtInRules: { "s-differs": "0", "s-load-credits": "3000", "s-cheap": "50" } }, "station-2", "people", DAY), 1500);
});
test("he buys what his ship holds and he can pay, and sells his own loads only", () => {
  const now = rich(50000), cost = costOf(now, "station-2", "people", 12, DAY), got = withBought(now, { at: "station-2", key: "people", many: 12 }, when); assert.equal(got.problem, undefined); assert.equal(holdUsed(got.world), 12); assert.equal(creditsOf(got.world), 50000 - cost); assert.equal(fortuneOf(got.world, ME), 5e7);
  assert.match(withBought(got.world, { at: "station-2", key: "people", many: 9 }, when).problem, /room for 8/); assert.match(withBought(rich(10), { at: "station-1", key: "people", many: 1 }, when).problem, /cr, and you have 10 cr/); assert.match(withBought(now, { at: "station-3", key: "people", many: 1 }, when).problem, /Nobody trades/); assert.match(withBought(now, { at: "station-1", key: "ore-iron", many: 1 }, when).problem, /Nobody sells/);
  assert.equal(mostOf(now, "station-2", "people", DAY), 20); assert.equal(mostOf(rich(cost), "station-2", "people", DAY), 12);
  const brings = bringsOf(got.world, "station-1", "people", 12, DAY), sold = withSold(got.world, { at: "station-1", key: "people", many: 99 }, when); assert.equal(sold.many, 12); assert.equal(creditsOf(sold.world), 50000 - cost + brings); assert.deepEqual(holdOf(sold.world), []);
  const others = structuredClone(got.world); others.hisSpace.age.pilot.hold[0].job = "job-1"; assert.match(withSold(others, { at: "station-1", key: "people", many: 1 }, when).problem, /none of it/);
});
test("a price moves as he trades, buying and selling again at one place brings nothing, and it wears off", () => {
  const now = rich(50000), was = priceAt(now, "station-1", "medicine", DAY), got = withBought(now, { at: "station-1", key: "medicine", many: 10 }, when).world; assert.ok(priceAt(got, "station-1", "medicine", DAY) > was * 1.2);
  const back = withSold(got, { at: "station-1", key: "medicine", many: 10 }, when).world; assert.equal(creditsOf(back), 50000); assert.equal(priceAt(back, "station-1", "medicine", DAY), was); assert.deepEqual(back.hisSpace.age.markets, undefined);
  const piece = [1, 2, 3, 4].reduce((world) => withBought(world, { at: "station-1", key: "medicine", many: 1 }, when).world, now); assert.equal(creditsOf(piece), 50000 - costOf(now, "station-1", "medicine", 4, DAY));
  const later = priceAt(got, "station-1", "medicine", "2041-01-10"); assert.ok(Math.abs(later - was) <= 2, `${later} ${was}`); assert.ok(priceAt(got, "station-1", "medicine", "2040-02-24") < was * 1.12);
});
test("ore he dug and loot he found sell at a market, whoever put it aboard", () => {
  const now = withLoaded(rich(0), { key: "curio", many: 2, from: "pirates" }).world, got = withSold(now, { at: "station-1", key: "curio", many: 2 }, when); assert.equal(got.many, 2); assert.equal(creditsOf(got.world), got.brings); assert.ok(got.brings > 6000);
});
test("money of home becomes credits and credits money of home, at one rate, where there is a market", () => {
  const got = withChanged(game(), ME, { at: "station-1", many: 2500 }, when).world; assert.equal(creditsOf(got), 2500); assert.equal(fortuneOf(got, ME), 4.75e7); const back = withChanged(got, ME, { at: "station-2", many: 2500, back: true }, when).world; assert.equal(creditsOf(back), 0); assert.equal(fortuneOf(back, ME), 5e7);
  assert.match(withChanged(game(), ME, { at: "station-3", many: 1 }, when).problem, /Nobody/); assert.match(withChanged(game(), ME, { at: "station-1", many: 60000 }, when).problem, /you have/); assert.match(withChanged(got, ME, { at: "station-1", many: 2501, back: true }, when).problem, /2,500 cr/);
});
test("a game from before there were credits opens, with loads he paid for in the old money", () => {
  const old = game(); old.hisSpace.age.pilot.hold = [{ key: "people", many: 5, paid: 3e6, from: "station-2" }]; const row = marketAt(old, "station-1", DAY).find((one) => one.key === "people"); assert.equal(row.has, 5); assert.equal(row.paid, 0); assert.ok(creditsOf(withSold(old, { at: "station-1", key: "people", many: 5 }, when).world) > 0);
});
test("a Twin wheel of his has a yard for the ships of his fleets", () => { const now = game({}, 1e13); assert.ok(yardsOf(now, DAY).some((one) => one.at === "station-2")); assert.ok(!yardsOf(now, DAY).some((one) => one.at === "station-1")); const got = withShips(now, ME, { what: "scout", many: 1, at: "station-2" }, when); assert.ok(!got.problem || /first/.test(got.problem), got.problem); });

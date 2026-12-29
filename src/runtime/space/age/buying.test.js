/*! Open Historia — tests for buying and selling by the load © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/buying.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { fortuneOf } from "../../character.js";
import { holdOf, holdUsed } from "./hold.js";
import { marketAt, mostOf, priceAt, withBought, withSold } from "./buying.js";
import { withShips, yardsOf } from "./fleets.js";

const ME = "Zed Smith", DAY = "2040-01-10", when = { date: DAY, round: 3 }, station = (id, size, place, more) => ({ id, name: `${place} ${size}`, size, owner: "you", place, since: "2039-01-01", begun: "2038-01-01", open: true, people: 2000, parts: ["dock", "market", ...(size === "twin" ? ["yard"] : [])].map((kind) => ({ kind, since: "2039-01-01" })), ...more });
const game = (more = {}, money = 5e7) => ({
  person: { name: ME, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" }, builds: [], identities: [], businesses: [], movements: [] }, ventures: { ventures: [] }, schedule: { entries: [], plans: [] },
  hisSpace: { on: DAY, site: { name: "Kourou", lng: -52, lat: 5, own: true }, age: { on: DAY, tree: { found: ["Life Support", "Orbital Dock"].map((name) => ({ name, on: "2029-01-01" })) }, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, been: { mars: DAY, moon: DAY }, stations: [station("station-1", "wheel", "earth"), station("station-2", "twin", "mars"), station("station-3", "outpost", "moon", { parts: [{ kind: "dock", since: DAY }] })] } }, ...more,
});
test("what is dug on Mars sells for more by the Moon, and the owner of the game can change every price", () => {
  const now = game(); assert.equal(priceAt(now, "station-1", "people", DAY), 1e6); assert.equal(priceAt(now, "station-2", "people", DAY), 6e5); assert.equal(priceAt(now, "station-3", "people", DAY), 1.6e6); assert.equal(priceAt(now, "station-1", "energy", DAY), null); assert.equal(priceAt(now, "station-9", "people", DAY), null);
  assert.equal(priceAt({ ...now, builtInRules: { "s-load": "3", "s-cheap": "50" } }, "station-2", "people", DAY), 1.5e6); assert.deepEqual(marketAt(now, "station-2", DAY).map(({ key }) => key), ["people", "building", "ships"]);
});
test("he buys what his ship holds and he can pay, and sells his own loads only", () => {
  const now = game(), got = withBought(now, ME, { at: "station-2", key: "people", many: 12 }, when); assert.equal(got.problem, undefined); assert.equal(holdUsed(got.world), 12); assert.equal(fortuneOf(got.world, ME), 5e7 - 7.2e6);
  assert.match(withBought(got.world, ME, { at: "station-2", key: "people", many: 9 }, when).problem, /room for 8/); assert.match(withBought(game({}, 1e5), ME, { at: "station-1", key: "people", many: 1 }, when).problem, /costs £1,000,000/); assert.match(withBought(now, ME, { at: "station-3", key: "people", many: 1 }, when).problem, /Nobody trades/); assert.equal(mostOf(now, ME, 6e5), 20);
  const sold = withSold(got.world, ME, { at: "station-1", key: "people", many: 99 }, when); assert.equal(sold.many, 12); assert.equal(fortuneOf(sold.world, ME), 5e7 - 7.2e6 + 12e6); assert.deepEqual(holdOf(sold.world), []);
  const others = structuredClone(got.world); others.hisSpace.age.pilot.hold[0].job = "job-1"; assert.match(withSold(others, ME, { at: "station-1", key: "people", many: 1 }, when).problem, /none of it/);
});
test("a Twin wheel of his has a yard for the ships of his fleets", () => { const now = game({}, 1e13); assert.ok(yardsOf(now, DAY).some((one) => one.at === "station-2")); assert.ok(!yardsOf(now, DAY).some((one) => one.at === "station-1")); const got = withShips(now, ME, { what: "scout", many: 1, at: "station-2" }, when); assert.ok(!got.problem || /first/.test(got.problem), got.problem); });

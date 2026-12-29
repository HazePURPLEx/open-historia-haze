/*! Open Historia — what his colonies send down to the Earth: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { provinceTable } from "../../regions/provinces.js";
import { countryView2 } from "../../regions/view.js";
import { yourStatRows } from "../../yourStats.js";
import { settleSpace } from "../program.js";
import { comes, fromColonies, fromSpaceSaid, needsFromSpace, partsFromSpace } from "./aloft.js";
import { HOME_DIALS } from "./dials.js";
import { LINES } from "./lines.js";
import { nextUp } from "./nextUp.js";
import { salesPart, withSale, withSaleTo } from "./sales.js";
import { spaceLine } from "./spaceLine.js";

const OWNERS = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const DAY = "2030-03-01", ME = "Zed Smith", when = { date: DAY, round: 3 };
const plots = (...what) => what.map((one, at) => ({ at, what: one, since: "2028-01-01", on: "2028-02-01" }));
const world = ({ people = 600, builds = ["homes", "lab", "mine"], trades = true, place = "moon", found = [] } = {}) => ({
  person: { name: ME, home: "France", stats: [...yourStatRows(), { key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e9 } }, character: { settings: { fortuneStat: "fortune" } },
  regionOwnershipOverrides: OWNERS,
  hisSpace: { on: DAY, age: { on: DAY, tree: { found: ["Orbital Dock", "Orbital Works", "Domes", "Fusion Engine", ...found].map((name) => ({ name, on: "2027-01-01" })) },
    colonies: [{ id: "colony-1", name: "Dust", place, people, since: "2028-01-01", plots: plots(...builds) }],
    fleets: [{ id: "fleet-1", name: "Red Sails", ships: { freighter: 4 }, at: "earth", ...(trades ? { order: { do: "trade", from: "earth", to: "moon", on: "2029-01-01" }, round: 12, trips: 5 } : {}) }] } },
});
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const sold = (from, country, what = "medicine") => ok(withSale(from, ME, { country, what }, when));

test("medicine comes from the laboratories in his colonies, once a Freighter lands to bring it, and more as they grow", () => {
  const small = comes(world(), "medicine", DAY), grown = comes(world({ people: 60000 }), "medicine", DAY); assert.ok(small > 0); assert.ok(grown > small * 5, `${small} and ${grown}`);
  assert.equal(comes(world({ trades: false }), "medicine", DAY), 0); assert.equal(comes(world({ builds: ["homes", "mine"] }), "medicine", DAY), 0);
  assert.equal(fromColonies(world({ place: "p:tau-ceti:1" }), DAY).medicine, 0, "not from another star");
  assert.match(withSale({ ...world(), hisSpace: { on: DAY, age: { on: DAY } } }, ME, { country: "Portugal", what: "medicine" }, when).problem, /Orbital Works/);
});

test("a country he sells it to has better hospitals and needs him; it is shared among all who buy, and stops when he does", () => {
  const start = world({ people: 60000 }), one = sold(start, "Portugal"), two = sold(one, "Spain");
  assert.deepEqual(partsFromSpace(start, "Portugal", DAY), {}); assert.equal(fromSpaceSaid(start, "Portugal", DAY), null);
  const alone = partsFromSpace(one, "Portugal", DAY).services, shared = partsFromSpace(two, "Portugal", DAY).services; assert.ok(alone > shared && shared > 0 && alone < HOME_DIALS.medicine.services); assert.equal(partsFromSpace(two, "Spain", DAY).services, shared);
  assert.equal(needsFromSpace(one, "Portugal", DAY)[0].what, "Their hospitals run on your medicine"); assert.match(withSale(one, ME, { country: "Portugal", what: "medicine" }, when).problem, /medicine already/);
  const none = ok(withSaleTo(one, one.hisSpace.age.sells[0].id, "", when)); assert.deepEqual(partsFromSpace(none, "Portugal", DAY), {});
});

test("metal his colonies dig beyond what they use lowers prices where he sells it, with no ship of his at the asteroids", () => {
  const start = world({ people: 5000, builds: ["mine", "mine", "mine", "works", "works", "works", "mine", "mine", "mine"], found: ["Asteroid Mines"] }), one = sold(start, "Portugal", "metal"), { trade, prices } = partsFromSpace(one, "Portugal", DAY);
  assert.ok(trade > 0 && prices > 0 && prices < HOME_DIALS.metal.prices); assert.equal(fromSpaceSaid(one, "Portugal", DAY).all[0].name, "Metal");
  assert.equal(fromColonies(world({ builds: ["homes"] }), DAY).metal, 0, "never less than none");
  assert.deepEqual(HOME_DIALS.digs, LINES.find(({ key }) => key === "building").from, "the same districts as the line");
});

test("the country's card has a row that says what comes from him and what it does", () => {
  const one = sold(world({ people: 60000 }), "Portugal"), said = fromSpaceSaid(one, "Portugal", DAY); assert.match(said.say, /^Medicine: hospitals and schools \+\d/);
  const row = (now) => countryView2(now, "Portugal", { date: DAY })?.rows.find(({ key }) => key === "space");
  assert.deepEqual(row(one), { change: "", key: "space", name: "From you in space", ...said }); assert.equal(row(world()), undefined);
});

test("what he needs next leads to it: a laboratory first, then a country to sell to, then nothing", () => {
  const says = (now) => nextUp(now, ME, DAY, 40).find(({ key }) => key.startsWith("medicine"));
  assert.match(says(world({ builds: ["homes"] })).words, /^Build a laboratory at Dust/); assert.deepEqual(says(world()).go, { star: "sun", form: "medicine" }); assert.equal(says(sold(world(), "Portugal")), undefined);
});

test("the AI is told nothing of it, and a skip in bits comes to the same as in one", () => {
  const start = world(), one = sold(start, "Portugal"), line = spaceLine(start, ME, { date: DAY }); assert.ok(line); assert.equal(spaceLine(one, ME, { date: DAY }), line);
  const end = addGameDays(DAY, 400), half = addGameDays(DAY, 133), whole = settleSpace(one, ME, DAY, end).world, bits = settleSpace(settleSpace(one, ME, DAY, half).world, ME, half, end).world;
  assert.deepEqual(partsFromSpace(bits, "Portugal", end), partsFromSpace(whole, "Portugal", end)); assert.ok(partsFromSpace(whole, "Portugal", end).services > 0);
});

test("what countries pay for power goes up with a find from that day on, and not only once the game is opened again", () => {
  const sells = [{ id: "sale-1", country: "Portugal", what: "power", many: 2, since: "2029-01-01", on: "2029-03-01" }], at = (steps) => ({ hisSpace: { on: DAY, age: { on: DAY, sells, tree: { found: [], steps } } } });
  const month = (steps) => salesPart.month(at(steps), DAY)[0].amount, was = month({}), more = month({ Energy: { n: 3, on: DAY, did: { sunPower: 3 }, last: "sunPower" } });
  assert.ok(was > 0 && more > was, `${was} and ${more}`); assert.equal(month({}), was);
});

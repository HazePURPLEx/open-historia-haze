/*! Open Historia — what he still needs before he can go somewhere in space himself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { STARS, worldsRound } from "./stars.js";
import { stepNow, toGo } from "./toGo.js";
import { withResearch } from "./tree.js";

const DAY = "2016-01-04", ME = "Zed Smith", when = { date: DAY, round: 1 };
const world = ({ found = [], ...hisSpace } = {}) => ({ person: { name: ME, home: "United Kingdom", at: "Leeds", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 0 } }, character: { settings: { fortuneStat: "fortune" }, builds: [], identities: [], businesses: [] }, regionOwnershipOverrides: {}, wars: [], hisSpace: { on: DAY, ...hisSpace, age: { credits: 0 / 1000, on: DAY, tree: { found: found.map((name) => ({ name, on: "2015-01-01" })) }, ...hisSpace.age } } });
const names = (steps) => steps.map((one) => one.tech || one.key);

test("a new player: two finds, a launch site and a ship, and the first find to press", () => {
  const steps = toGo(world(), ME, "mars", DAY);
  assert.deepEqual(names(steps), ["Life Support", "Rocketry", "site", "ship"]);
  assert.equal(stepNow(steps), steps[0]);
  assert.ok(steps[0].days > 0);
});

test("a find under way is waited for, and the button is for the next one that can be begun", () => {
  const { world: next, problem } = withResearch(world(), "Life Support", when); assert.equal(problem, undefined);
  const steps = toGo(next, ME, "mars", DAY);
  assert.equal(steps[0].going, true);
  assert.equal(stepNow(steps).tech, "Rocketry");
  const both = toGo(withResearch(next, "Rocketry", when).world, ME, "mars", DAY);
  assert.deepEqual(both.map((one) => Boolean(one.going)), [true, true, false, false]);
  assert.equal(stepNow(both), null);
});

test("what he has is left out, and the site comes before the ship", () => {
  const steps = toGo(world({ found: ["Life Support", "Rocketry"] }), ME, "moon", DAY);
  assert.deepEqual(names(steps), ["site", "ship"]);
  assert.equal(stepNow(steps).key, "site");
});

test("another star asks for an engine that gets there as well", () => {
  const steps = toGo(world({ found: ["Life Support", "Rocketry"] }), ME, worldsRound(STARS.find((one) => worldsRound(one.key).length).key)[0].key, DAY);
  assert.deepEqual(names(steps), ["site", "ship", "Antimatter Engine"]);
});

test("no list on the Earth, in Dev mode, or with a ship of his", () => {
  assert.equal(toGo(world(), ME, "orbit", DAY), null);
  assert.equal(toGo({ ...world(), devMode: { on: true } }, ME, "mars", DAY), null);
  assert.equal(toGo(world({ age: { fleets: [{ id: "fleet-1", name: "Red Sails", ships: { cruiser: 1 }, at: "earth" }] } }), ME, "mars", DAY), null);
});

test("with the rule for ships of one's own off, a ship is all there is to get", () => {
  assert.deepEqual(names(toGo({ ...world(), builtInRules: { "n-own-ship-needs": "" } }, ME, "mars", DAY)), ["ship"]);
});

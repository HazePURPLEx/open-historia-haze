// Whoever comes for something of his: on the map with its ships and its day, once, and time stops the day before while he can still answer.
import assert from "node:assert/strict";
import test from "node:test";
import { dueStop, DUE } from "../../dueStops.js";
import { withRule } from "../../rules/builtIn.js";
import { fleetsOfOthers } from "../map/others.js";
import { comingTo } from "./coming.js";
import { withOwners } from "./books.js";

const DAY = "2040-02-01", COMES = { id: "quarrel-1", by: "country:China", place: "moon", land: "shackleton", name: "Halley", how: "comes", why: "kind", good: "ice", since: DAY, due: "2040-08-01", leaves: "2040-07-29", price: 2e9, ships: { cruiser: 4 } };
const world = (shared = {}, fleets = [{ id: "fleet-1-cn", name: "First Fleet", ships: { cruiser: 4, freighter: 1 }, at: "earth", since: DAY }]) => {
  const made = withOwners({ person: { name: "Rowan Vale" }, hisSpace: { on: DAY, bases: [], age: { on: DAY } } }, { refs: ["country:China"], date: DAY, seed: "q", rivals: true }), china = made.spaceOwners["country:China"];
  return { ...made, spaceShared: { ...made.spaceShared, ...shared }, spaceOwners: { ...made.spaceOwners, "country:China": { ...china, space: { ...china.space, age: { ...china.space.age, on: DAY, fleets } } } } };
};
const comes = world({ quarrels: [COMES] });

test("whoever comes for a land waits at the Earth, sets out on its day, and is gone from the map once it is there", () => {
  const [before] = comingTo(comes, DAY); assert.deepEqual([before.name, before.owner, before.from, before.to, before.flying, before.left], ["Warships of China", "China", "earth", "moon", false, "2040-07-29"]);
  assert.equal(comingTo(comes, "2040-07-30")[0].flying, true); assert.ok(comingTo(comes, "2040-07-30")[0].engine); assert.deepEqual(comingTo(comes, "2040-08-01"), []);
});
test("its warships are drawn once, and the rest of their fleet stays where it was", () => {
  const all = fleetsOfOthers(comes, DAY); assert.deepEqual(all.map(({ id, ships }) => [id, ships]), [["quarrel-1", { cruiser: 4 }], ["fleet-1-cn", { freighter: 1 }]]);
  assert.deepEqual(fleetsOfOthers(world(), DAY).map(({ ships }) => ships), [{ cruiser: 4, freighter: 1 }]);
});
test("somebody who only asks sends nobody, and nothing falls due", () => { const asks = world({ quarrels: [{ ...COMES, how: "asks", ships: undefined }] }); assert.deepEqual(comingTo(asks, DAY), []); assert.equal(dueStop(asks, { from: DAY }), null); });
test("a house of the Hurn and Ruzhan come from their own homes", () => {
  const all = comingTo(world({ quarrels: [{ id: "quarrel-1", by: "other:hurn", house: "orrun", how: "tribute", place: "proxima-b", name: "Hope", since: DAY, due: "2041-02-01", price: 1e9, ships: { cruiser: 9 } }], loans: [{ id: "loan-1", of: "you", back: 1e9, since: DAY, due: "2040-01-01", comes: "2040-07-01", place: "proxima-b", ships: { cruiser: 3 } }] }), DAY);
  assert.equal(all.length, 2); assert.ok(all.every(({ from, flying }) => from && from !== "earth" && flying)); assert.deepEqual([all[1].name, all[1].left], ["Ruzhan", "2040-01-01"]);
});
test("time stops the day before they are there, and the day before a loan is late, unless the rule is taken out", () => {
  const stop = dueStop(comes, { from: DAY }); assert.deepEqual([stop.date, stop.name, stop.go], ["2040-07-31", "Warships of China, tomorrow at the Moon", { space: { place: "orbit", form: "choices" } }]); assert.equal(dueStop(comes, { from: "2040-07-31" }), null);
  const loan = { id: "loan-1", of: "you", back: 1.1e9, since: DAY, due: "2041-02-01" }; assert.equal(dueStop(world({ loans: [loan] }), { from: DAY }).date, "2041-01-31"); assert.equal(dueStop(world({ loans: [{ ...loan, due: "9999-01-01" }] }), { from: DAY }), null);
  assert.equal(dueStop({ ...comes, builtInRules: withRule({}, DUE, "") }, { from: DAY }), null);
});

// What is being worked on in space and on the Earth's new lines, for the one page of research.
import assert from "node:assert/strict";
import test from "node:test";
import { findsUnderWay } from "./underWay.js";

const DAY = "2040-01-01", world = (tree) => ({ person: { name: "Rowan Vale", stats: [], values: {} }, hisSpace: { on: DAY, bases: [], age: { on: DAY, tree } } });
test("what is under way is there with its side and its days, and what is put aside or found isn't", () => {
  const all = findsUnderWay(world({ funding: "standard", going: [{ name: "Rocketry", done: 40 }, { name: "Life Support", done: 10, rests: true }], found: [{ name: "Small Satellites", on: "2039-01-01" }] }), "Rowan Vale", DAY);
  assert.deepEqual(all.map(({ name, side }) => [name, side]), [["Rocketry", "space"]]); assert.ok(all[0].days > 0);
});
test("with nothing spent on it there is no day, and with nothing under way there is nothing", () => {
  assert.equal(findsUnderWay(world({ funding: "paused", going: [{ name: "Rocketry", done: 40 }] }), "Rowan Vale", DAY)[0].days, null); assert.deepEqual(findsUnderWay(world({}), "Rowan Vale", DAY), []); assert.deepEqual(findsUnderWay(null, "", DAY), []);
});

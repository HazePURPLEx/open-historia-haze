import assert from "node:assert/strict";
import { test } from "node:test";
import { hasUpThere, isUpThere, upThere } from "./upThere.js";

const DATE = "2041-01-27", bare = { id: "local:a:1", born: "2000-03-01", who: "her", from: "Ares", since: "2040-01-01", wants: "home", loyal: 60, came: 50, good: "speed" };
const world = (names, more = {}) => ({ hisSpace: { age: { on: DATE, names, fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: 1 }, at: "earth", since: DATE, lead: "local:a:1" }, ...(more.fleets || [])], ...more.age } } });

test("whoever leads a fleet and whoever works aboard are on one list, each with what they do", () => {
  const all = upThere(world([{ ...bare, name: "Ama Boateng", renown: 10 }, { ...bare, id: "local:a:2", name: "Leo Marsh", renown: 40 }, { ...bare, id: "local:a:3", name: "Ida Kern", crew: { ship: "", job: "gunner", skill: 50, hurt: 0, pay: 1000, likes: ["won", "cargo"], hates: "fled" } }]));
  assert.deepEqual(all.map(({ name, page }) => [name, page]), [["Leo Marsh", "people"], ["Ama Boateng", "people"], ["Ida Kern", "crew"]]);
  assert.match(all[1].does, /First Fleet/); assert.equal(all[0].does, "Waiting for something to do"); assert.match(all[2].does, /without a ship/);
});
test("somebody is found by name, and who has left is not", () => {
  const now = world([{ ...bare, name: "Ama Boateng" }, { ...bare, id: "local:a:2", name: "Leo Marsh", left: { on: DATE, how: "retired", fleet: "" } }]);
  assert.equal(isUpThere(now, "ama boateng").id, "local:a:1"); assert.equal(isUpThere(now, "Leo Marsh"), null);
});
test("there is no page for it while nobody is up there and no fleet waits for somebody", () => {
  assert.equal(hasUpThere({}), false); assert.deepEqual(upThere({}), []);
  assert.equal(hasUpThere({ hisSpace: { age: { on: DATE } } }), false);
  assert.equal(hasUpThere({ hisSpace: { age: { on: DATE, fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: 1 }, at: "earth", since: DATE }] } } }), true);
});

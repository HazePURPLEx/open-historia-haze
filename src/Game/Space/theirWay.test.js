/*! Open Historia — where one of his fleets is looked at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createSeen, flightOf, roadFrom, whereFleet } from "./theirWay.js";

const on = "2026-06-11", leg = (from, to) => ({ from, to, left: "2026-06-01", due: "2026-12-01", engine: "warp1" });
const world = { hisSpace: { on, craft: [], bases: [], age: { fleets: [["home", "earth"], ["far", "p:proxima-centauri:1"], ["mars", "earth", leg("earth", "mars")], ["star", "earth", leg("earth", "p:tau-ceti:1")], ["region", "earth", leg("earth", "p:r240-4:1")]].map(([id, at, way]) => ({ id, name: id, colour: "gold", ships: { cruiser: 1 }, at, ...(way ? { leg: way } : {}) })) } } };

test("a fleet is looked at close to the world it is at, or from as far off as shows its road", () => {
  assert.deepEqual(whereFleet(world, "home", on), { level: 1, star: "sun", place: "orbit" });
  assert.deepEqual(whereFleet(world, "far", on), { level: 1, star: "proxima-centauri", place: "p:proxima-centauri:1" });
  assert.deepEqual(whereFleet(world, "mars", on), { level: 2, star: "sun" });
  assert.deepEqual(whereFleet(world, "star", on), { level: 3, star: "sun" });
  assert.deepEqual(whereFleet(world, "region", on), { level: 4, star: "sun" });
  assert.deepEqual(whereFleet(world, "nobody", on), {});
});
test("the road of a flight is its own leg, and one that stays has none", () => {
  assert.equal(flightOf(world, "home", on), null);
  assert.deepEqual(flightOf(world, "mars", on), { from: "earth", to: "mars", engine: "warp1", leaves: "2026-06-01", arrives: "2026-12-01", leavesSaid: "Today", arrivesSaid: "1 December 2026" });
});
test("the button that shows a road is told when the map has gone out to it, and when it is back", () => {
  const seen = createSeen(); let told = 0; const off = seen.on(() => { told += 1; });
  seen.set("2:sun"); seen.set("2:sun"); assert.deepEqual([seen.now(), told], ["2:sun", 1]); seen.set(""); assert.deepEqual([seen.now(), told], ["", 2]); off(); seen.set("3:sun"); assert.equal(told, 2);
  assert.deepEqual([roadFrom("earth", "mars"), roadFrom("earth", "p:tau-ceti:1"), roadFrom("earth", "p:r240-4:1")], [{ level: 2, star: "sun" }, { level: 3, star: "sun" }, { level: 4, star: "sun" }]);
});

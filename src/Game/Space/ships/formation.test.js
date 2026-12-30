/*! Open Historia — how a fleet flies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { planetAt } from "../../../runtime/space/orbits.js";
import { fewOf, inFormation, onRoad, seatOn, shareOn, wayOf } from "./formation.js";

const big = { flagship: 1, cruiser: 40, scout: 9, ark: 12, builder: 7, freighter: 30 };
test("no two ships of a fleet stand on one another, however many and of whatever kinds", () => {
  for (const ships of [big, { cruiser: 20 }, { scout: 6, ark: 5 }, { freighter: 8 }, { builder: 5, freighter: 3 }]) {
    const all = inFormation(ships);
    for (const [n, a] of all.entries()) for (const b of all.slice(n + 1)) assert.ok(Math.hypot((a.along - b.along) * 0.7, a.side - b.side, a.high - b.high) > 0.45, `${a.kind} ${b.kind}`);
  }
});
test("all of a small fleet is seen, one of its ships leads it, and the flagship does where it is there", () => {
  assert.equal(inFormation({ scout: 2, ark: 1 }).length, 3);
  for (const ships of [{ ark: 2 }, { freighter: 1 }, { cruiser: 3 }, big]) { const [first] = inFormation(ships); assert.deepEqual([first.along, first.side, first.high], [0, 0, 0]); }
  assert.equal(inFormation(big)[0].kind, "flagship");
  assert.deepEqual(inFormation({}), []);
});
test("from far off three stand for it", () => {
  assert.deepEqual(fewOf(big).map((one) => one.kind), ["flagship", "cruiser", "cruiser"]);
  assert.deepEqual(fewOf({ scout: 1 }).map((one) => one.kind), ["scout"]);
});
test("what flies to the right is on the right, and away from him is higher up", () => {
  assert.ok(seatOn({ along: 1, side: 0, high: 0 }, 0, 35).x > 0.99);
  assert.ok(seatOn({ along: 1, side: 0, high: 0 }, 90, 35).y < 0);
});
test("a road goes from one planet to the other, with every engine", () => {
  for (const engine of ["rocket", "nuclear", "fusion", "torch"]) {
    const leg = { from: "earth", to: "mars", left: "2024-03-01", due: engine === "torch" ? "2024-03-05" : "2024-10-01", engine }, way = wayOf(leg), a = way(0), b = way(1), p = planetAt("earth", leg.left), q = planetAt("mars", leg.due);
    assert.ok(Math.hypot(a.x - p.x, a.y - p.y) < 0.02 && Math.hypot(b.x - q.x, b.y - q.y) < 0.02, engine);
  }
  assert.equal(onRoad({ from: "earth", to: "moon" }), false);
  assert.ok(Math.hypot(...Object.values(wayOf({ from: "earth", to: "p:tau-ceti:2", left: "2030-01-01", due: "2031-01-01", engine: "warp1" })(1))) > 50);
});
test("how far it has come: nothing before it leaves, the same as his record on the way, and one fetched on goes on from where it was", () => {
  const leg = { from: "earth", to: "mars", left: "2024-03-01", due: "2024-03-11", engine: "torch" };
  assert.equal(shareOn(leg, "2024-02-28"), null); assert.equal(shareOn(leg, "2024-03-11"), null);
  assert.equal(shareOn(leg, "2024-03-06"), 0.5);
  assert.equal(shareOn({ ...leg, on: "2024-03-06", had: 0.8 }, "2024-03-06"), 0.8);
});
test("a road from or to somewhere nobody knows is no road, and nothing breaks", () => {
  const leg = { left: "2024-03-01", due: "2024-03-11", engine: "torch" };
  for (const ends of [{ from: "earth", to: "nowhere" }, { from: "sun", to: "mars" }, { from: "sun", to: "p:tau-ceti:2" }]) assert.equal(wayOf({ ...leg, ...ends }), null);
  assert.ok(wayOf({ ...leg, from: "sun", to: "mars", by: [1, 0] })(0.5));
});

/*! Open Historia — everything that flies, over the one zoom © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { moonPlace } from "../../../runtime/space/age/stars.js";
import { planetAt } from "../../../runtime/space/orbits.js";
import { NEAR_STARS, REACH, THE_SUN } from "./levels.js";
import { outOf } from "./levels.js";
import { cut, roadOver, together, toRim, whereIn } from "./shipsOn.js";

const sun = THE_SUN, near = (a, b, by) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < by, `${JSON.stringify(a)} is not at ${JSON.stringify(b)}`);
const ground = (key, date) => { const at = planetAt(key, date), out = outOf(at.r); return { x: sun.x + out * Math.cos(at.angle), y: sun.y + out * Math.sin(at.angle) }; };
const spot = (key) => ({ sun, earth: ground("earth", "2026-06-11"), moon: { x: sun.x + 0.013, y: sun.y }, "p:tau-ceti:1": NEAR_STARS.find((one) => one.key === "tau-ceti") })[key] || null;

test("a road among the planets begins where the one is on the day it leaves, and ends where the other is on the day it is there", () => {
  for (const engine of ["torch", "fusion", "rocket"]) {
    const way = roadOver({ from: "earth", to: "mars", engine, leaves: "2026-06-11", arrives: "2026-12-01" }, { spot, sun });
    near(way(0), ground("earth", "2026-06-11"), REACH * 0.02); near(way(1), ground("mars", "2026-12-01"), REACH * 0.2);
    for (let n = 0; n <= 20; n += 1) assert.ok(Math.hypot(way(n / 20).x - sun.x, way(n / 20).y - sun.y) < REACH * 1.2);
  }
});
test("a road to a star runs straight from the world it left to that star, and there is none to a star that isn't in the picture", () => {
  const trip = { from: "earth", to: "p:tau-ceti:1", engine: "warp1", leaves: "2026-01-01", arrives: "2026-12-01" }, way = roadOver(trip, { spot, sun }), a = spot("earth"), b = spot("p:tau-ceti:1");
  near(way(0), a, 1e-9); near(way(1), b, 1e-9); near(way(0.5), { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, 1e-9);
  assert.equal(roadOver({ ...trip, to: "p:sirius:1" }, { spot, sun }), null);
});
test("the way to the Moon is between the Earth and the Moon, wherever the zoom has them", () => {
  const way = roadOver({ from: "orbit", to: "moon", engine: "rocket", leaves: "2026-06-10", arrives: "2026-06-13", craft: true }, { spot, sun });
  near(way(0), spot("earth"), 1e-9); near(way(1), spot("moon"), 1e-9);
});
test("a line is cut to the window, and one that misses it is not drawn", () => {
  const box = [0, 0, 100, 100];
  assert.deepEqual(cut({ x: -1e7, y: 50 }, { x: 1e7, y: 50 }, box).map(({ x, y }) => [Math.round(x), y]), [[0, 50], [100, 50]]);
  assert.equal(cut({ x: -10, y: -10 }, { x: 200, y: -10 }, box), null); assert.equal(cut({ x: -50, y: 60 }, { x: 40, y: 250 }, box), null);
});
test("fleets too close together to be told apart are one", () => {
  const groups = together([{ x: 0, y: 0, id: 1 }, { x: 10, y: 5, id: 2 }, { x: 80, y: 0, id: 3 }]);
  assert.deepEqual(groups.map(({ all }) => all.map((one) => one.id)), [[1, 2], [3]]);
});

test("a superweapon under way from one star to another has a road there, the Sun among them", () => {
  const stars = { [moonPlace("sun")]: sun, [moonPlace("tau-ceti")]: NEAR_STARS.find((one) => one.key === "tau-ceti") }, days = { engine: "warp1", leaves: "2070-01-01", arrives: "2070-06-01" };
  const way = roadOver({ from: moonPlace("sun"), to: moonPlace("tau-ceti"), ...days }, { spot: (key) => stars[key] || null, sun }); near(way(0), sun, 1e-6); near(way(1), stars[moonPlace("tau-ceti")], 1e-6);
  const back = roadOver({ from: moonPlace("tau-ceti"), to: moonPlace("sun"), ...days }, { spot: (key) => stars[key] || null, sun }); near(back(1), sun, 1e-6);
});
test("a fleet at rest is found by its ship on the map and not by its name, so that its card stands beside it", () => {
  const hits = [{ box: [90, 40, 160, 56], what: { fleet: "a" } }, { x: 80, y: 50, r: 15, what: { fleet: "a" } }, { box: [1, 1, 9, 9], what: { fleets: ["b", "c"] } }, { x: 5, y: 6, r: 15, what: { fleets: ["b", "c"] } }];
  assert.deepEqual(whereIn(hits, "a"), { x: 80, y: 50, r: 15, ships: null }); assert.deepEqual(whereIn(hits, "c"), { x: 5, y: 6, r: 15, ships: null }); assert.equal(whereIn(hits, "d"), null);
});
test("his own ship behind a world is at its edge, on the side it is on, and nowhere jumps there", () => {
  for (let turn = 0; turn < 6.28; turn += 0.1) for (const far of [0.01, 0.4, 0.99]) { const at = toRim(Math.cos(turn) * far, Math.sin(turn) * far, 1); near(at, { x: Math.cos(turn), y: Math.sin(turn) }, 1e-9); }
  assert.deepEqual(toRim(3, 4, 5), { x: 3, y: 4 }); assert.deepEqual(toRim(6, 8, 5), { x: 6, y: 8 }); assert.deepEqual(toRim(0, 0, 5), { x: 0, y: -5 });
});

/*! Open Historia — the boats of the Liss: do they drive as they should © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { createHull, CRUISE, ROUNDS, RUSH } from "./hull.js";
import { createWaterline, cutAt } from "./waterline.js";
import { harbourOf, createWaters, waveAt } from "./waters.js";

const drive = (hull, seconds, held, each = () => {}) => { for (let n = 0; n < seconds * 60; n += 1) { hull.step(1 / 60, held); each(hull.it); } return hull.it; };
const CANAL = { at: -2, x0: -14.1, z0: -1070, x1: 14.1, z1: -58 }, waters = createWaters({ height: (x) => (x > 100 ? (x - 100) * 0.2 - 45 : -66), sea: -40, canals: [CANAL] });

test("it gathers way slowly, cruises, and rises on its blades when it rushes", () => { const hull = createHull({ x: 0, z: 0 }), early = drive(hull, 1, { ahead: true }).ahead; assert.ok(early > 1.5 && early < 5, `after a second ${early}`); const cruise = drive(hull, 14, { ahead: true }).ahead; assert.ok(cruise > CRUISE * 0.8 && cruise <= CRUISE, `${cruise}`); assert.ok(hull.it.lift < 0.05); drive(hull, 14, { ahead: true, fast: true }); assert.ok(hull.it.ahead > RUSH * 0.82 && hull.it.ahead <= RUSH, `${hull.it.ahead}`); assert.ok(hull.it.lift > 0.95 && hull.it.y > 0.45); assert.ok(hull.it.z < -300 && Math.abs(hull.it.x) < 0.01); });
test("left alone it glides on and comes to rest", () => { const hull = createHull({ x: 0, z: 0 }); drive(hull, 10, { ahead: true }); const from = hull.it.z; drive(hull, 2, {}); assert.ok(hull.it.ahead > 4, "it has weight"); drive(hull, 30, {}); assert.ok(Math.abs(hull.it.ahead) < 0.05, `${hull.it.ahead}`); assert.ok(from - hull.it.z > 20); });
test("right is right, it leans into the turn, and astern the wheel works the other way", () => { const hull = createHull({ x: 0, z: 0 }); drive(hull, 6, { ahead: true }); drive(hull, 1.4, { ahead: true, right: true }); assert.ok(hull.it.turn > 0.5 && hull.it.x > 1); assert.ok(hull.it.lean < -0.05, "its right side goes down"); const other = createHull({ x: 0, z: 0 }); drive(other, 3, { back: true }); drive(other, 1.5, { back: true, right: true }); assert.ok(other.it.turn < 0 && other.it.z > 3); });
test("the walls of the canal hold it, at any speed and from any side, and it never sticks", () => {
  for (const turn of [0.2, 0.9, Math.PI / 2, 2.2, -0.7, -2.4]) for (const fast of [false, true]) { const hull = createHull({ x: 0, z: -400, turn, level: -2, clear: (x, z, r) => waters.clear(CANAL, x, z, r) }); let out = 0; drive(hull, 12, { ahead: true, fast }, (it) => { for (const [on, r] of ROUNDS) out = Math.max(out, Math.abs(it.x + Math.sin(it.turn) * on) + r - 14.1); }); assert.ok(out < 0.45, `${turn}: ${out} m in the wall`); drive(hull, 3, {}); const at = { ...hull.it }; drive(hull, 5, { back: true }); assert.ok(Math.hypot(hull.it.x - at.x, hull.it.z - at.z) > 3, `${turn}: it comes away again`); }
});
test("a shore stops it before it runs dry, and a blow is felt", () => { const hull = createHull({ x: 60, z: 0, turn: Math.PI / 2, level: -40, clear: (x, z, r) => waters.clear(null, x, z, r) }); let knock = 0; drive(hull, 12, { ahead: true, fast: true }, (it) => { knock = Math.max(knock, it.knock); }); assert.ok(hull.it.x < 121, `${hull.it.x}`); assert.ok(knock > 5); });
test("which water it is on, and that the waves are the sea's own", () => { assert.equal(waters.of(3, -2, -500), CANAL); assert.equal(waters.of(3, -40, -500), null); assert.equal(waters.level(null), -40); assert.ok(Math.abs(waveAt(10, 20, 3)) <= 0.09); });

test("what stands in the sea stops a boat where it is cut by the water, and not what hangs over it", () => {
  // (A box 4 m wide and 10 m high, as a net.)
  const at = [], box = (y0, y1, w) => { const c = [[-w, -w], [w, -w], [w, w], [-w, w]]; for (let n = 0; n < 4; n += 1) { const [a, b] = [c[n], c[(n + 1) % 4]]; at.push([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y0, a[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); } }; box(-5, 5, 2);
  const net = (list) => ({ attributes: { position: { count: list.length, getX: (n) => list[n][0], getY: (n) => list[n][1], getZ: (n) => list[n][2] } }, boundingBox: { min: { y: Math.min(...list.map((p) => p[1])) }, max: { y: Math.max(...list.map((p) => p[1])) } } }), g = net(at);
  assert.equal(cutAt(g, 0.3).length / 4, 8, "two triangles a side");
  const rows = new Float32Array([20, 0, 0, Math.PI / 2, 1, 1, 0, 0, 1, 0, /* the same high over the water */ 40, 12, 0, 0, 1, 1, 0, 0, 1, 0]), line = createWaterline({ standing: (x, z, r, tell) => tell("a", "box", rows), shape: () => g, level: 0 }); line.asks(0, 0); assert.ok(line.step(1000));
  const to = line.clear(17.5, 0, 1.2); assert.ok(Math.abs(to.x - 16.8) < 1e-6 && Math.abs(to.z) < 1e-6, JSON.stringify(to)); assert.deepEqual(line.clear(37.5, 0, 1.2), { x: 37.5, z: 0 }); assert.ok(Math.abs(line.seen(10, 0.1, 30, 0.1) - 0.4) < 1e-6);
  line.asks(1000, 0); assert.deepEqual(line.clear(17.5, 0, 1.2), { x: 17.5, z: 0 }, "far away it is forgotten");
});

test("an island that says nothing of boats still has one: in deep water by the landing, within a step of dry ground, with open sea before it", () => {
  // (A round island: dry to 40 m from its middle, then slowly down to 9 m.)
  const height = (x, z) => 1 - Math.max(0, Math.hypot(x, z) - 40) * 0.12, got = harbourOf({ height, sea: 0, door: [0, 38], things: [[6, 56, 4]] }); const [x, z] = got.berth.at, far = Math.hypot(x, z);
  assert.ok(height(x, z) < -0.6 && height(...got.stand) > -0.4 && Math.hypot(got.stand[0] - x, got.stand[1] - z) < 8, JSON.stringify(got)); assert.ok(Math.hypot(x, z - 38) < 24 && Math.hypot(x - 6, z - 56) > 5.8); assert.ok(Math.hypot(...got.port.at) > far + 100);
  const [px, pz] = got.port.at; assert.ok(Math.sin(got.port.turn) * (x - px) - Math.cos(got.port.turn) * (z - pz) > 0.99 * Math.hypot(x - px, z - pz), "it comes in towards it"); assert.equal(harbourOf({ height: () => 5, sea: 0, door: [0, 0] }), null);
});

import assert from "node:assert/strict";
import test from "node:test";
import { createWalker } from "../walk/walker.js";
import { ROW } from "./spread.js";
import { along, wall } from "./solids.js";
import { createStops } from "./stops.js";

const land = { towns: { say: null }, besides: () => -100, height: () => 0 }, at = (x, z, turn = 0, wide = 1) => { const row = new Array(ROW).fill(0); row[0] = x; row[2] = z; row[3] = turn; row[4] = wide; row[5] = 3; return row; };
const cityOf = (kit, rows) => { const stops = createStops(land, (name) => kit[name] || 0); stops.add("here", Object.entries(rows).map(([name, list]) => [name, new Float32Array(list.flat())])); return stops; };
const goes = (solid, x, z, turn, { seconds = 3, dt = 1 / 60 } = {}) => { const walker = createWalker({ x, z, turn, solid, ground: () => 0 }); for (let t = 0; t < seconds; t += dt) walker.step(dt, { ahead: true, fast: true }); return walker.me; };

test("a wall stops him, also at a run and with few pictures, and he slides along it", () => {
  const solid = cityOf({ pane: [wall(-5, -0.05, 5, 0.05)] }, { pane: [at(0, 0)] }); for (const dt of [1 / 60, 0.1]) { assert.ok(goes(solid, 0, 3, 0, { dt }).z > 0.3); const me = goes(solid, -2, 3, 0.7, { seconds: 1.4, dt }); assert.ok(me.z > 0.3 && me.x > 0.5, `${me.x}, ${me.z}`); }
});
test("a door is open, and a shape that is turned and wider has its walls where it stands", () => {
  const front = [wall(-5, -0.1, -0.7, 0.1), wall(0.7, -0.1, 5, 0.1)]; assert.ok(goes(cityOf({ front }, { front: [at(0, 0)] }), 0, 3, 0).z < -3); const turned = cityOf({ front }, { front: [at(10, 0, Math.PI / 2, 1.2)] }); assert.ok(goes(turned, 7, 0, Math.PI / 2).x > 13); assert.ok(goes(turned, 7, 3, Math.PI / 2).x < 9.7);
});
test("nobody is caught where two things come together", () => {
  const solid = cityOf({ wedge: [along([-3, -3], [-0.2, 0], 0.4), along([3, -3], [0.2, 0], 0.4)] }, { wedge: [at(0, 0)] });
  for (let k = 0; k < 24; k += 1) { const a = (k / 24) * Math.PI * 2, me = goes(solid, Math.sin(a) * 5, -Math.cos(a) * 5, a + Math.PI); const far = Array.from({ length: 16 }, (_, n) => { const walker = createWalker({ x: me.x, z: me.z, turn: (n * Math.PI) / 8, solid, ground: () => 0 }); for (let t = 0; t < 2; t += 1 / 60) walker.step(1 / 60, { ahead: true }); return Math.hypot(walker.me.x - me.x, walker.me.z - me.z); }); assert.ok(Math.max(...far) > 1.5, `${me.x}, ${me.z}`); }
});
test("a ship on its pad stops him as wide as it is where he meets it, and one that comes down pushes him out from under it and is gone again", async () => {
  const { shipShapes } = await import("./kitShips.js"), { createShips } = await import("./ships.js"), kit = Object.fromEntries(Object.entries(shipShapes()).map(([name, one]) => [name, one[3]])), ray = at(0, 0, 0, 1.7); ray[1] = 0.9; ray[5] = 1.7;
  const solid = cityOf(kit, { ray: [ray] }); assert.ok(goes(solid, 0, -9, Math.PI).z < -4, "its body"); assert.ok(goes(solid, 12, 2, -Math.PI / 2).x > 8, "its wing"); const close = goes(solid, 6.5, -9, Math.PI).z; assert.ok(close > -1.2 && close < 0, `up to the wing beside its nose: ${close}`);
  const say = { ship: true, shape: "pearl", every: 900, speed: 34, size: [1.7, 1.7], along: [[-600, 200, 300], [-190, 34, 130], [0, 17, 0], [120, 60, -60], [700, 300, -300]], halt: { at: 0, down: 11.6, stays: 22, away: 6 } }, { lineOf } = await import("./city.js"), line = lineOf(say.along), p = [0, 0, 0, 0]; let best = 1e9; for (let s = 0; s < line.long; s += 0.5) { line.at(s, p); const d = Math.hypot(p[0], p[2]); if (d < best) { best = d; say.halt.at = s; } }
  const ships = createShips([say]), free = cityOf(kit, {}), walker = createWalker({ x: 1, z: 0.6, solid: free, ground: () => 0 }), { me } = walker; let held = 0, most = 0; for (let t = 0, was = [me.x, me.z]; t < 120; t += 1 / 30) { free.lifts(); for (const [name, [list, many]] of Object.entries(ships.rows(t))) free.lands(name, list, many, { x: me.x, y: 1.6, z: me.z }); walker.step(1 / 30, {}); free.makesRoom(me, 0.32, 1 / 30); const far = Math.hypot(me.x - was[0], me.z - was[1]); if (far > 0.001) held += 1; most = Math.max(most, far); was = [me.x, me.z]; }
  assert.ok(held > 3 && Math.hypot(me.x - 1, me.z - 0.6) > 0.8, `${me.x}, ${me.z}`); assert.ok(most < 0.2, `thrown ${most} m`); free.lifts(); assert.ok(goes(free, 0, 6, 0).z < -4, "gone");
});
test("a car that has set down keeps him off it, but not out of the ways", () => {
  const stops = cityOf({ car: 2 }, {}); stops.lands("car", new Float32Array([10, 0, 0, 0, 1, 1, 0, 0, 0, 0]), 1, { x: 9, y: 1.6, z: 0 }); const off = ({ x, z }) => Math.hypot(x - 10, z);
  assert.ok(off(stops.clear(10.5, 0, 0.4, 0)) > 1); assert.equal(off(stops.still(10.5, 0, 0.4, 0)), 0.5); assert.ok(off(stops.clear(10.5, 0, 0.4, 0)) > 1);
});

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

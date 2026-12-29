// Two on their beat: they find a straight way, walk it both ways side by side, and wait for whoever is before them.
import assert from "node:assert/strict"; import { test } from "node:test";
import { onBeat, wayFor } from "./beat.js"; import { createOne } from "../arms/folk.js";
const free = (x, z) => Math.abs(x) < 12 && Math.abs(z) < 3, two = [{ name: "a" }, { name: "b" }];
test("the way is as long as there is room, and there is none where it is narrow", () => { const way = wayFor(free, [{ x: 0, z: 0 }], [0, Math.PI / 2]); assert.ok(way.long > 20 && Math.abs(way.dx) === 1); assert.equal(wayFor((x, z) => free(x, z) && Math.abs(z) < 0.4, [{ x: 0, z: 0 }], [0]), null); });
test("they walk it both ways, side by side, at the pace of their own walk", () => {
  const way = wayFor(free, [{ x: 0, z: 0 }], [0]), all = onBeat(two, way, 0.7).map((row) => Object.assign(createOne({ x: row.x, z: row.z, turn: Math.PI - row.turn }), { row })), go = (secs, me) => { for (let t = 0; t < secs; t += 1 / 30) for (const one of all) one.row.acts.step(one, 1 / 30, me); };
  let low = 99, high = -99; for (let k = 0; k < 120; k += 1) { go(1, { x: 90, z: 90 }); low = Math.min(low, all[0].x); high = Math.max(high, all[0].x); assert.ok(Math.abs(Math.hypot(all[0].x - all[1].x, all[0].z - all[1].z) - 1.1) < 1e-6 && free(all[0].x, all[0].z)); } assert.ok(low < -9 && high > 9);
  const before = all[0].x, ahead = Math.sign(Math.sin(all[0].turn)); go(1, { x: before + ahead, z: 0 }); const stopped = all[0].x; go(6, { x: stopped + ahead * 0.9, z: 0 }); assert.ok(Math.abs(all[0].x - stopped) < 0.1);
});

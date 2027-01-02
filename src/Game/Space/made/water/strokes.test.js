import assert from "node:assert/strict";
import test from "node:test";
import { SIZE } from "../../../../SceneMaker/js/move/rig.js";
import { KINDS, water } from "./sounds.js";
import { handAt, round, swayOf, swims, wades } from "./strokes.js";

const near = (a, b, far) => Math.hypot(...a.at.map((v, n) => v - b.at[n])) < far, build = { stand: 0.95 };
test("a stroke runs round without a jump, for both hands", () => {
  for (const way of ["breast", "crawl", "tread"]) for (let k = 0; k < 2; k += 1) for (let t = 0; t < 2; t += 0.005) assert.ok(near(handAt(way, k, t), handAt(way, k, t + 0.005), 0.05), `${way} ${k} at ${t}`);
  assert.deepEqual(round([[0, 1], [0.5, 3]], 0), [1]); assert.ok(Math.abs(round([[0.2, 1], [0.6, 3]], 0.0)[0] - round([[0.2, 1], [0.6, 3]], 1)[0]) < 1e-9);
});
test("breast stroke has both hands at the same place, a crawl one after the other, and over the water on the way back", () => {
  for (let t = 0; t < 1; t += 0.1) { assert.deepEqual(handAt("breast", 0, t), handAt("breast", 1, t)); const a = handAt("crawl", 0, t), b = handAt("crawl", 1, t + 0.5); assert.ok(near(a, b, 1e-9)); }
  assert.ok(handAt("crawl", 0, 0.8).at[1] > 0.1); assert.ok(handAt("crawl", 0, 0.35).at[1] < -0.3); for (let t = 0; t < 1; t += 0.05) assert.ok(handAt("breast", 0, t).at[1] < 0);
});
test("the eyes never sway by more than a hand", () => { for (const way of ["breast", "crawl", "tread"]) for (let t = 0; t < 1; t += 0.05) { const { up, roll, nod } = swayOf(way, t); assert.ok(Math.abs(up) < 0.05 && Math.abs(roll) < 0.08 && Math.abs(nod) < 0.05); } });
test("a body's rows are whole numbers of every moment", () => { const x = new Float64Array(SIZE); for (const way of ["breast", "crawl", "tread"]) for (let t = 0; t < 1; t += 0.1) { swims(x, { way, stroke: t }, build); wades(x, { depth: 1, step: t, speed: 0.9 }); assert.ok(x.every(Number.isFinite)); } });
test("every sound of water is heard, never too loud, and ends quietly", () => { let seed = 7; const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; for (const kind of Object.keys(KINDS)) { const one = water(kind, 8000, dice); let most = 0; for (const v of one) { assert.ok(Number.isFinite(v)); most = Math.max(most, Math.abs(v)); } assert.ok(most > 0.3 && most <= 1, `${kind} ${most}`); if (kind !== "laps") assert.ok(Math.abs(one.at(-1)) < 0.02); } });

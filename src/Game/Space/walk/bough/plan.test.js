/*! Open Historia — test that one can walk everywhere in the town of the green Liss, and falls off nowhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { Matrix4 } from "three";
import { hash } from "../../ground/land.js";
import { railed } from "../rails.js";
import { createSolid } from "../solid.js";
import { createWalker } from "../walker.js";
import { house, sprout, townParts } from "./parts.js";
import { at, beside, BRIDGES, GROUND, groundOf, HALF, HOUSES, street, TREES, TURN, WOOD } from "./plan.js";

const { shapes, lamps } = townParts(), solid = createSolid(), put = (shape, one) => shape.clone().applyMatrix4(new Matrix4().makeRotationY(-one.turn).setPosition(one.x, 0, one.z)), lamp = sprout(true);
for (const shape of [...shapes, ...HOUSES.flatMap((one, n) => house(n, one.R, one.h).shapes.map((shape) => put(shape, one))), ...lamps.flatMap((one) => lamp.shapes.map((shape) => put(shape, one)))]) solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array });
const free = (x, z, r = 0.34) => { const to = solid.clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 0.02; };

test("houses stand clear of each other and of the court, and the wood stands clear of the town", () => {
  for (const [n, a] of HOUSES.entries()) { assert.ok(TREES.every((one) => Math.hypot(a.x - one.x, a.z - one.z) > one.ledge + 0.5 * a.R), `house ${n}`); for (const b of HOUSES.slice(n + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > a.R + b.R, `house ${n}`); }
  assert.ok(WOOD.length > 100); for (const { x, z, R } of WOOD) assert.equal([0, 1, 2, 3, 4, 5, 6, 7].some((k) => { const [dx, dz] = at(R, (k / 8) * TURN); return groundOf(x + dx, z + dz) === 0; }), false);
});
test("nothing stands in the way along the street, over the bridges, round every tree and before every door", () => {
  for (const off of [-2.4, 0, 2.4]) for (let t = 0.02; t < 0.98; t += 0.003) assert.ok(free(...beside(t, off)), `the street at ${t.toFixed(3)}, ${off}`);
  for (const { from, to } of BRIDGES) for (let t = -0.02; t < 1.02; t += 0.005) assert.ok(free(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t), `a bridge at ${t.toFixed(3)}`);
  for (const [k, { x, z, ledge }] of TREES.entries()) for (let n = 0; n < 720; n += 1) { const [dx, dz] = at(ledge - 2.6, (n / 720) * TURN); assert.ok(free(x + dx, z + dz), `round tree ${k} at ${n / 2} degrees`); }
  for (const [n, { x, z, R, turn }] of HOUSES.entries()) for (let l = R * 1.17 + 1.6; l < R * 1.17 + 4; l += 0.3) { const [dx, dz] = at(l, turn); assert.ok(free(x + dx, z + dz), `before the door of house ${n}`); }
});
test("wherever one walks to from the court there is a floor, and all of the town can be reached", () => {
  const STEP = 0.25, key = (i, j) => i * 10000 + j, seen = new Set([key(0, 80)]), next = [[0, 80]]; while (next.length) { const [i, j] = next.pop(); assert.equal(groundOf(i * STEP, j * STEP), 0, `over the edge at ${i * STEP}, ${j * STEP}`); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (seen.has(k) || !free((i + a) * STEP, (j + b) * STEP)) continue; seen.add(k); next.push([i + a, j + b]); } }
  const there = (x, z) => seen.has(key(Math.round(x / STEP), Math.round(z / STEP))); for (const { x, z, ledge } of TREES) for (let n = 0; n < 12; n += 1) { const [dx, dz] = at(ledge - 2.6, (n / 12) * TURN); assert.ok(there(x + dx, z + dz)); } assert.ok(there(...street(0.5))); assert.ok(seen.size * STEP * STEP > 6000);
});
test("whoever runs and jumps about at random stays in the town", () => {
  const held = railed(solid, groundOf); for (const seed of [3, 8]) { const walker = createWalker({ x: -14.6, z: 137, solid: held, ground: groundOf, gravity: 6 }), { me } = walker; let n = 0, turn = 0; for (let k = 0; k < 9000; k += 1) { if (k % 40 === 0) turn = (hash(n += 1, seed, 5) - 0.5) * 0.14; me.turn += turn; walker.step(1 / 30, { ahead: true, fast: true, jump: hash(k, seed, 6) < 0.03 }); assert.ok(me.y > -1, `over the edge at ${me.x.toFixed(1)}, ${me.z.toFixed(1)}`); } }
});
test("the town lies level in the boughs, and beside it there is nothing", () => { for (let t = 0; t <= 1; t += 0.05) { assert.equal(groundOf(...street(t)), 0); assert.equal(groundOf(...beside(t, HALF + 14)) === 0 && t > 0.1 && t < 0.8, false); } assert.equal(groundOf(60, 60), GROUND); });

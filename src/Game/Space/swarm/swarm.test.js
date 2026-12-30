/*! Open Historia — tests of the swarm © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createField } from "./field.js";
import { createSwarm, KINDS } from "./swarm.js";

const rows = { run: [0, 33, 0.4], idle: [33, 41, 4.2], strike: [74, 21, 0.7], curl: [95, 15, 0.5], flail: [110, 25, 0.6] }, moves = { beetle: { rows, long: 1 }, reaper: { rows, long: 1 } };
const diceOf = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const place = (height = () => 0, stones = [], holes = []) => { const field = createField({ height, x: 0, z: 0, holes }); while (!field.some(400)); for (const one of stones) field.put(...one); return field; };
const goes = (field, swarm, him, seconds, each = () => {}) => { const out = []; for (let n = 0; n < seconds * 60; n += 1) { field.toward(him.x, him.z); out.push(...swarm.step(1 / 60, him)); each(n); } return out; };

test("they come to him from all sides, and none goes through a rock", () => {
  const field = place((x) => Math.sin(x / 15) * 2, [[0, -30, 0, 6, 8]]), swarm = createSwarm({ field, most: 200, moves, dice: diceOf(5) }), him = { x: 0, z: 0 }; let inside = 0;
  for (let n = 0; n < 120; n += 1) swarm.born(n % 3 ? "runner" : "reaper", (n % 12) - 6, -70 - (n / 12) * 1.5);
  const said = goes(field, swarm, him, 25, () => { for (let i = 0; i < swarm.top; i += 1) if (Math.hypot(swarm.one.x[i], swarm.one.z[i] + 30) < 5.4) inside += 1; });
  const near = [0, 0, 0, 0]; for (let i = 0; i < swarm.top; i += 1) if (Math.hypot(swarm.one.x[i], swarm.one.z[i]) < 16) near[(swarm.one.x[i] > 0 ? 1 : 0) + (swarm.one.z[i] > 0 ? 2 : 0)] += 1;
  assert.equal(inside, 0); assert.ok(near.reduce((a, b) => a + b) > 100, `${near}`); assert.ok(near.every((many) => many > 5), `${near}`); assert.ok(said.some((one) => one.type === "bite"));
});

test("whoever dies of a shot between two steps is told of, once", () => {
  const field = place(), swarm = createSwarm({ field, most: 10, moves, dice: diceOf(3) }), him = { x: 0, z: 0 }, i = swarm.born("runner", 0, -20); goes(field, swarm, him, 0.2);
  const aim = () => { const { x, z } = swarm.one, l = Math.hypot(x[i], z[i]); return [x[i] / l, 0, z[i] / l]; }, met = swarm.meets([0, 0.12, 0], aim(), 60); assert.equal(met.i, i); assert.equal(swarm.hurt(i, 999, [0, 0, -1]), true); assert.equal(swarm.hurt(i, 999, [0, 0, -1]), false);
  assert.equal(goes(field, swarm, him, 2).filter((one) => one.type === "died").length, 1); assert.equal(swarm.alive, 0); assert.equal(swarm.meets([0, 0.12, 0], aim(), 60), null);
});

test("a burst kills those in its middle, throws those round it, and they get up again", () => {
  const field = place(), swarm = createSwarm({ field, most: 40, moves, dice: diceOf(9) }), him = { x: 0, z: 90 }; swarm.born("reaper", 0, 0.2); const away = swarm.born("reaper", 0, 5.4); goes(field, swarm, him, 1 / 60);
  assert.equal(swarm.bursts([0, 0.2, 0], 300, 6), 1); assert.ok(swarm.one.vy[away] > 2); goes(field, swarm, him, 5); assert.equal(swarm.alive, 1); assert.ok(Math.abs(swarm.one.roll[away]) < 0.01); assert.ok(swarm.one.z[away] > 7);
});

test("they come down a wall, and the numbers stay numbers", () => {
  const field = place((x, z) => (z < -40 ? 40 * Math.min(1, (-40 - z) / 6) : 0)), swarm = createSwarm({ field, most: 60, moves, dice: diceOf(11) }); for (let n = 0; n < 40; n += 1) swarm.born(n === 0 ? "giant" : "runner", n - 20, -60); goes(field, swarm, { x: 0, z: 0 }, 30); let near = 0;
  for (let i = 0; i < swarm.top; i += 1) { for (const list of Object.values(swarm.one)) assert.ok(Number.isFinite(list[i])); if (Math.hypot(swarm.one.x[i], swarm.one.z[i]) < 15) near += 1; } assert.ok(near >= 36, `${near}`);
});

test("one that is caught between two stones climbs out", () => {
  const field = place(() => 0, [[-2.6, -60, 0, 2.8, 5], [2.6, -60, 0, 2.8, 5], [0, -57, 0, 2.4, 6], [0, -63, 0, 2.4, 6]]), swarm = createSwarm({ field, most: 4, moves, dice: diceOf(4) }), i = swarm.born("runner", 30, -60); swarm.one.x[i] = 0.05; swarm.one.z[i] = -60; let high = 0; goes(field, swarm, { x: 0, z: 0 }, 22, () => { high = Math.max(high, swarm.one.y[i]); }); assert.ok(Math.hypot(swarm.one.x[i], swarm.one.z[i]) < 15); assert.ok(high > 1);
  const other = swarm.born("runner", -2.6, -60); assert.equal(field.blocked(swarm.one.x[other], swarm.one.z[other]), false);
});

test("only so many of them strike at once", () => {
  const field = place(), swarm = createSwarm({ field, most: 700, moves, dice: diceOf(21) }); for (let n = 0; n < 600; n += 1) { const a = n * 2.4, r = 12 + n * 0.05; swarm.born("runner", Math.cos(a) * r, Math.sin(a) * r); } let most = 0; goes(field, swarm, { x: 0, z: 0 }, 12, () => { most = Math.max(most, swarm.strikers); }); assert.ok(most > 2 && most <= 8, `${most}`); assert.equal(KINDS.runner.look, "beetle");
});

/*! Open Historia — what every creature has to keep to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { Group } from "three";
import { createGait } from "../../life/wild/gait.js";
import { FINE, gaitOf } from "./body.js";
import { grow } from "./grow.js";
import { kindOf, WORLDS } from "./kinds.js";

const SEEDS = [3, 11], every = Object.entries(WORLDS).flatMap(([world, { plans }]) => plans.flatMap((plan) => SEEDS.map((seed) => kindOf(world, seed, plan))));
test("the same world, plan and number give the same kind, and each has a name of its own", () => { for (const k of every) assert.deepEqual(kindOf(k.world, k.seed, k.plan), k); assert.equal(new Set(every.map(({ id }) => id)).size, every.length); assert.equal(new Set(every.map(({ name }) => name)).size, every.length); });
test("every body grows: no broken numbers, every point held by bones, its feet on the ground", () => {
  for (const kind of every) { const { net, bones, size } = grow(kind.body, FINE[1]), points = net.at.length / 3; assert.ok(points > 1000, kind.id); for (const [name, list] of Object.entries(net)) for (const v of list) if (!Number.isFinite(v)) assert.fail(`${kind.id}: ${name}`); for (const n of net.faces) if (n >= points) assert.fail(`${kind.id}: a face without a point`);
    for (let n = 0; n < points; n += 1) { let sum = 0; for (let k = 0; k < 4; k += 1) { sum += net.much[n * 4 + k]; if (net.bones[n * 4 + k] >= bones.length) assert.fail(`${kind.id}: no such bone`); } const all = sum / (net.much instanceof Uint16Array ? 65535 : net.much instanceof Uint8Array ? 255 : 1); if (Math.abs(all - 1) > 0.02) assert.fail(`${kind.id}: point ${n} is held by ${all}`); } let low = 9; for (let n = 1; n < net.at.length; n += 3) low = Math.min(low, net.at[n]); assert.ok(Math.abs(low) < 0.08 * size.high + 0.03, `${kind.id} stands at ${low}`); }
});
test("a coarser net has fewer faces", () => { const [a, b, c] = FINE.map((fine) => grow(every[0].body, fine).net.faces.length); assert.ok(a > b * 1.5 && b > c * 1.5, `${a} ${b} ${c}`); });
test("walking, its feet keep their places while they stand", () => {
  for (const kind of every.filter(({ seed }) => seed === SEEDS[0])) { const { bones } = grow(kind.body, FINE[2]), gait = createGait(gaitOf(kind.body), bones, {}), on = new Group(); on.add(gait.root); const was = new Map(); let worst = 0; for (let n = 0; n < 240; n += 1) { on.position.z += kind.pace.walk / 60; on.updateWorldMatrix(true, false); gait.pose(1 / 60, { speed: kind.pace.walk }); for (const leg of gait.legs) { if (!leg.high && leg.at) { const before = was.get(leg.name); if (before) worst = Math.max(worst, before.distanceTo(leg.at)); was.set(leg.name, leg.at.clone()); } else was.delete(leg.name); } } assert.ok(worst < 0.02, `${kind.id} slides ${worst}`); }
});

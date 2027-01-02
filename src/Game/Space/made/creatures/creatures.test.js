/*! Open Historia — what every creature has to keep to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { BufferGeometry, Group, Material, Sphere, Vector3 } from "three";
import { createGait } from "../../life/wild/gait.js";
import { FINE, gaitOf } from "./body.js";
import { grow } from "./grow.js";
import { createJelly } from "./jelly.js";
import { SHAPES } from "./jellyNet.js";
import { kindOf, WORLDS } from "./kinds.js";
import { createLoose } from "./loose.js";
import { hasStrangers, STRANGERS } from "./strangers.js";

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
test("a jelly is grown like the rest, makes its way only in the air, and never breaks; eleven of them have eleven shapes", () => {
  const seen = new Set(); assert.throws(() => kindOf("basalt", 1, "jelly"));
  for (const world of Object.keys(WORLDS).filter((w) => WORLDS[w].jellies)) for (let seed = 1; seed <= SHAPES.length; seed += 1) { const kind = kindOf(world, seed, "jelly"); assert.deepEqual(kindOf(world, seed, "jelly"), kind); seen.add(kind.body.jelly.form); const { net, skin, bones, size } = grow(kind.body, FINE[1]); for (const one of [net, skin]) for (const [name, list] of Object.entries(one)) for (const v of list) if (!Number.isFinite(v)) assert.fail(`${kind.id}: ${name}`);
    const g = () => Object.assign(new BufferGeometry(), { boundingSphere: new Sphere(new Vector3(), 1) }), m = new Material(), shade = { mesh: new Group(), lay() {} }, of = { kind, size, bones, shapes: [g(), g(), g()], skins: [g(), g(), g()], walls: [m, m], coat: m }; shade.mesh.geometry = g(); const one = createJelly(of, shade), body = one.object.children[0]; let highest = 0, went = 0, stood = 0;
    for (let n = 0; n < 1200; n += 1) { one.pose(1 / 60, { speed: 1, turn: 0.3 * Math.sin(n / 90), floor: () => 0 }); const y = body.position.y, flat = body.children.find((o) => o.isBone).scale.y; assert.ok(Number.isFinite(y) && y >= -1e-9 && flat > 0.5 && flat < 1.5, `${kind.id}: ${y} ${flat}`); highest = Math.max(highest, y); if (one.moves() === 0) { stood += 1; assert.equal(y, 0); } went += one.moves() / 60; }
    assert.ok(highest > 0.1 && highest < 1.3, `leaps ${highest}`); assert.ok(stood > 300, `stands ${stood}`); assert.ok(went > 14 && went < 26, `went ${went} in 20 s at 1 m/s`); one.dispose(); }
  assert.equal(seen.size, SHAPES.length);
});

test("every kind that was kept grows out of its world, and no two have one name", async () => {
  const { KEPT, WORDS, keptOn } = await import("./kept.js"), all = Object.keys(KEPT).flatMap(keptOn).map((one) => kindOf(one.world, one.seed, one.plan));
  assert.equal(all.length, 309); assert.equal(new Set(all.map((one) => one.name)).size, all.length); for (const one of all) assert.ok(WORDS[one.plan] && one.body);
});
const strange = Object.keys(WORLDS).filter(hasStrangers).flatMap((world) => STRANGERS.flatMap((plan) => SEEDS.map((seed) => kindOf(world, seed, plan))));
test("those like nothing on Earth: the same number gives the same one, no broken numbers, nothing below the ground, all of it held by its bones", () => {
  assert.equal(new Set(strange.map(({ name }) => name)).size, strange.length); for (const k of strange) { assert.deepEqual(kindOf(k.world, k.seed, k.plan), k); const { net, skin, bones, size } = grow(k.body, FINE[2]); for (const one of [net, skin]) if (one) { const points = one.at.length / 3; for (const [name, list] of Object.entries(one)) for (const v of list) if (!Number.isFinite(v)) assert.fail(`${k.id}: ${name}`); for (const n of one.faces) assert.ok(n < points); for (let n = 0; n < points; n += 1) { let sum = 0; for (let q = 0; q < 4; q += 1) { sum += one.much[n * 4 + q]; assert.ok(one.bones[n * 4 + q] < bones.length, k.id); } assert.ok(Math.abs(sum - 255) < 6, `${k.id}: point ${n} is held by ${sum}`); } } assert.ok(size.high > 0.3 && size.high < 14 && size.long > 0.3, `${k.id}: ${size.high} ${size.long}`); if (k.body.form && !k.body.floats) { let low = 9; for (let n = 1; n < net.at.length; n += 3) low = Math.min(low, net.at[n]); assert.ok(Math.abs(low) < 0.08 * size.high + 0.03, `${k.id} stands at ${low}`); } }
});
const shapeOf = () => { const g = new BufferGeometry(); g.boundingSphere = new Sphere(new Vector3(), 1); return g; }, shade = () => ({ mesh: new Group(), lay() {} });
test("the stones of a crawling heap lie still while they are on the ground, and the others come down in front", () => {
  const kind = kindOf("red", 3, "track"), { bones, parts, size } = grow(kind.body, FINE[2]), one = createLoose({ kind, bones, parts, size, shapes: FINE.map(shapeOf), skins: [], walls: [], coat: new Material() }, Object.assign(shade(), { mesh: Object.assign(new Group(), { geometry: new BufferGeometry() }) })), { walk } = kind.pace, lies = new Map(parts.map(({ name, r }) => [name, r * kind.body.own.flat * 0.66])), was = new Map(); let lain = 0, over = 0;
  for (let t = 0; t < 900; t += 1) { one.object.position.z += walk / 30; one.pose(1 / 30, { speed: walk, floor: () => 0 }); for (const b of one.object.children[0].children) { const z = b.position.z + one.object.position.z, y = b.position.y, old = was.get(b.name); if (old && t > 90) { if (Math.abs(y - lies.get(b.name)) < 1e-6 && old.y === y) { assert.ok(Math.abs(z - old.z) < 0.004, `${b.name} slid ${z - old.z}`); lain += 1; } else over += 1; } was.set(b.name, { z, y }); } }
  assert.ok(lain > 1000 && over > 1000, `${lain} ${over}`);
});

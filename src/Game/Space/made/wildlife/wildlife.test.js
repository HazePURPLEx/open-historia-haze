/*! Open Historia — tests: the animals of made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { bellShape } from "./bells.js";
import { fishShape } from "./fish.js";
import { createFlock } from "./flocks.js";
import { bloomBody, bloomPetals } from "./bloom.js";
import * as ISLANDS from "./islands.js";
import { BELLS, FISH, GIANTS, GLIDERS } from "./kinds.js";
import { EACH } from "./light.js";
import { AURALIS, CITY, COUNCIL } from "./liss.js";
import { perchesOf } from "./perches.js";
import { createRoamer } from "./roams.js";
import { sailShape } from "./sails.js";
import { shoalsIn } from "./shallows.js";
import { createDrift, createShoal } from "./shoals.js";

const FAR = { x: 500, y: 2, z: 500 }, nobody = new Float32Array([500, 0, 500, 0.6]), whole = (list) => list.every(Number.isFinite), run = (one, from, seconds, { fears = nobody, eye = FAR, each = null } = {}) => { for (let n = 0; n < seconds * 30; n += 1) { const t = from + n / 30; one.step(t, n ? 1 / 30 : 9, fears, fears.length / 4, 1, eye); each?.(t); } return from + seconds; };
const shoal = { many: 60, water: 0, deep: [0.4, 1.6], size: [0.3, 0.5], speed: 0.8, ring: { at: [0, 0], r: 3 } };
const flock = { many: 12, size: [1, 1], sit: 1, stays: [500, 900], air: { way: [[30, 0], [0, 30], [-30, 0], [0, -30]], high: [10, 16], wide: 5 }, perches: Array.from({ length: 24 }, (_, n) => [n * 1.5 - 18, 1, 0, 0]) };

test("a shoal keeps together, under the water, and parts before whoever comes near", () => {
  const one = createShoal(shoal, 3), t = run(one, 0, 12, { each: () => { for (let n = 0; n < one.many; n += 1) { assert.ok(one.list[n * EACH + 1] <= -0.1 + 1e-6, "no fish leaves the water"); assert.ok(Math.hypot(one.list[n * EACH], one.list[n * EACH + 2]) < 9, "none is lost"); } } }); assert.ok(whole(one.list));
  const spot = [one.list[0], one.list[1], one.list[2]], near = () => { let n = 0; for (let k = 0; k < one.many; k += 1) if (Math.hypot(one.list[k * EACH] - spot[0], one.list[k * EACH + 2] - spot[2]) < 1.2) n += 1; return n; };
  assert.ok(near() > 0); const then = run(one, t, 3, { fears: new Float32Array([...spot, 0.6]) }); assert.equal(near(), 0, "they make room"); let back = 0; run(one, then, 12, { each: () => { back = Math.max(back, near()); } }); assert.ok(back > 0, "and close again");
});
test("jellyfish stay in their field and under the water", () => {
  const one = createDrift({ many: 20, water: -2, at: [5, 5], wide: [10, 6], deep: [0.4, 1.4], size: [0.4, 0.9] }, 5); run(one, 0, 20, { each: () => { for (let n = 0; n < 20; n += 1) { const o = n * EACH; assert.ok(Math.abs(one.list[o] - 5) < 13 && Math.abs(one.list[o + 2] - 5) < 9 && one.list[o + 1] < -2); } } }); assert.ok(whole(one.list));
  const two = createDrift({ many: 40, water: 0, at: [0, 0], wide: [20, 20], deep: [1, 2], size: [1, 2], stands: [[3, 2, 6]] }, 5); run(two, 0, 20, { each: () => { for (let n = 0; n < 40; n += 1) assert.ok(Math.hypot(two.list[n * EACH] - 3, two.list[n * EACH + 2] - 2) > 6, "none hangs in what stands there"); } });
});
test("gliders rest each on a perch of its own, fly up when someone comes near, and come down again", () => {
  const one = createFlock(flock, 4), t = run(one, 0, 2), on = () => one.gliders.filter((b) => b.sits).map((b) => b.on); assert.equal(new Set(on()).size, 12, "all sit, no two on one perch");
  const first = one.gliders[0], eye = { x: first.x, y: 1.7, z: 1.5 }, then = run(one, t, 2, { eye }); assert.ok(!first.sits, "it flies up"); assert.ok(first.y > 1.8, `it is in the air: ${first.y}`); let low = 9; run(one, then, 12, { eye, each: () => { low = Math.min(low, Math.hypot(first.x - eye.x, first.y - eye.y, first.z - eye.z)); } }); assert.ok(low > 0.5, "and never through whoever stands there");
  run(one, then + 12, 120); assert.ok(on().length >= 10, `they come down again: ${on().length}`); assert.ok(whole(one.list));
});
test("gliders fly at an even speed, and none stops in the air or jumps", () => {
  const one = createFlock({ ...flock, sit: 0, perches: [] }, 6), was = []; run(one, 0, 40, { each: (t) => { for (const b of one.gliders) { const p = was[b.n]; if (p && t > 0.1) { const v = Math.hypot(b.x - p[0], b.y - p[1], b.z - p[2]) * 30; assert.ok(v > 2 && v < 16, `${v} m/s`); } was[b.n] = [b.x, b.y, b.z]; } } });
});
test("perches: on every such shape, turned with it", () => {
  const say = { city: { marks: [{ shape: "mast", at: [10, 20], turn: Math.PI / 2, wide: 1 }] } }, [[x, y, z]] = perchesOf({ on: { mast: [[1, 5, 0]] } }, { say, land: { height: () => 0 }, rows: null }); assert.ok(Math.abs(x - 10) < 1e-6 && y === 5 && Math.abs(z - 21) < 1e-6);
});
test("every kind named in a place is there, and has a shape without holes in its numbers", () => {
  for (const place of [CITY, AURALIS, COUNCIL, ...Object.values(ISLANDS)]) { for (const one of [...(place.shoals || []), ...(place.shallows || [])]) assert.ok(FISH[one.kind]); for (const one of place.drifts) assert.ok(BELLS[one.kind]); for (const one of place.gliders) assert.ok(GLIDERS[one.kind]); for (const one of place.giants || []) assert.ok(GIANTS[one.kind]); }
  for (const fine of [1, 0.4]) for (const g of [...Object.values(FISH).map((kind) => fishShape(kind, fine)), bellShape(fine), sailShape(fine), bloomBody(fine), bloomPetals(fine)]) for (const one of Object.values(g.attributes)) assert.ok(whole(one.array));
});
test("shoals find room where the water is deep enough, and nothing stands", () => {
  const depth = (x) => 3 - x * 0.1, found = shoalsIn({ kind: "runner", many: 9, shoals: 6, at: [0, 0], r: 40, room: 2, water: [1.5, 5] }, { depth, stands: [[-10, 0, 6]], seed: 3 }); assert.equal(found.length, 6);
  for (const { ring: { at: [x, z], r }, deep } of found) { assert.ok(depth(x + r) > 1.1 && depth(x) <= 5); assert.ok(Math.hypot(x + 10, z) > 6 + r); assert.ok(deep[0] < deep[1] && deep[1] < depth(x)); }
});
test("jellyfish hang only where there is water enough under them", () => {
  const one = createDrift({ many: 30, water: 0, at: [0, 0], wide: [20, 20], deep: [0.4, 1], size: [0.4, 0.8], depth: (x) => (x > 0 ? 4 : -1) }, 5); run(one, 0, 1); let there = 0; for (let n = 0; n < 30; n += 1) if (one.list[n * EACH + 6] > 0) { there += 1; assert.ok(one.list[n * EACH] > -2); } assert.ok(there > 20);
});
test("the sea bloom lets come near whoever comes slowly, dives before whoever is fast, and comes up again", () => {
  const say = { size: 30, water: 0, way: [[0, 0], [60, -40], [120, 0], [60, 40]], up: [500, 600], down: [10, 12], first: 0 }, come = (speed, from = 150) => { const one = createRoamer(say, 4), eye = { x: -from, y: 2, z: 0 }; let low = 0; for (let n = 0; n < (from - 45) / speed * 30; n += 1) { eye.x += speed / 30; one.step(n / 30, n ? 1 / 30 : 9, nobody, 1, 1, eye); low = Math.min(low, one.it.y); } return { one, eye, low }; };
  const slow = come(2.5); assert.ok(!slow.one.it.dives && slow.one.it.open > 0.9, "it stays"); const fast = come(20); assert.ok(fast.one.it.dives, "it dives"); let t = (150 - 45) / 20, deepest = 0, jump = 0, was = fast.one.it.y; const on = (seconds, eye) => { for (let n = 0; n < seconds * 30; n += 1) { t += 1 / 30; fast.one.step(t, 1 / 30, nobody, 1, 1, eye); deepest = Math.min(deepest, fast.one.it.y); jump = Math.max(jump, Math.abs(fast.one.it.y - was)); was = fast.one.it.y; } };
  on(14, fast.eye); assert.ok(deepest < -4, `it goes down: ${deepest}`); on(60, FAR); assert.ok(fast.one.it.y > -0.05 && fast.one.it.open > 0.95, "and is there again, open"); assert.ok(jump < 0.09); assert.ok(whole(fast.one.list));
});
test("the sea bloom's own way toward somebody doesn't count as his coming fast", () => {
  const one = createRoamer({ size: 30, water: 0, way: [[0, 0], [300, -5], [600, 0], [300, 200]], up: [500, 600], first: 0 }, 4); one.step(0, 9, nobody, 1, 1, FAR); const eye = { x: 90, y: 2, z: one.list[2] - 2 }; let least = 99;
  for (let n = 1; n < 30 * 30 && !one.it.dives; n += 1) { const dx = one.list[0] - eye.x, dz = one.list[2] - eye.z, d = Math.hypot(dx, dz); least = Math.min(least, d); eye.x += (dx / d) * 3.3 / 30; eye.z += (dz / d) * 3.3 / 30; one.step(n / 30, 1 / 30, nobody, 1, 1, eye); } assert.ok(least < 19, `it let him come to ${least} m from its middle`);
});
test("no boat goes through the petals of the sea bloom: they are laid down and under water by then", () => {
  for (const speed of [2.4, 4, 6, 13]) { const one = createRoamer({ size: 30, water: 0, way: [[0, 0], [300, -2], [600, 0], [300, 200]], up: [900, 901], first: 0 }, 4); one.step(0, 9, nobody, 1, 1, { x: 900, y: 2, z: 900 }); const a = one.it.head, far = 1.6 * 40 / speed, eye = { x: one.list[0] + Math.sin(a) * far + Math.cos(a) * 40, y: 2, z: one.list[2] - Math.cos(a) * far + Math.sin(a) * 40 }; let d = 99, n = 0;
    while (d > 9 && n < 1800) { n += 1; const dx = one.list[0] - eye.x, dz = one.list[2] - eye.z; d = Math.hypot(dx, dz); eye.x += (dx / d) * speed / 30; eye.z += (dz / d) * speed / 30; one.step(n / 30, 1 / 30, nobody, 1, 1, eye); } assert.ok(d <= 9 && one.it.open < 0.05 && one.it.y < -1.5, `${speed} m/s: open ${one.it.open}, at ${one.it.y}`); }
});

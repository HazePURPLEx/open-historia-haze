/*! Open Historia — tests of the animals of the great swamp © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createLand } from "../land.js";
import { specialOf } from "../special/index.js";
import { rod } from "./beasts.js";
import { FRAMES } from "./bodies.js";
import { createMinds } from "./minds.js";
import { createStance } from "./stance.js";
import { createSuit } from "./suit.js";
import { KINDS, THERE } from "./swamp.js";

const say = specialOf("p:delta-pavonis:3"), land = createLand(say), diced = (s = 7) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, STEP = 1 / 30;
const swamp = (night, seed, more = {}) => { const heard = []; const minds = createMinds({ ground: land.height, sea: land.sea, start: say.start, night, dice: diced(seed), tell: (what, one) => heard.push([what, one]), ...more }); return { minds, heard }; };
// A plain of even ground, or of even water, with only the animals one asks for.
const plain = (there, { night = false, deep = 0, seed = 3 } = {}) => swamp(night, seed, { ground: () => -deep, sea: 0, start: { x: 0, z: 0 }, there }), still = (x, z) => ({ x, z, speed: 0, vx: 0, vz: 0 });
const runs = (minds, seconds, him, each = () => {}) => { let harm = 0; for (let t = 0; t < seconds; t += STEP) { if (him) { him.x += him.vx * STEP; him.z += him.vz * STEP; } for (const one of minds.step(STEP, him)) harm += one.harm; each(t); } return harm; };
const off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

for (const night of [false, true]) test(`all of them find their place ${night ? "by night" : "by day"}, and keep to numbers`, () => {
  const { minds } = swamp(night, 5), there = night ? THERE.night : THERE.day; for (const [kind, sets, many] of there) assert.equal(minds.all.filter((one) => one.kind === kind).length, sets * many, kind); for (const one of minds.all) assert.ok(off(one, say.start) > 8, "right beside him");
  const stances = minds.all.map(createStance); runs(minds, 20, still(say.start.x, say.start.z), () => {}); for (let n = 0; n < 40; n += 1) { minds.step(STEP, null); for (const it of stances) it.step(STEP, { ground: land.height, sea: land.sea }); } for (const it of stances) assert.ok(it.row.every(Number.isFinite));
});
test("reedwalkers run from whoever runs at them, all of a herd, and let whoever walks come nearer", () => {
  const herd = () => { const made = plain([["walker", 1, 6, [60, 60]]], { deep: 0.3 }), { x, z } = made.minds.groups[0], l = Math.hypot(x, z); return { ...made, comes: (v, from) => ({ x: x - (x / l) * from, z: z - (z / l) * from, speed: v, vx: (x / l) * v, vz: (z / l) * v }) }; }, near = (v) => { const { minds, comes } = herd(), him = comes(v, 70); let least = 1e9; for (let t = 0; t < 60; t += STEP) { runs(minds, STEP, him); if (minds.all.some((one) => one.scared > 0)) { least = Math.min(...minds.all.map((one) => off(one, him))); break; } } runs(minds, 1.5, him); assert.ok(minds.all.every((one) => one.scared > 0), "some stayed"); return least; };
  const walking = near(2), running = near(6); assert.ok(walking < running - 8, `${walking} ${running}`);
});
test("a mirelurk by day goes for who is in the water, warns before it bites, and leaves who stands on dry land alone", () => {
  const { minds, heard } = plain([["lurker", 1, 1, [9, 9]]], { deep: 0.6 }); const harm = runs(minds, 30, still(0, 0)); assert.ok(harm > 0 && harm % KINDS.lurker.harm === 0); const names = heard.map(([what]) => what); assert.ok(names.indexOf("warns") >= 0 && names.indexOf("warns") < names.indexOf("bites"));
  const shore = (x) => Math.min(0.8, Math.max(-0.7, x * 0.3)), dry = swamp(false, 3, { ground: shore, sea: 0, start: { x: -6, z: 0 }, there: [["lurker", 1, 1, [4, 9]]] }); assert.equal(runs(dry.minds, 60, still(15, 0)), 0); const dark = swamp(true, 3, { ground: shore, sea: 0, start: { x: -6, z: 0 }, there: [["lurker", 1, 1, [4, 9]]] }); assert.ok(runs(dark.minds, 60, still(15, 0)) > 0, "by night it comes on land");
});
test("whoever steps back in time isn't bitten", () => { const { minds, heard } = plain([["lurker", 1, 1, [9, 9]]], { deep: 0.6 }), him = still(0, 0); let harm = 0; for (let t = 0; t < 30 && !heard.some(([what]) => what === "bites"); t += STEP) { const one = minds.all[0]; if (one.does === "warns") { const l = off(one, him); him.vx = ((him.x - one.x) / l) * 6; him.vz = ((him.z - one.z) / l) * 6; } harm += runs(minds, STEP, him); } assert.ok(heard.some(([what]) => what === "bites")); assert.equal(harm, 0); });
test("enough harm drives it off, and a dead animal draws it", () => {
  const { minds } = plain([["lurker", 1, 1, [9, 9]]], { deep: 0.6 }), one = minds.all[0]; runs(minds, 1, still(0, 0)); minds.wounds(one, 80, { x: 0, z: 0, him: true, at: still(0, 0) }); assert.ok(one.scared > 0); assert.ok(one.health > 0);
  const two = plain([["lurker", 1, 1, [40, 50]], ["walker", 1, 1, [110, 120]]], { deep: 0.6 }), prey = two.minds.all.find((each) => each.kind === "walker"); two.minds.wounds(prey, 999, { x: 0, z: 0 }); runs(two.minds, 100, null); assert.ok(two.heard.some(([what]) => what === "eats"));
});
test("a lampkin comes to whoever stands still, and puts out its light when a hunter comes", () => {
  const { minds, heard } = plain([["lampkin", 1, 3, [20, 20]]], { deep: -1 }), him = still(0, 0); runs(minds, 40, him); const near = Math.min(...minds.all.map((one) => off(one, him))); assert.ok(near < 2.6 && near > 0.7, String(near)); assert.ok(heard.every(([what]) => what !== "dark"));
  const hunted = swamp(true, 9, { ground: (x) => Math.min(0.8, Math.max(-0.7, x * 0.3)), sea: 0, start: { x: 0, z: 0 }, there: [["lampkin", 1, 1, [3, 6]], ["lurker", 1, 1, [6, 16]]] }); runs(hunted.minds, 20, still(0, 0)); assert.ok(hunted.heard.some(([what]) => what === "dark"));
});
test("the suit takes as much as it says, gives out once, and mends", () => { const suit = createSuit(); for (let n = 0; n < 4; n += 1) assert.equal(suit.struck(22), false); assert.equal(suit.struck(22), true); assert.equal(suit.struck(22), false); suit.whole(); suit.struck(50); for (let n = 0; n < 100; n += 1) suit.step(0.1); assert.equal(suit.strain, 0); });
test("a shot meets a rod where it is, and nothing beside it", () => { assert.ok(Math.abs(rod([0, 0, 5], [0, 0, -1], [-1, 0, 0], [1, 0, 0], 0.5) - 4.5) < 1e-6); assert.equal(rod([3, 0, 5], [0, 0, -1], [-1, 0, 0], [1, 0, 0], 0.5), null); assert.equal(rod([0, 0, -5], [0, 0, -1], [-1, 0, 0], [1, 0, 0], 0.5), null); });
test("every body can be made, fine and plain", () => { for (const [name, { make }] of Object.entries(FRAMES)) for (const fine of [1, 0.45]) { const g = make(fine); for (const key of ["position", "normal", "on", "dyed"]) assert.ok(g.attributes[key].array.every(Number.isFinite), `${name} ${key}`); assert.ok(g.index.count / 3 < 24000, `${name} ${g.index.count / 3}`); } });

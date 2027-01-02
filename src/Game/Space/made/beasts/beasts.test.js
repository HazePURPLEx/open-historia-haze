/*! Open Historia — tests of the animals of the great swamp © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createLand } from "../land.js";
import { specialOf } from "../special/index.js";
import { Group, Vector3 } from "three";
import { createAlive, kindOf } from "./alive.js";
import { rod } from "./beasts.js";
import { BODIES, grownOf } from "./bodies.js";
import { createMinds } from "./minds.js";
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
  runs(minds, 20, still(say.start.x, say.start.z)); for (const one of minds.all) for (const key of ["x", "z", "turn", "speed", "jaw", "low", "light"]) assert.ok(Number.isFinite(one[key]), `${one.kind} ${key}`);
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
const all = { seconds: { value: 0 }, toSun: { value: new Vector3(0, 1, 0) }, sunlit: { value: new Vector3(1, 1, 1) } }, nets = Object.fromEntries(Object.keys(BODIES).map((name) => [name, [1, 0.45, 0.2].map((fine) => grownOf(name, fine))]));
test("every body can be grown, fine and plain, and keeps to what it may cost", () => { for (const [name, list] of Object.entries(nets)) { for (const { net } of list) for (const key of ["at", "lean", "dye", "coat", "much"]) assert.ok(net[key].every(Number.isFinite), `${name} ${key}`); assert.ok(list[0].net.faces.length / 3 < 90000, name); assert.ok(list[2].net.faces.length / 3 < 9000, name); } });
test("each stands on the ground, goes, falls, and a shot meets it where it is drawn", () => {
  for (const name of Object.keys(BODIES)) {
    const { minds } = plain([[name, 1, 1, [9, 9]]], { deep: name === "lampkin" ? -1 : 0.6 }), one = minds.all[0], into = new Group(), of = kindOf(name, all, nets[name]), it = createAlive(one, of, { all, into, ground: () => 1, sea: 0 }), bones = []; it.object.traverse((each) => { if (each.isBone) bones.push(each); });
    const sound = (what) => { for (const bone of bones) assert.ok(bone.matrixWorld.elements.every(Number.isFinite), `${name} ${what} ${bone.name}`); }; for (let n = 0; n < 60; n += 1) { minds.step(STEP, still(0, 0)); it.step(STEP); } sound("goes"); const low = Math.min(...bones.filter((bone) => /\dc$/.test(bone.name)).map((bone) => bone.getWorldPosition(new Vector3()).y)); assert.ok(low > 0.95 && low < 1.6, `${name} stands at ${low}`);
    const from = [one.x + 20, it.y, one.z], hit = it.meets(from, [-1, 0, 0], 50, rod); assert.ok(hit && hit.far > 15 && hit.far < 22, `${name} ${hit?.far}`); assert.equal(it.meets([one.x + 20, 9, one.z], [-1, 0, 0], 50, rod), null); const head = it.head, go = [Math.sin(one.turn), 0, -Math.cos(one.turn)], seen = it.meets(head.map((v, k) => v + go[k] * 10), go.map((v) => -v), 50, rod); assert.ok(seen && seen.times > 1, `${name} head`);
    minds.wounds(one, 999, { x: 0, z: 0 }); for (let n = 0; n < 90; n += 1) { minds.step(STEP, null); it.step(STEP); } sound("lies"); it.dispose();
  }
});

test("night falls and lifts while he is there: hunters come and go out of his sight, and go for him only by what the hour allows", () => {
  const minds = createMinds({ ground: land.height, sea: say.sea.at, start: say.start, dice: diced() }), him = { x: say.start.x, z: say.start.z, speed: 0, vx: 0, vz: 0, safe: true }, many = () => minds.all.filter((one) => one.kind === "lurker").length, by = (n) => { for (let k = 0; k < n / STEP; k += 1) { const had = new Map(minds.all.map((one) => [one, 1])); minds.step(STEP, him); for (const one of minds.all) if (!had.has(one) && k) assert.ok(Math.hypot(one.x - him.x, one.z - him.z) > 50, "one came before his eyes"); } };
  const day = many(); assert.ok(day >= 2); by(3); minds.hour(true); assert.equal(minds.night, true); by(30); assert.ok(many() > day, `${many()} by night`); minds.hour(false); by(60); assert.ok(many() <= 3, `${many()} by day`);
});
test("whoever lands by night has fewer hunters round him after dawn", () => {
  const minds = createMinds({ ground: land.height, sea: say.sea.at, start: say.start, night: true, dice: diced(2) }), many = () => minds.all.filter((one) => one.kind === "lurker").length, was = many(); minds.hour(false); for (let k = 0; k < 60 / STEP; k += 1) minds.step(STEP, null); assert.ok(was > 3 && many() <= 3, `${was} by night, ${many()} by day`);
});
test("at a wheel or in a talk nothing bites him", () => {
  const minds = createMinds({ ground: land.height, sea: say.sea.at, start: say.start, night: true, dice: diced(3) }), one = minds.all.find(({ kind }) => kind === "lurker"); let bites = 0; for (let k = 0; k < 30 / STEP; k += 1) bites += minds.step(STEP, { x: one.x + 2, z: one.z, speed: 0, vx: 0, vz: 0, safe: true }).length; assert.equal(bites, 0);
});
test("counted from another place, each is where it was and looks the way it did", () => {
  const minds = createMinds({ ground: land.height, sea: say.sea.at, start: say.start, dice: diced() }), was = minds.all.map(({ x, z, turn }) => ({ x, z, turn })), a = 0.3, at = ({ x, z }) => ({ x: x * Math.cos(a) - z * Math.sin(a) + 900, z: x * Math.sin(a) + z * Math.cos(a) - 400 }); minds.moved(at, a);
  minds.all.forEach((one, n) => { const to = at(was[n]); assert.ok(Math.hypot(one.x - to.x, one.z - to.z) < 1e-9); const ahead = at({ x: was[n].x + Math.sin(was[n].turn), z: was[n].z - Math.cos(was[n].turn) }); assert.ok(Math.hypot(to.x + Math.sin(one.turn) - ahead.x, to.z - Math.cos(one.turn) - ahead.z) < 1e-9, "its way"); });
});
test("they stay out of his towns", () => {
  const { x, z } = say.start, may = (a, b) => Math.hypot(a - x, b - z) > 120, minds = createMinds({ ground: land.height, sea: say.sea.at, start: say.start, night: true, may, dice: diced(5) }); for (let k = 0; k < 60 / STEP; k += 1) { minds.step(STEP, { x, z, speed: 4, vx: 0, vz: 0 }); for (const one of minds.all) assert.ok(may(one.x, one.z), one.kind); } assert.ok(minds.all.length > 3);
});

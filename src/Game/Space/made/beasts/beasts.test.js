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
import { createVoices } from "./voices.js";
import { createBonds, fresh, sightOf } from "./bonds.js";
import { homesOn } from "../join/beastsIn.js";
import { siteOn } from "../../land/way.js";
import { createHomes } from "./homes.js";
import { KINDS, MANY, STUDY, TAMES } from "./swamp.js";
import { fromCreature, lifeOf, SIGHTS } from "./life.js";
import { kindOf as creature } from "../creatures/kinds.js";

const say = specialOf("p:delta-pavonis:3"), land = createLand(say), diced = (s = 7) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, STEP = 1 / 30;
// (Exactly those one asks for: [kind, how many homes, how many in each, how far off the nearest and the farthest is].)
const asked = (there, dice) => { let rows = null; return { near(x, z, far, fits) { rows ||= there.flatMap(([kind, sets, many, [low, high]], set) => Array.from({ length: sets }, (_, n) => { for (;;) { const a = dice() * 6.283, d = low + (high - low) * dice(), at = { x: x + Math.sin(a) * d, z: z - Math.cos(a) * d }; if (fits(kind, at.x, at.z)) return { key: `${set}/${n}`, kind, many, seed: n, ...at }; } })); return rows; } }; };
const swamp = (night, seed, { there, ...more } = {}) => { const heard = []; if (there) more.homes = asked(there, diced(seed + 1)); const minds = createMinds({ clock: () => 0, ground: land.height, sea: land.sea, start: say.start, night, dice: diced(seed), tell: (what, one) => heard.push([what, one]), ...more }); return { minds, heard }; };
// A plain of even ground, or of even water, with only the animals one asks for.
const plain = (there, { night = false, deep = 0, seed = 3 } = {}) => swamp(night, seed, { ground: () => -deep, sea: 0, start: { x: 0, z: 0 }, there }), still = (x, z) => ({ x, z, speed: 0, vx: 0, vz: 0 });
const runs = (minds, seconds, him, each = () => {}) => { let harm = 0; for (let t = 0; t < seconds; t += STEP) { if (him) { him.x += him.vx * STEP; him.z += him.vz * STEP; } for (const one of minds.step(STEP, him)) harm += one.harm; each(t); } return harm; };
const off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

for (const night of [false, true]) test(`all of them find their place ${night ? "by night" : "by day"}, and keep to numbers`, () => {
  const { minds } = swamp(night, 5), many = MANY[night ? "night" : "day"]; assert.ok(minds.groups.length > 3); for (const group of minds.groups) assert.equal(minds.all.filter((one) => one.group === group).length, many[group.kind], group.kind); assert.equal(new Set(minds.groups.map(({ kind }) => kind)).size, 3);
  runs(minds, 20, still(say.start.x, say.start.z)); for (const one of minds.all) for (const key of ["x", "z", "turn", "speed", "jaw", "low", "light"]) assert.ok(Number.isFinite(one[key]), `${one.kind} ${key}`);
});
test("reedwalkers run from whoever runs at them, all of a herd, and let whoever walks come nearer", () => {
  const herd = () => { const made = plain([["walker", 1, 6, [60, 60]]], { deep: 0.3 }), { x, z } = made.minds.groups[0], l = Math.hypot(x, z); return { ...made, comes: (v, from) => ({ x: x - (x / l) * from, z: z - (z / l) * from, speed: v, vx: (x / l) * v, vz: (z / l) * v }) }; }, near = (v) => { const { minds, comes } = herd(), him = comes(v, 70); let least = 1e9; for (let t = 0; t < 60; t += STEP) { runs(minds, STEP, him); if (minds.all.some((one) => one.scared > 0)) { least = Math.min(...minds.all.map((one) => off(one, him))); break; } } runs(minds, 1.5, him); assert.ok(minds.all.every((one) => one.scared > 0), "some stayed"); return least; };
  const walking = near(2), running = near(6); assert.ok(walking < running - 8, `${walking} ${running}`);
});
test("a herd rests for a good part of its time, and somebody walking gets near enough to study it", () => {
  const { minds } = plain([["walker", 1, 6, [60, 60]]], { deep: 0.3 }); let rests = 0, all = 0; runs(minds, 240, null, () => { for (const one of minds.all) { all += 1; rests += sightOf(one) === "rests"; } }); assert.ok(rests / all > 0.3, `${rests / all}`); assert.ok(KINDS.walker.fears.walking < STUDY.near - 4);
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
    const from = [one.x + 20, it.y, one.z], hit = it.meets(from, [-1, 0, 0], 50, rod); assert.ok(hit && hit.far > 15 && hit.far < 22, `${name} ${hit?.far}`); assert.equal(it.meets([one.x + 20, 9, one.z], [-1, 0, 0], 50, rod), null); const head = it.head, seen = [0, 0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6].map((a) => [Math.sin(a), 0, -Math.cos(a)]).map((go) => it.meets(head.map((v, k) => v + go[k] * 10), go.map((v) => -v), 50, rod)).find((hit) => hit?.times > 1); assert.ok(seen && seen.times > 1, `${name} head`);
    minds.wounds(one, 999, { x: 0, z: 0 }); for (let n = 0; n < 90; n += 1) { minds.step(STEP, null); it.step(STEP); } sound("lies"); it.dispose();
  }
});

test("night falls and lifts while he is there: hunters come and go out of his sight, and go for him only by what the hour allows", () => {
  const minds = createMinds({ clock: () => 0, ground: land.height, sea: say.sea.at, start: say.start, dice: diced() }), him = { x: say.start.x, z: say.start.z, speed: 0, vx: 0, vz: 0, safe: true }, many = () => minds.all.filter((one) => one.kind === "lurker").length, by = (n) => { for (let k = 0; k < n / STEP; k += 1) { const had = new Map(minds.all.map((one) => [one, 1])); minds.step(STEP, him); for (const one of minds.all) if (!had.has(one) && k) assert.ok(Math.hypot(one.x - him.x, one.z - him.z) > 50, "one came before his eyes"); } };
  const homes = minds.groups.filter(({ kind }) => kind === "lurker").length, day = many(); assert.ok(day === homes && day > 0); by(3); minds.hour(true); assert.equal(minds.night, true); by(30); assert.ok(many() > day, `${many()} by night`); minds.hour(false); by(60); assert.equal(many(), homes, "by day");
});
test("whoever lands by night has fewer hunters round him after dawn", () => {
  const minds = createMinds({ clock: () => 0, ground: land.height, sea: say.sea.at, start: say.start, night: true, dice: diced(2) }), many = () => minds.all.filter((one) => one.kind === "lurker").length, was = many(); minds.hour(false); for (let k = 0; k < 60 / STEP; k += 1) minds.step(STEP, null); assert.ok(was > 1 && many() === was / 2, `${was} by night, ${many()} by day`);
});
test("at a wheel or in a talk nothing bites him", () => {
  const minds = createMinds({ clock: () => 0, ground: land.height, sea: say.sea.at, start: say.start, night: true, dice: diced(3) }), one = minds.all.find(({ kind }) => kind === "lurker"); let bites = 0; for (let k = 0; k < 30 / STEP; k += 1) bites += minds.step(STEP, { x: one.x + 2, z: one.z, speed: 0, vx: 0, vz: 0, safe: true }).length; assert.equal(bites, 0);
});
test("counted from another place, each is where it was and looks the way it did", () => {
  const minds = createMinds({ clock: () => 0, ground: land.height, sea: say.sea.at, start: say.start, dice: diced() }), was = minds.all.map(({ x, z, turn }) => ({ x, z, turn })), a = 0.3, at = ({ x, z }) => ({ x: x * Math.cos(a) - z * Math.sin(a) + 900, z: x * Math.sin(a) + z * Math.cos(a) - 400 }); minds.moved(at, a);
  minds.all.forEach((one, n) => { const to = at(was[n]); assert.ok(Math.hypot(one.x - to.x, one.z - to.z) < 1e-9); const ahead = at({ x: was[n].x + Math.sin(was[n].turn), z: was[n].z - Math.cos(was[n].turn) }); assert.ok(Math.hypot(to.x + Math.sin(one.turn) - ahead.x, to.z - Math.cos(one.turn) - ahead.z) < 1e-9, "its way"); });
});
test("they stay out of his towns", () => {
  const { x, z } = say.start, may = (a, b) => Math.hypot(a - x, b - z) > 120, minds = createMinds({ clock: () => 0, ground: land.height, sea: say.sea.at, start: say.start, night: true, may, dice: diced(5) }); for (let k = 0; k < 60 / STEP; k += 1) { minds.step(STEP, { x, z, speed: 4, vx: 0, vz: 0 }); for (const one of minds.all) assert.ok(may(one.x, one.z), one.kind); } assert.ok(minds.all.length > 3);
});
const rest = (minds) => minds.all.map(({ kind, x, z }) => [kind, x, z]);
test("who lives where comes from the world and not from him: whichever way he comes there, and however often", () => {
  const { x, z } = say.start, at = (a, b) => createHomes({ seed: 4 }).near(a, b, 210, () => true).map((one) => one.key).sort(), here = at(x, z); assert.ok(here.length > 4); assert.deepEqual(here, at(x, z)); const beside = new Set(at(x + 90, z)); assert.ok(here.filter((key) => beside.has(key)).length > here.length * 0.4); assert.notDeepEqual(createHomes({ seed: 5 }).near(x, z, 210, () => true).map((one) => one.kind), createHomes({ seed: 4 }).near(x, z, 210, () => true).map((one) => one.kind));
  const now = (start) => { const { minds } = swamp(false, 5, { start }); return new Map(minds.groups.map((one) => [one.key, [one.x, one.z]])); }, a = now({ x, z }), b = now({ x: x + 60, z: z - 40 }); let both = 0; for (const [key, where] of a) if (b.has(key)) { both += 1; assert.deepEqual(where, b.get(key)); } assert.ok(both > 2);
});
test("he walks far and comes back: the same homes, and a herd he has shot is still gone", () => {
  const { minds } = swamp(false, 5), { x, z } = say.start, homes = () => minds.groups.map(({ key }) => key).sort(), was = homes(), herd = minds.groups.find(({ kind }) => kind === "walker"); for (const one of minds.all.filter(({ group }) => group === herd)) minds.wounds(one, 999, { x, z }); const goes = (to) => { for (let k = 0; k < 3; k += 1) runs(minds, 2.1, still(to, z)); };
  goes(x + 900); assert.ok(!homes().some((key) => was.includes(key))); goes(x); assert.deepEqual(homes(), was.filter((key) => key !== herd.key)); assert.ok(rest(minds).length > 3);
});
// (One who watches it from ten metres, for so long.)
const watches = (bonds, minds, one, seconds, { feeds = false, far = 10 } = {}) => { for (let t = 0; t < seconds; t += STEP) { const him = { ...still(one.x, one.z + far), turn: 0, knows: bonds.knows }; bonds.step(STEP, him, feeds); } };
test("three sights of five seconds each, from near enough, and it is studied", () => {
  const { minds } = plain([["lurker", 1, 1, [40, 50]]], { deep: 0.6 }), told = [], bonds = createBonds({ minds, tell: (what) => told.push(what) }), one = minds.all[0]; one.speed = 0; watches(bonds, minds, one, 4); one.does = "lurks"; assert.ok(!told.length); watches(bonds, minds, one, 9, { far: STUDY.near + 1 }); assert.ok(!told.length, "too far off"); watches(bonds, minds, one, 2); one.does = "eats"; watches(bonds, minds, one, 5.1); assert.deepEqual(told, ["seen", "seen"]); one.does = "comes"; watches(bonds, minds, one, 5.1); assert.deepEqual(told.slice(2), ["seen", "studied"]); assert.ok(bonds.studied("lurker"));
});
const known = () => ({ ...fresh(), seen: { walker: [5, 5, 5], lampkin: [5, 5, 5], lurker: [5, 5, 5] } });
// (He stands there, holds out a hand when one is near, and the animals do as they do.)
const stands = (minds, bonds, him, seconds) => { for (let t = 0; t < seconds; t += STEP) { him.knows = bonds.knows; bonds.step(STEP, him, true); minds.step(STEP, him); } };
for (const [kind, deep] of [["walker", 0.2], ["lampkin", -1]]) test(`a ${kind} he has studied comes to him, is fed three times a minute apart, and is his`, () => {
  const { minds } = plain([[kind, 1, kind === "walker" ? 6 : 3, [22, 24]]], { deep }), told = [], bonds = createBonds({ minds, mine: known(), tell: (what) => told.push(what) }), him = { ...still(minds.all[0].x, minds.all[0].z + 20), turn: 0 }; stands(minds, bonds, him, 50); assert.equal(told.filter((what) => what === "fed").length, 1, told.join()); assert.ok(!told.includes("tame")); stands(minds, bonds, him, 170); assert.ok(told.includes("tame"), told.join()); assert.deepEqual(bonds.mine.tame, [kind]); const mine = bonds.his[0]; assert.ok(mine.tame);
  assert.equal(minds.wounds(mine, 999, { x: 0, z: 0 }), false); assert.ok(mine.health > 0 && mine.flees > 0, "it can't die"); stands(minds, bonds, him, 200); assert.equal(told.filter((what) => what === "tame").length, 1, "one of each"); const again = plain([], { deep }); assert.equal(createBonds({ minds: again.minds, mine: bonds.mine }).his[0].kind, kind);
});
test("whoever runs or shoots near it starts the feeding over, and nobody feeds what he hasn't studied", () => {
  for (const upsets of [(bonds, him) => bonds.shot(him), (bonds, him) => { him.speed = 6; bonds.step(STEP, him); him.speed = 0; }]) { const { minds } = plain([["lampkin", 1, 1, [6, 7]]], { deep: -1 }), told = [], bonds = createBonds({ minds, mine: known(), tell: (what) => told.push(what) }), him = { ...still(0, 0), turn: 0 }; stands(minds, bonds, him, 40); assert.equal(minds.all[0].fed, 1); upsets(bonds, him); assert.equal(minds.all[0].fed, 0); assert.ok(told.includes("over")); }
  const { minds } = plain([["lampkin", 1, 1, [6, 7]]], { deep: -1 }), bonds = createBonds({ minds }), him = { ...still(0, 0), turn: 2 }; for (let t = 0; t < 40; t += STEP) { bonds.step(STEP, { ...him, turn: Math.PI + Math.atan2(minds.all[0].x, -minds.all[0].z) }, true); minds.step(STEP, him); } assert.ok(!minds.all[0].fed); assert.ok(!TAMES.kinds.includes("lurker"));
});
test("on the back of his reedwalker he is faster than on foot, and it goes into no deep water", () => {
  const { minds } = plain([], { deep: 0 }), one = minds.brings("walker"), x = one.x, z = one.z; for (let t = 0; t < 6; t += STEP) { one.ridden = true; minds.rides(one, STEP, { ahead: true, fast: true }, Math.PI / 2); minds.step(STEP, still(one.x, one.z)); } assert.ok(one.x - x > 40, `${one.x - x}`); assert.ok(Math.abs(one.z - z) < 12); const deep = swamp(false, 3, { ground: (a) => (a > 20 ? -3 : 1), sea: 0, start: { x: 0, z: 0 }, there: [] }).minds, two = deep.brings("walker"); for (let t = 0; t < 12; t += STEP) { two.ridden = true; deep.rides(two, STEP, { ahead: true, fast: true }, Math.PI / 2); } assert.ok(two.x < 21, `${two.x}`);
});
test("a herd that begins to flee near him is watched as it runs, one that begins far off isn't", () => {
  for (const [far, sees] of [[12, true], [25, false]]) { const { minds } = plain([["walker", 1, 1, [40, 50]]], { deep: 0.2 }), bonds = createBonds({ minds }), one = minds.all[0], him = { ...still(one.x, one.z + far), turn: 0 }; minds.scare(one, him, 7); for (let t = 0; t < 6.5; t += STEP) { him.turn = Math.atan2(one.x - him.x, -(one.z - him.z)); bonds.step(STEP, him); minds.step(STEP, him); } assert.equal((bonds.mine.seen.walker?.[2] || 0) >= STUDY.seconds, sees, `${far}`); }
});
test("on the globe of the game a home is at one place, whatever it is counted from, and elsewhere in another new game", () => {
  const ball = { r: 1000, km: 6.2, low: 20 }, rows = (lng, lat, dice, reach = 260) => { const site = siteOn({ ...ball, lng, lat, high: lat }), list = homesOn({ place: "p", dice, site: () => site }).near(0, 0, reach, () => true); return new Map(list.map((one) => { const up = new Vector3(one.x, Math.sqrt(site.radius ** 2 - one.x ** 2 - one.z ** 2), one.z).normalize().applyQuaternion(site.turn); assert.ok(Math.hypot(one.x, one.z) < reach + 1); return [one.key, up.toArray().map((v) => v * 6.2e6)]; })); };
  const a = rows(30, 12, "one"), b = rows(30.0009, 12.0005, "one"), c = rows(30, 12, "two"); let both = 0; assert.ok(a.size > 5, `${a.size}`); for (const [key, at] of a) if (b.has(key)) { both += 1; assert.ok(Math.hypot(...at.map((v, k) => v - b.get(key)[k])) < 0.1); } assert.ok(both > 2, `${both} of ${a.size}`); assert.notDeepEqual([...a.keys()], [...c.keys()]);
});

// The same for any creature of another world: nothing but its description is given.
const redLife = lifeOf({ kinds: { runner: fromCreature(creature("red", 2, "runner")), tank: fromCreature(creature("red", 2, "tank")), strider: fromCreature(creature("red", 2, "strider")), slender: fromCreature(creature("red", 2, "slender")), jelly: fromCreature(creature("red", 2, "jelly")) } });
const red = (there, more) => swamp(false, 3, { ground: () => 1, sea: -1e9, start: { x: 0, z: 0 }, there, life: redLife, ...more });
test("creatures of a dry world live by the same rules: a herd flees, a calm one lets him come, a hunter bites on land by day", () => {
  const near = (kind) => { const { minds } = red([[kind, 1, 3, [30, 30]]]), { x, z } = minds.groups[0], l = Math.hypot(x, z), him = { x: 0, z: 0, speed: 2, vx: (x / l) * 2, vz: (z / l) * 2 }; let least = 1e9; runs(minds, 60, him, () => { const to = minds.all.reduce((a, b) => (off(a, him) < off(b, him) ? a : b)), d = off(to, him) || 1; him.vx = ((to.x - him.x) / d) * 2; him.vz = ((to.z - him.z) / d) * 2; for (const one of minds.all) if (!(one.scared > 0)) least = Math.min(least, off(one, him)); }); return [least, minds.all.some((one) => one.scared > 0)]; };
  const [herd, fled] = near("runner"), [calm] = near("tank"); assert.ok(fled && herd > 4, `${herd}`); assert.ok(calm < herd, `${calm} ${herd}`);
  const { minds, heard } = red([["strider", 1, 1, [15, 15]]]); assert.ok(runs(minds, 40, still(0, 0)) > 0); assert.ok(heard.some(([what]) => what === "warns"));
});
test("any creature can be studied by its temper, and a tame one that is big enough bears him", () => {
  for (const [kind, { temper }] of Object.entries(redLife.kinds)) assert.deepEqual(redLife.study.sights[kind], SIGHTS[temper]); assert.ok(!redLife.tames.kinds.includes("strider")); assert.ok(redLife.kinds.runner.rides); assert.ok(!redLife.kinds.slender.rides);
  const { minds } = red([["runner", 1, 5, [20, 22]]]), told = [], bonds = createBonds({ minds, mine: { ...fresh(), seen: { runner: [5, 5, 5] } }, tell: (what) => told.push(what) }), him = { ...still(minds.all[0].x, minds.all[0].z + 20), turn: 0 };
  for (let t = 0; t < 230 && !told.includes("tame"); t += STEP) { const one = bonds.offered?.one || minds.all.find((each) => each.lured) || minds.all[0]; him.turn = Math.atan2(one.x - him.x, -(one.z - him.z)); him.knows = bonds.knows; bonds.step(STEP, him, true); minds.step(STEP, him); }
  assert.ok(told.includes("tame"), told.join()); const mine = bonds.his[0]; him.x = mine.x + 1; him.z = mine.z; assert.equal(bonds.mount(him), mine); const from = { x: mine.x, z: mine.z }; for (let t = 0; t < 4; t += STEP) minds.rides(mine, STEP, { ahead: true, fast: true }, 0); assert.ok(off(mine, from) > 15);
});
test("the bodies of other worlds stand, graze, bite and fall, a jelly too, and can be hit", (it_) => {
  // (Each body begins at a moment of its own, by Math.random: here always the same one. It lifts its head now and then while it grazes, so a whole round of that is watched.)
  it_.mock.method(Math, "random", diced(5));
  for (const kind of ["runner", "strider", "slender", "jelly"]) {
    const body = structuredClone(redLife.kinds[kind].body), of = kindOf(kind, all, [1, 0.45, 0.2].map((fine) => grownOf(body, fine)), body), { minds } = red([[kind, 1, 1, [9, 9]]]), one = minds.all[0], it = createAlive(one, of, { all, into: new Group(), ground: () => 1 });
    const steps = (n, how) => { for (let k = 0; k < n; k += 1) { Object.assign(one, how); if (one.health <= 0) one.dead += 1 / 30; it.step(1 / 30); } it.object.updateMatrixWorld(true); it.object.traverse((each) => assert.ok(each.matrixWorld.elements.every(Number.isFinite), `${kind} ${each.name}`)); };
    steps(60, { low: 0, speed: 0 }); const up = it.head[1]; steps(60, { low: 1 }); if (kind === "runner") { let least = 9; for (let k = 0; k < 360; k += 1) { steps(1, {}); least = Math.min(least, it.head[1]); } assert.ok(least < up - 0.5, `${up} ${least}`); } steps(30, { low: 0, jaw: 1 });
    const y = it.y, hit = it.meets([one.x, y, one.z + 20], [0, 0, -1], 100, rod); assert.ok(hit && Math.abs(hit.far - 20) < 4, kind); steps(60, { health: 0, dead: 0.01, jaw: 0 }); assert.ok(it.y < y, kind); it.dispose(); of.dispose();
  }
});

test("their voices follow the volume of sound effects in Settings, and are silent at none", (it_) => {
  const gains = [], started = [], param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = (kind) => { const own = new Proxy({ kind }, { get: (one, key) => (key in one ? one[key] : key === "connect" ? () => {} : key === "start" ? () => started.push(kind) : key === "stop" ? () => {} : (one[key] = param())) }); if (kind === "createGain") gains.push(own); return own; };
  const had = globalThis.AudioContext; it_.after(() => { globalThis.AudioContext = had; }); let now = 0; globalThis.AudioContext = function Heard() { return new Proxy({}, { get: (_, key) => (key === "currentTime" ? (now += 1) : key === "sampleRate" ? 800 : key === "createBuffer" ? (many, long) => ({ getChannelData: () => new Float32Array(long) }) : key.startsWith?.("create") ? () => node(key) : () => {}) }); };
  let set = 1; const voices = createVoices({ volume: () => set }); voices.wake(); const [all] = gains, says = () => voices.say("hurt", "walker", { far: 5, pan: 0 }); says(); const full = all.gain.value; assert.ok(full > 0 && started.length); set = 0.25; says(); assert.ok(Math.abs(all.gain.value - full / 4) < 1e-9); set = 0; started.length = 0; says(); assert.equal(started.length, 0);
});

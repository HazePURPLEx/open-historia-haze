import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { Quaternion, Vector3 } from "three";
import { normalizeCharacter } from "../../../runtime/character.js";
import { withItemInside, withItemState } from "../../../runtime/belongings.js";
import { ARMS, armLookOf, ARM_LOOKS, armsOfThe, armsWithHim, CARRIED_BY, looksFor } from "../../../runtime/carriedArms.js";
import { createHunter, hitHunter, HUNTER, hurtHunter, stepHunter } from "./foes.js";
import { createOne, createWays, FOLK, hears, hurtOne, stepOne } from "./folk.js";
import { readHewn } from "./hewn.js";
import { hewnParts, isHewn, isMade, readMade } from "./made.js";
import { createArm, isBuilt } from "./models.js";
import { cityOf } from "../walk/plan.js";
import { createTally } from "./tally.js";
import { createAir, LEAK } from "./leak.js";
import { flownIn, harmAt } from "./rockets.js";
import { createShooter, swept, waysOf } from "./shooter.js";
import { swungAt } from "./swing.js";

const KIT = () => normalizeCharacter({ possessions: [
  { id: "holster", name: "Shoulder holster", category: "Gear", slot: "holster", wearing: true, holds: true }, { id: "p", name: "Grandad's old thing", category: "Weapons", arm: "pistol" }, { id: "r", name: "Rifle", category: "Weapons", arm: "rifle" },
  { id: "toy", name: "Rifle of chocolate", category: "Other", carried: true }, { id: "odd", name: "Pistol", category: "Weapons", arm: "constructor", carried: true },
] });
const run = (gun, seconds, held, dt = 1 / 60) => { const out = []; for (let t = 0; t < seconds - 1e-9; t += dt) out.push(...gun.step(dt, held)); return out; };
const count = (out, type) => out.filter((one) => one.type === type).length;

test("a weapon is known by what is said on it, never by its name, only what is with him counts, and a save keeps it", () => {
  let c = KIT(); assert.deepEqual(armsWithHim(c), []); c = normalizeCharacter(withItemState(withItemInside(c, "p", "holster"), "r", "carried", { place: "right-hand" })); assert.deepEqual(armsWithHim(c).map((one) => one.id), ["r", "p"]);
  assert.deepEqual(armsWithHim(normalizeCharacter(JSON.parse(JSON.stringify(c)))).map((one) => one.arm), ["rifle", "pistol"]);
});
test("one press is one shot from a pistol; a rifle keeps firing at the rate it says, however slowly pictures come", () => {
  const p = createShooter({ kind: "pistol" }); run(p, 0.5, {}); assert.equal(count(run(p, 1, { fire: true }), "shot"), 1); run(p, 0.1, {}); assert.equal(count(run(p, 0.2, { fire: true }), "shot"), 1);
  for (const dt of [1 / 144, 1 / 60, 1 / 25]) { const r = createShooter({ kind: "rifle" }); run(r, 0.5, {}); const shots = count(run(r, 1.6, { fire: true }, dt), "shot"); assert.ok(Math.abs(shots - 20) <= 1, `${shots} at ${Math.round(1 / dt)} a second`); }
});
test("nothing ever runs empty or has to be loaded; R loads it, and a shot stops that at any time", () => {
  const r = createShooter({ kind: "rifle" }); run(r, 0.5, {}); const shots = count(run(r, 60, { fire: true }), "shot"); assert.ok(shots > 740 && shots < 760, `${shots} in a minute`);
  const b = createShooter({ kind: "beam" }); run(b, 0.5, {}); const burnt = run(b, 60, { fire: true }).reduce((sum, one) => sum + (one.harm || 0), 0); assert.ok(Math.abs(burnt / 60 - ARMS.beam.harm) < 2);
  for (const kind of ["pistol", "shotgun", "rifle", "long", "coil"]) { const g = createShooter({ kind }); run(g, 0.5, {}); g.step(1 / 60, { fire: true }); run(g, 2, {}); g.step(1 / 60, { load: true }); assert.equal(g.loading, true, kind); const out = run(g, 0.4, { fire: true }).map((one) => one.type); assert.ok(out.includes("shot"), kind); run(g, 2, {}); g.step(1 / 60, { load: true }); run(g, 4, {}); assert.equal(g.loading, false); assert.equal(g.loaded, ARMS[kind].holds); }
});
test("R pressed just after a shot is not lost", () => { const g = createShooter({ kind: "shotgun" }); run(g, 0.5, {}); g.step(1 / 60, { fire: true }); g.step(1 / 60, { load: true }); run(g, 1.2, {}); assert.equal(g.loading, true); });
test("the coil rifle charges first", () => { const c = createShooter({ kind: "coil" }); run(c, 0.5, {}); assert.deepEqual(run(c, 0.35, { fire: true }).map((one) => one.type), ["charge", "shot"]); });
test("the launcher fires one rocket at a time, which takes its time, and hits less the further off", () => {
  const g = createShooter({ kind: "launcher" }), { launcher } = ARMS; run(g, 0.5, {}); assert.equal(count(run(g, 10, { fire: true }), "shot"), 1, "one press, one rocket"); g.step(1 / 60, {}); let shots = 0; for (let n = 0; n < 600; n += 1) shots += count(g.step(1 / 60, { fire: n % 2 === 0 }), "shot"); assert.ok(shots >= 4 && shots <= 5, `${shots} in ten seconds`);
  g.step(1 / 60, { load: true }); assert.equal(g.loading, false, "nothing to load");
  assert.equal(flownIn(0, launcher.flies), 0); assert.ok(flownIn(0.25, launcher.flies) < 0.25 * launcher.flies); assert.ok(Math.abs(flownIn(1.5, launcher.flies) - flownIn(0.5, launcher.flies) - launcher.flies) < 1e-9);
  assert.deepEqual([0, 3, 6, 9].map((far) => harmAt(300, far, 6)), [300, 150, 0, 0]); assert.equal(harmAt(300, 0, 0), 0, "a struck rule hits nobody near");
});
test("a sword swings for as long as he holds the button, from one side and then the other, and reaches who is in front of him", () => {
  const g = createShooter({ kind: "blade" }), { blade } = ARMS; run(g, 0.5, {}); const sides = [], seen = []; for (let t = 0; t < 5.5; t += 1 / 60) for (const one of g.step(1 / 60, { fire: true })) { seen.push(one.type); if (one.type === "swing") sides.push(g.side); } assert.ok(sides.length >= 9 && sides.length <= 11, `${sides.length}`); assert.ok(sides.every((side, n) => !n || side === -sides[n - 1])); assert.ok(seen.every((what, n) => what === (n % 2 ? "cut" : "swing")), "each stroke cuts once");
  run(g, 1, {}); assert.equal(count(run(g, 0.1, { fire: true }), "swing"), 1); g.step(1 / 60, {}); g.step(1 / 60, { fire: true }); assert.equal(count(run(g, 2, {}), "swing"), 1, "a press during a stroke is remembered"); g.step(1 / 60, { load: true }); assert.equal(g.loading, false);
  const way = [0, 0, -1], at = (degrees, far) => [Math.sin((degrees * Math.PI) / 180) * far, -Math.cos((degrees * Math.PI) / 180) * far]; assert.ok(swept(blade, [0, 0], way, at(0, 2)) > 0); assert.ok(swept(blade, [0, 0], way, at(-50, 2.2)) > 0); assert.equal(swept(blade, [0, 0], way, at(0, 3.2)), -1); assert.equal(swept(blade, [0, 0], way, at(120, 1.5)), -1);
  const fist = new Vector3(), turn = new Quaternion(), rest = new Vector3(); swungAt(1, 1, rest, turn); for (const side of [1, -1]) { swungAt(0, side, fist, turn); assert.ok(fist.distanceTo(rest) < 1e-6, "it begins and ends at rest"); let was = null; for (let s = 0; s <= 1; s += 0.01) { swungAt(s, side, fist, turn); assert.ok([...fist.toArray(), ...turn.toArray()].every(Number.isFinite)); if (was) assert.ok(fist.distanceTo(was) < 0.09, "no jump"); was = fist.clone(); } }
});
test("aimed shots go where he looks, and none goes further off than the weapon says", () => { const way = [0.6, 0.0, -0.8]; for (const one of Object.values(ARMS)) for (const aim of [0, 1]) for (const to of waysOf(one, aim, way)) assert.ok((Math.acos(Math.min(1, to[0] * way[0] + to[1] * way[1] + to[2] * way[2])) * 180) / Math.PI <= one.wide[aim] + 0.01); });
test("a hunter finds him, bites, can be hit in the head and dies once", () => {
  const h = createHunter({ x: 0, z: -40, turn: 0, luck: 0.4 }), me = { x: 0, z: 0 }; let bitten = 0, t = 0; while (t < 14 && !bitten) { bitten += stepHunter(h, 1 / 60, { me, ground: () => 0 }); t += 1 / 60; } assert.equal(bitten, HUNTER.bite); assert.ok(t > 4 && t < 12, `${t}`);
  const s = createHunter({ x: 0, z: -10, turn: Math.PI }), head = hitHunter(s, [0, 0.66, 0], [0, 0, -1]); assert.equal(head.part, "head"); assert.ok(head.far > 8.8 && head.far < 9.4, `${head.far}`); assert.equal(hitHunter(s, [0, 1.6, 0], [0, 0, -1]), null);
  assert.equal(hurtHunter(s, 40), false); assert.equal(hurtHunter(s, 80), true); assert.equal(hurtHunter(s, 80), false);
});
const CITY = () => cityOf({ plots: "0:homes 1:homes 2:homes 5:homes 6:homes".split(" ").map((one) => { const [at, what] = one.split(":"); return { at: Number(at), what }; }), bars: { air: 0.03, warmth: 0.32, water: 0.07, life: 0 } });
test("glass cracks, then bursts; the dome empties, its passages shut, the others keep their air", () => {
  const air = createAir(CITY()); assert.ok(air.ways.length > 2); assert.equal(air.hit(0, 7, 32, [50, 6, 0]), "hole"); for (let n = 0; n < 60; n += 1) air.step(1); assert.ok(air.domes[0].air > 0.95 && air.domes[0].air < 1, "a bullet hole only whistles"); assert.equal(air.chokes(0, 0, 1), 0);
  assert.equal(air.hit(0, 7, 90, [50, 6, 0]), "burst"); assert.equal(air.hit(0, 7, 90, [50, 6, 0]), ""); let shut = 0, t = 0; while (air.domes[0].air > 0.05 && t < 900) { shut += air.step(1).length; t += 1; } assert.ok(t > 120 && t < 400, `${t} seconds`); assert.equal(shut, 1); assert.ok(air.chokes(0, 0, 1) > 5); assert.equal(air.domes[1].air, 1);
  for (const way of air.ways) assert.equal(way.shut, way.sides.includes(0)); const way = air.ways.find((one) => one.shut), at = (l) => ({ x: way.x + Math.cos(way.turn) * l, z: way.z + Math.sin(way.turn) * l }), got = air.stopped(at(-1), at(0.4).x, at(0.4).z); assert.ok(Math.hypot(got.x - at(-0.6).x, got.z - at(-0.6).z) < 1e-6);
  assert.deepEqual([air.gone(), air.gone()], [[air.domes[0].at], []], "said once"); const again = createAir(CITY(), LEAK, [air.domes[0].at]); assert.equal(again.domes[0].air, 0); assert.ok(again.ways.some((one) => one.shut)); assert.deepEqual(again.gone(), []); again.clear(); assert.equal(again.domes[0].air, 0, "a dome lost before stays lost");
  const tally = createTally(), plot = air.domes[0].at, spot = { x: air.domes[0].x, z: air.domes[0].z }; assert.equal(tally.due(99), false, "nothing to write down"); tally.told("man", { name: "Hana Kim", x: 0, z: 0 }); tally.told("man", { ...spot, choked: true, name: "Marek Wolny" }); tally.told("lost", plot); assert.equal(tally.due(5), false); assert.equal(tally.due(5), true);
  assert.deepEqual(tally.take(air), { killed: [{ name: "Hana Kim", lives: true }], lost: [{ at: plot, names: ["Marek Wolny"] }] }); assert.ok(tally.empty); tally.told("man", { ...spot, choked: true, name: "Ruth Keller" }); assert.deepEqual(tally.take(air, true), { killed: [{ name: "Ruth Keller", counted: true }], lost: [] });
  air.clear(); assert.equal(air.domes[0].air, 1); assert.ok(!air.ways.some((one) => one.shut)); assert.ok(LEAK.shuts > LEAK.thin, "there is time to breathe once they have shut");
});
test("people hear a shot and run out through a passage; whoever is shut in chokes; anyone can be shot", () => {
  const air = createAir(CITY()), clear = (x, z) => ({ x, z }), house = (x, z) => Math.abs(x) < 9 && Math.abs(z + 14) < 7, ways = createWays(air.domes[0], (x, z) => !(Math.abs(x) < 10 && Math.abs(z + 14) < 8 && !house(x, z))); assert.ok(!ways.spots.some(([x, z]) => house(x, z)), "nobody stands inside a house");
  const exits = air.ways.filter((way) => way.sides.includes(0)).map((way) => { const side = way.sides[0] === 0 ? 1 : -1, x = way.x - Math.cos(way.turn) * side * 7.6, z = way.z - Math.sin(way.turn) * side * 7.6; return { way, side, x, z, field: ways.field(x, z) }; }), all = { ways, air, exits, dome: 0, threat: { x: 0, z: 20 }, clear }, go = (one, seconds) => { for (let t = 0; t < seconds; t += 1 / 30) stepOne(one, 1 / 30, all); };
  const calm = createOne({ x: 0, z: 0 }), scared = createOne({ x: 4, z: 10 }); hears(scared, { x: 0, z: 20 }); go(calm, 12); go(scared, 25); assert.ok(calm.health === FOLK.health && air.under(calm.x, calm.z) === 0); assert.equal(scared.safe, true); assert.notEqual(air.under(scared.x, scared.z), 0);
  assert.equal(hurtOne(calm, 32, [0, 1]), false); assert.equal(hurtOne(calm, 90, [Math.sin(calm.turn), -Math.cos(calm.turn)]), true); assert.equal(calm.way, 1, "hit from behind, onto the front"); assert.equal(hurtOne(calm, 90), false);
  air.hit(0, 1, 500, [40, 5, 0]); while (air.domes[0].air > 0.3) air.step(1); const left = createOne({ x: 0, z: 5 }); for (let t = 0; t < 200; t += 1 / 10) { air.step(1 / 10); stepOne(left, 1 / 10, all); } assert.equal(left.health, 0); assert.equal(left.choked, true);
});
test("whoever strolls goes round him and round each other, and gets there", () => {
  const ways = createWays({ x: 0, z: 0 }, () => true), rest = { air: { domes: [{ open: [] }], airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) }, ways, exits: [], dome: 0, threat: { x: 0, z: 0 }, clear: (x, z) => ({ x, z }) };
  for (const beside of [0, 0.3, -0.4]) { const one = createOne({ x: beside, z: 12, luck: 0.5 }), others = [{ x: 0, z: 0 }]; one.waits = 0; one.field = ways.field(0, -12); let near = 99, last = 99; for (let t = 0; t < 40 && one.field; t += 1 / 30) { stepOne(one, 1 / 30, { ...rest, others }); near = Math.min(near, Math.hypot(one.x, one.z)); last = Math.hypot(one.x, one.z + 12); } assert.ok(near > 0.75, `${near} from him`); assert.ok(last < 2.5, `${last} from where they went`); }
});
test("a look is only a look: kept in the save, only for its own kind, and every one has its files or is built", () => {
  const c = normalizeCharacter(JSON.parse(JSON.stringify(normalizeCharacter({ possessions: [{ id: "a", name: "A", arm: "pistol", armLook: "hazard" }, { id: "b", name: "B", arm: "pistol", armLook: "gold" }, { id: "c", name: "C", arm: "rifle", armLook: "hazard" }] })))), [a, b, r] = c.possessions; assert.deepEqual([a.armLook, b.armLook, r.armLook], ["hazard", undefined, undefined]); assert.deepEqual([armLookOf(a), armLookOf(b), armLookOf(r)], ["hazard", "calibrator", "patrol"]);
  // A look that isn't open isn't his to choose, unless the weapon came with it.
  assert.deepEqual(looksFor({ arm: "rifle" }).map((one) => one.id), ["patrol", "warden", "plain"]); assert.deepEqual(looksFor({ arm: "rifle", armLook: "reef" }).map((one) => one.id), ["patrol", "warden", "plain", "reef"]);
  // Every look but our own make belongs to somebody, and what he can choose is what people make, or lay hands on.
  const owned = Object.values(CARRIED_BY).flat(); assert.deepEqual(Object.values(ARM_LOOKS).flat().map(({ id }) => id).filter((id) => id !== "plain" && !owned.includes(id)), []); for (const who of Object.keys(CARRIED_BY)) assert.ok(armsOfThe(who).every(({ kind, look }) => ARM_LOOKS[kind].some((one) => one.id === look)), who); assert.deepEqual(armsOfThe("ouranth"), []); assert.deepEqual(armsOfThe("ash"), [{ kind: "coil", look: "ash" }]);
  assert.deepEqual(Object.keys(ARM_LOOKS), Object.keys(ARMS)); const files = new URL("../../../../public/space-age/arms/", import.meta.url), all = Object.values(ARM_LOOKS).flat().map(({ id }) => id).filter((id) => id !== "plain"); assert.equal(new Set(all).size, all.length); assert.equal(isMade("plain"), false);
  // Those cut of small faces: only a shape, and what moves on it is cut out.
  for (const id of all.filter(isHewn)) { const file = fs.readFileSync(new URL(`${id}.bin`, files)), buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), read = readHewn(buffer), parts = hewnParts(id, buffer); assert.ok(parts.body && parts.trigger && parts.chain, id); for (const shape of Object.values(parts)) { assert.ok(shape.attributes.position.count > 100, id); for (const name of ["position", "normal"]) assert.ok(shape.attributes[name].array.every(Number.isFinite), `${id} ${name}`); shape.dispose(); } assert.ok(read.faces.length > 0 && parts.body.userData.lamps.length === 1, id); }
  for (const id of all.filter((one) => isMade(one) && !isHewn(one))) { const file = fs.readFileSync(new URL(`${id}.bin`, files)), made = readMade(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)); assert.ok(made.parts.body && made.parts.slide && made.parts.trigger && made.parts.mag, id); for (const name of ["colour", "faces", "surface", "glow"]) assert.ok(fs.existsSync(new URL(`${id}-${name}.webp`, files)), `${id} ${name}`); }
  // The others are built: whole numbers everywhere, the muzzle in front, the eye over it, a hand under it.
  for (const [kind, looks] of Object.entries(ARM_LOOKS)) for (const { id } of looks.filter((one) => one.id !== "plain" && !isMade(one.id))) {
    assert.ok(isBuilt(id), id); const made = createArm(kind, { stuff: null, look: id }); assert.equal(made.look, id); if (kind === "blade") assert.ok(made.muzzle.y > 0.3 && made.hold === "none", id); else assert.ok(made.muzzle.z < -0.25 && made.sight.y > made.muzzle.y && made.fore.z < -0.1 && made.fore.z > made.muzzle.z, id);
    made.group.traverse((one) => { if (one.isMesh) for (const name of ["position", "normal"]) assert.ok(one.geometry.attributes[name].array.every(Number.isFinite), `${id} ${name}`); if (one.isMesh) { const { array } = one.geometry.attributes.normal; let none = 0; for (let n = 0; n < array.length; n += 3) none += Math.hypot(array[n], array[n + 1], array[n + 2]) < 0.2; assert.equal(none, 0, `${id}: every point faces some way, or it is drawn as a speck`); } }); assert.ok(made.lamps.every((one) => one.r > 0 && one.a.concat(one.b, one.colour).every(Number.isFinite)), id); made.dispose();
  }
});

test("what a gun is made of and the air it is seen through name no uniform twice: such a gun isn't drawn at all", async () => {
  const [{ SKY }, kit] = await Promise.all([import("../walk/air.js"), import("node:fs").then((fs) => fs.readFileSync(new URL("./kit.js", import.meta.url), "utf8"))]);
  const named = (text) => [...text.matchAll(/uniform \w+ ([\w, ]+);/g)].flatMap(([, names]) => names.split(",").map((name) => name.trim()));
  const own = named(kit.match(/varying vec4 vStuff;uniform sampler2D grain;.*?\$\{SKY\}/)[0]), air = named(SKY);
  assert.ok(own.includes("glow") && air.length > 5); assert.deepEqual(own.filter((name) => air.includes(name)), []);
});

/*! Open Historia — tests of what is only to be seen in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fieldNamed, fieldsOf } from "../../../runtime/space/age/fields.js";
import { REGIONS } from "../../../runtime/space/age/galaxyShape.js";
import { starsIn } from "../../../runtime/space/age/farStars.js";
import { placeAt } from "../../../runtime/space/places.js";
import { homeOf, homeWorlds } from "../../../runtime/space/age/homes.js";
import { KINDS, regionOfStar, STARS, starNamed, starOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { EXOTIC, exoticOf } from "../world/exotic.js";
import { TYPES, typeOf, VIOLET } from "../world/worldTypes.js";
import { cometAt, cometsOf } from "./comets.js";
import { darkUnder, HOLES, holeNamed, holesIn, holeSeen, holeSize, holeUnder, LIGHT_WIDE, NEAREST, offIt } from "./holes.js";

const some = [...STARS, ...[1, 77, 120, 240, 300, 400].flatMap((n) => starsIn(n))];

test("the great black hole is in the middle, larger than any other close by, and each one is found by its key and its region", () => {
  const [great, ...others] = HOLES; assert.ok(great.great && great.x === 0 && great.y === 0 && !others.some((one) => one.great));
  for (const one of others.slice(0, 12)) assert.ok(holeSize(great, NEAREST, 900, 900) > holeSize(one, NEAREST, 900, 900));
  for (const one of HOLES) { assert.equal(holeNamed(one.key), one); assert.ok(one.region === 0 || holesIn(one.region).includes(one)); }
  assert.equal(new Set(HOLES.map(({ name }) => name)).size, HOLES.length); assert.equal(holeNamed("sun"), null); assert.equal(holeNamed(undefined), null);
  // (Nothing of the game takes one for a star or a place.)
  assert.equal(starNamed(great.key), null); assert.ok(holesIn(REGIONS[3].n).length <= HOLES.length);
});

test("a point anywhere on a black hole as it is drawn is on the hole, whatever star lies behind it, and beside it the nearest star is taken", () => {
  const hole = { one: HOLES[0], at: { x: 500, y: 400 }, size: 100 }, star = { one: { key: "s" }, at: { x: 560, y: 400 }, size: 20 }, rows = [star, hole];
  assert.equal(offIt(hole, 560, 400), 0); assert.equal(offIt(star, 563, 404), 5); assert.equal(holeUnder(rows, 560, 400), hole);
  assert.equal(offIt(hole, 500 + 100 * LIGHT_WIDE + 7, 400), 7); assert.equal(holeUnder(rows, 500 + 100 * LIGHT_WIDE + 7, 400), null); assert.equal(holeUnder([star], 560, 400), null);
  assert.equal(darkUnder(rows, 560, 400), hole); assert.equal(darkUnder(rows, 610, 400), null); assert.equal(holeUnder(rows, 610, 400), hole);
});

test("the great black hole keeps to its size: nothing of it on the galaxy map, then it grows evenly out of nothing", () => {
  const size = (far) => holeSize(HOLES[0], far, 1570, 900);
  for (const far of [150000, 9000, 700, 60]) assert.equal(holeSeen(size(far)), 0, String(far));
  for (let far = 40; far > NEAREST; far *= 0.8) { assert.ok(Math.abs(size(far * 0.8) / size(far) - 1.25) < 1e-9); assert.ok(holeSeen(size(far * 0.8)) >= holeSeen(size(far))); }
  assert.equal(holeSeen(size(1)), 1); assert.ok(size(NEAREST) > 130);
});

test("asteroid fields: three round the Sun, the same ones each time, each found by its key, and no place to land", () => {
  assert.deepEqual(fieldsOf("sun").map(({ key }) => key), ["f:sun:1", "f:sun:2", "f:sun:3"]); let many = 0;
  for (const { key } of some) for (const one of fieldsOf(key)) { many += 1; assert.equal(fieldNamed(one.key), one); assert.equal(one.star, key); assert.ok(one.name && one.says); assert.ok(!one.by || worldsRound(key).some((world) => world.key === one.by && world.kind === "giant")); assert.ok(!starOf(one.key)); assert.ok(!placeAt(one.key)); }
  assert.ok(many > some.length * 0.5, String(many)); assert.equal(fieldNamed("f:sun:9"), null); assert.equal(fieldNamed("mars"), null); assert.equal(fieldNamed(""), null); assert.deepEqual(fieldsOf("hole:0"), []);
});

test("each world has a look of its own kind, the same one each time, and every look there is comes up", () => {
  const met = new Set(); for (const { key } of some) for (const world of worldsRound(key)) { const it = typeOf(world); assert.ok(Object.hasOwn(KINDS, world.kind)); if (it.name) met.add(`${world.kind}:${it.name}`); assert.equal(typeOf(world), it); }
  for (const [kind, all] of Object.entries(TYPES)) for (const { name } of all) assert.ok(met.has(`${kind}:${name}`), `${kind}: ${name}`);
});

test("the eight exotic kinds can each be found near the Sun, on a world of a kind that suits it, and what a world is worth stays as it was", () => {
  const met = new Set(); for (const { key } of STARS) for (const world of worldsRound(key)) { const it = exoticOf(world); if (!it) continue; met.add(it.exotic); assert.equal(typeOf(world).exotic, it.exotic); assert.equal(exoticOf(world), it); }
  assert.deepEqual([...met].sort(), Object.keys(EXOTIC).sort()); assert.equal(exoticOf({ key: "mars", kind: "rock" }), null);
});

test("the violet giant is one named world, in the part of the galaxy the Liss live in, and is worth what any giant is", () => {
  const it = placeAt(VIOLET); assert.equal(it.kind, "giant"); assert.equal(it.name, "Belebex V"); assert.equal(exoticOf(it), null); assert.equal(regionOfStar(starOf(VIOLET)), regionOfStar(starOf(homeOf("liss")))); assert.ok(!homeWorlds().includes(VIOLET));
  assert.equal(typeOf(it).globe, "violet"); assert.equal(typeOf(it), typeOf({ ...it })); for (const { key } of some) for (const world of worldsRound(key)) assert.notEqual(typeOf(world).globe, "violet");
});

test("Halley's Comet is near the Sun in the summer of 2061 and far out in 2027", () => {
  const halley = cometsOf({ key: "sun", sun: true }).find(({ name }) => /Halley/.test(name)); assert.ok(cometAt(halley, "2061-07-28").tail > 0.5); assert.ok(cometAt(halley, "2027-02-20").tail < 0.05);
});
test("a belt lies outside a world that is there, at every star, also where two worlds go round each other", () => {
  let twins = 0;
  for (const { key } of [...STARS, ...REGIONS.flatMap(({ n }) => starsIn(n))]) { const all = worldsRound(key), own = all.filter(({ twinOf }) => !twinOf); if (own.length < all.length) twins += 1; for (const one of fieldsOf(key)) assert.ok(one.by ? own.some((row) => row.key === one.by) : own[one.after], one.key); }
  assert.ok(twins > 50);
});

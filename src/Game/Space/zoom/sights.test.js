/*! Open Historia — tests of what is only to be seen in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fieldNamed, fieldsOf } from "../../../runtime/space/age/fields.js";
import { REGIONS } from "../../../runtime/space/age/galaxyShape.js";
import { starsIn } from "../../../runtime/space/age/farStars.js";
import { placeAt } from "../../../runtime/space/places.js";
import { KINDS, STARS, starNamed, starOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { TYPES, typeOf } from "../world/worldTypes.js";
import { cometAt, cometsOf } from "./comets.js";
import { darkUnder, HOLES, holeNamed, holesIn, holeSize, holeUnder, LIGHT_WIDE, NEAREST, offIt } from "./holes.js";

const some = [...STARS, ...[1, 77, 240, 400].flatMap((n) => starsIn(n))];

test("the great black hole is in the middle, larger than any other from anywhere, and each one is found by its key and its region", () => {
  const [great, ...others] = HOLES; assert.ok(great.great && great.x === 0 && great.y === 0 && !others.some((one) => one.great));
  for (const far of [60000, 9000, 700, 30, NEAREST]) for (const one of others.slice(0, 12)) assert.ok(holeSize(great, far, 900, 900) > holeSize(one, far, 900, 900), String(far));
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

test("asteroid fields: three round the Sun, the same ones each time, each found by its key, and no place to land", () => {
  assert.deepEqual(fieldsOf("sun").map(({ key }) => key), ["f:sun:1", "f:sun:2", "f:sun:3"]); let many = 0;
  for (const { key } of some) for (const one of fieldsOf(key)) { many += 1; assert.equal(fieldNamed(one.key), one); assert.equal(one.star, key); assert.ok(one.name && one.says); assert.ok(!one.by || worldsRound(key).some((world) => world.key === one.by && world.kind === "giant")); assert.ok(!starOf(one.key)); assert.ok(!placeAt(one.key)); }
  assert.ok(many > some.length * 0.5, String(many)); assert.equal(fieldNamed("f:sun:9"), null); assert.equal(fieldNamed("mars"), null); assert.equal(fieldNamed(""), null); assert.deepEqual(fieldsOf("hole:0"), []);
});

test("each world has a look of its own kind, the same one each time, and every look there is comes up", () => {
  const met = new Set(); for (const { key } of some) for (const world of worldsRound(key)) { const it = typeOf(world); assert.ok(Object.hasOwn(KINDS, world.kind)); if (it.name) met.add(`${world.kind}:${it.name}`); assert.equal(typeOf(world), it); }
  for (const [kind, all] of Object.entries(TYPES)) for (const { name } of all) assert.ok(met.has(`${kind}:${name}`), `${kind}: ${name}`);
});

test("Halley's Comet is near the Sun in the summer of 2061 and far out in 2027", () => {
  const halley = cometsOf({ key: "sun", sun: true }).find(({ name }) => /Halley/.test(name)); assert.ok(cometAt(halley, "2061-07-28").tail > 0.5); assert.ok(cometAt(halley, "2027-02-20").tail < 0.05);
});

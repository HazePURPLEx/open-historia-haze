/*! Open Historia — tests of the red colony's shapes, and of roads on any world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { KITS, shapesOf } from "./kit.js";
import { redShapes, ROOM } from "./kitRed.js";
import { createLand } from "./land.js";
import { trailAt } from "./landPeaks.js";
import { HALF, laidWays, lineOf, STEEP } from "./roads.js";
import { allShapes, besidePage, FINE, shapeNumbers } from "./shapeAsked.js";
import { foundIn, ROW } from "./spread.js";
import greymoon from "./worlds/greymoon.js";
import redland from "./worlds/redland.js";

const kit = redShapes(), at = (g) => { g.computeBoundingBox(); return g.boundingBox; };
test("every shape is whole in every fineness, fits what a piece may hold, and grows simpler", () => {
  for (const [name, [make, far]] of Object.entries(kit)) { let last = Infinity; far.forEach((_, n) => { const g = make(FINE[n]), { position, normal } = g.attributes; assert.ok(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite), name); assert.ok(position.count < 65536, name); const many = g.index.count / 3; assert.ok(many <= last, `${name}: ${many} after ${last}`); assert.ok(many < [42000, 9000, 4200, 4000][n], `${name} ${n}: ${many}`); last = many; }); }
});
test("it can be made beside the page", () => { const say = { kit: "red" }, shapes = allShapes(say); for (const name of ["red-small", "red-kerb0"]) { assert.ok(besidePage(name)); assert.ok(Object.keys(shapeNumbers(shapes, name)).length > 4); } });
test("each building's door looks to -z, it stands in the ground and inside its room", () => {
  assert.deepEqual(Object.keys(ROOM).sort(), Object.keys(kit).filter((name) => !/lamp|kerb|slab|wheels/.test(name)).sort());
  for (const [name, [flat, door]] of Object.entries(ROOM)) { const { min, max } = at(kit[name][0](0.5)); assert.ok(min.y < -0.3, `${name} stands in the ground`); assert.ok(max.y > 4, name); assert.ok(door < flat && -min.z > door - 1.2, `${name}: its door at ${door}, it reaches to ${min.z}`); assert.ok(Math.max(-min.x, max.x, -min.z, max.z) < flat + 0.5, `${name}: ${flat}`); }
});
test("a world's dyes are its own earth's", () => { const mean = (g) => { const { array } = g.attributes.dye; let r = 0, b = 0; for (let n = 0; n < array.length; n += 3) { r += array[n]; b += array[n + 2]; } return r / b; }; assert.ok(mean(redShapes({ earth: ["#5a6f9c"] })["red-small"][0](0.5)) < mean(kit["red-small"][0](0.5)) * 0.85); });
test("a world may have several kits", () => { const both = allShapes({ kit: ["ruins", "red"] }); assert.ok(both["red-small"] && Object.keys(KITS.ruins()).every((name) => both[name])); assert.ok(Object.keys(shapesOf()).every((name) => both[name])); });

const ways = [{ along: [[520, -50], [560, -45], [600, -50], [680, -56]] }, { along: [[600, -50], [604, -90], [590, -140]] }, { kind: "path", along: [[560, -30], [560, -45]] }];
for (const [name, say, by] of [["grey moon", greymoon, 0], ["red tables", redland, -1340]]) test(`roads on the ${name}: even across, never too steep, free of growth, joined to each other`, () => {
  const said = laidWays(say, ways.map((way) => ({ ...way, along: way.along.map(([x, z]) => [x + by, z + 50]) }))), land = createLand(said); assert.equal(said.ways.length, 3); assert.equal(say.land.length + 3, said.land.length); assert.equal(createLand(say).height(0, 0), createLand(say).height(0, 0));
  for (const { half, along } of said.ways) for (let n = 1; n < along.length; n += 1) { const [ax, az, ay] = along[n - 1], [bx, bz, by_] = along[n], l = Math.hypot(bx - ax, bz - az), x = (ax + bx) / 2, z = (az + bz) / 2, y = land.height(x, z); assert.ok(Math.abs(by_ - ay) / l < STEEP + 0.02, "not too steep"); assert.ok(land.trodden(x, z) < 0); for (const side of [-1, 1]) assert.ok(Math.abs(land.height(x + (side * half * 0.8 * (bz - az)) / l, z - (side * half * 0.8 * (bx - ax)) / l) - y) < 0.35, `even at ${x}, ${z}`); }
  const [main, side] = said.ways, end = side.along[0]; assert.ok(trailAt(end[0], end[1], main).off < 0.3 && Math.abs(trailAt(end[0], end[1], main).y - end[2]) < 0.3, "it begins on the other");
  const shapes = allShapes(said), lists = foundIn(land); for (const [shape, list] of Object.entries(lists)) { assert.ok(shapes[shape], shape); assert.ok(list.every(Number.isFinite)); } for (const k of [0, 1, 2]) for (let n = 0; n < lists[`red-kerb${k}`].length; n += ROW) { const [x, , z] = lists[`red-kerb${k}`].slice(n, n + 3); for (const one of said.ways) assert.ok(trailAt(x, z, one).off > one.half - 0.1, "no stone lies on a way"); }
});
test("a line goes through its points, and what has no length is left out", () => { const points = [[0, 0], [20, 0], [22, 14]], line = lineOf(points); for (const [x, z] of points) assert.ok(line.some((one) => Math.hypot(one[0] - x, one[1] - z) < 1e-6)); assert.equal(laidWays(greymoon, [{ along: [[3, 3]] }]).ways.length, 0); assert.ok(HALF.road > HALF.path); });
test("lamps, stones, tracks and slabs can be left out", () => { const bare = laidWays(greymoon, [{ along: ways[0].along, lamps: 0, kerbs: false, wheels: false }]); assert.equal(bare.finds.length, greymoon.finds.length); assert.equal(bare.trails.length, greymoon.trails.length); });

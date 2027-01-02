import assert from "node:assert/strict";
import test from "node:test";
import { bodiesCut, cornered, onEachOther, standing } from "../../../../../scripts/space-age/ordin/clips.mjs";
import { createCity, lineOf } from "../city.js";
import { createLand } from "../land.js";
import { OF } from "../net.js";
import { FINE } from "../shapeAsked.js";
import { createStops } from "../stops.js";
import { ordinShapes } from "./ordinKit.js";
import { PLACES, ROUND, STREET } from "./ordinPlan.js";
import say from "./ordinSay.js";
import { FILE, marching } from "./ordinSoldiers.js";
import { grown } from "./ordinTree.js";

const shapes = ordinShapes(), { city } = say;
test("names only shapes there are", () => {
  for (const { shape } of city.marks) assert.ok(shapes[shape], shape); for (const { shapes: rows } of city.districts) for (const [name] of rows) assert.ok(shapes[name], name); for (const { shape } of city.lanes) assert.ok(shapes[shape], shape);
});
test("every shape is whole in each fineness, never finer far off, and has no colour", () => {
  for (const [name, [make, far]] of Object.entries(shapes)) { let was = 1e9; for (const [n, to] of far.entries()) { if (!to) continue; const g = make(FINE[n]), many = g.index.count / 3, { array } = g.attributes.position; assert.ok(many > 0 && many <= was, `${name} ${n}: ${many}`); was = many; assert.ok(array.every(Number.isFinite), name); const { array: dye } = g.attributes.dye, { array: kind } = g.attributes.stuff; for (let k = 0; k < dye.length; k += 3) if (kind[(k / 3) * 4] !== OF.light) assert.ok(Math.max(dye[k], dye[k + 1], dye[k + 2]) - Math.min(dye[k], dye[k + 1], dye[k + 2]) < 32, `${name}: grey`); } }
});
test("one can stand in all four places, and the soldiers walk through nothing", () => {
  const land = createLand(say), stops = createStops(land, (name) => shapes[name]?.[3] || 0, { tops: () => null }), made = createCity(city, say.seed);
  for (let i = -1; i <= 0; i += 1) for (let j = -1; j <= 0; j += 1) { const got = made.rowsIn(i, j); stops.add(`${i},${j}`, Object.entries(got)); }
  const free = (x, z, r) => { const to = stops.clear(x, z, r, 0); return Math.hypot(to.x - x, to.z - z) < 0.01; }; for (const [name, { x, z }] of Object.entries(PLACES)) assert.ok(free(x, z, 0.35), name);
  const line = lineOf(ROUND.map(([x, z]) => [x, 0, z])); for (let s = 0; s < line.long; s += 0.5) marching(line, s / 1.22, (x, z) => { if (z > STREET.north + 1) assert.ok(free(x, z, 0.5), `${x.toFixed(1)}, ${z.toFixed(1)}`); }); assert.ok(FILE.deep * FILE.begin.length < 20);
});
test("the tree is the same every time", () => { const one = grown(); assert.ok(one.at.length > 1000 && one.tips.length > 100); assert.deepEqual(grown().at.slice(-5), one.at.slice(-5)); });
test("nothing flickers: no two sides lie in one plane on top of each other", () => assert.deepEqual(onEachOther(standing()), []));
test("nor in the corner in full detail, where lines and lamps lie a little off what carries them", () => assert.deepEqual(onEachOther(cornered(["corner"]), 0.0009), []));
test("nothing cuts anybody, standing or on his way, and nobody walks into another", async () => { const { cut, near } = await bodiesCut({ room: 0.45 }); assert.deepEqual(cut, []); assert.deepEqual(near, []); });

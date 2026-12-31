/*! Open Historia — checks where everything in a colony stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node --test townPlan.check.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { DISTRICTS, colonyBy } from "../../../../../src/runtime/space/age/colony.js";
import { besidePlot, PLOTS_MOST } from "../../../../../src/runtime/space/age/plots.js";
import { KINDS as COLONIES } from "../page/kinds.js";
import { KINDS, lotAt, lotOf, PAD, STREET, townPlan } from "./townPlan.js";

const SEEDS = [0, 7, 1234, 9972], KEYS = DISTRICTS.map(({ key }) => key), DAY = "2099-03-01", far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), any = (n, seed) => { let was = seed + 1; return Array.from({ length: n }, (_, at) => { was = (was * 16807) % 2147483647; return { at, what: KEYS[was % KEYS.length], since: `${2030 + at}-01-01`, on: `${2030 + at}-06-01` }; }); };
const corners = ({ x, z, turn, wide, long }) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ x: x + (a * wide * Math.cos(turn) + b * long * Math.sin(turn)) / 2, z: z + (-a * wide * Math.sin(turn) + b * long * Math.cos(turn)) / 2 }));
const within = (p, box, more = 0) => { const dx = p.x - box.x, dz = p.z - box.z; return Math.abs(dx * Math.cos(box.turn) - dz * Math.sin(box.turn)) < box.wide / 2 + more && Math.abs(dx * Math.sin(box.turn) + dz * Math.cos(box.turn)) < box.long / 2 + more; };
const STREETS = { x: 0, z: (STREET.from + STREET.to) / 2, turn: 0, wide: STREET.half * 2, long: STREET.from - STREET.to }, onLine = (line) => line.slice(1).flatMap((to, n) => Array.from({ length: 12 }, (_, k) => ({ x: line[n].x + ((to.x - line[n].x) * k) / 12, z: line[n].z + ((to.z - line[n].z) * k) / 12 })));

const crosses = ([a, b], [c, d]) => { const side = (p, q, r) => (q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x); return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0; };

test("every kind of building of the game has its place, and nothing else", () => assert.deepEqual(Object.keys(KINDS).sort(), [...KEYS].sort()));
test("lots never touch, the landing place stays free, and lots that touch by their numbers lie beside each other", () => {
  for (const seed of SEEDS) for (let a = 1; a < PLOTS_MOST; a += 1) {
    const own = lotOf(a, seed); assert.ok(far(own, PAD) > 23 + PAD.r, `${a} on the landing place`); assert.ok(Math.abs(own.x) > STREET.half + 23 || own.z < STREET.to - 23 || own.z > STREET.from + 23, `${a} in the street`);
    for (let b = 1; b < a; b += 1) assert.ok(far(own, lotOf(b, seed)) > 46, `${a} and ${b}`); for (const b of besidePlot(a)) if (b) assert.ok(far(own, lotOf(b, seed)) < 105, `${a} is far from ${b}`); assert.equal(lotAt(own.x, own.z, seed), a);
  }
});
test("whatever stands stays where it is as the colony grows, its streets too, and each building without a roof over its way has a road to the airlock that runs through none", () => {
  for (const seed of SEEDS) { const all = any(PLOTS_MOST, seed); let before = [], links = [];
    for (const n of [0, 1, 4, 7, 19, 37, PLOTS_MOST]) {
      const plan = townPlan({ plots: all.slice(0, n) }, DAY, seed), boxes = plan.stands.filter(({ at }) => at); assert.equal(plan.stands.length, n);
      for (const one of before) { const now = plan.stands.find(({ at }) => at === one.at); assert.deepEqual([now.x, now.z, now.turn], [one.x, one.z, one.turn]); } before = plan.stands;
      for (const one of boxes) { for (const p of corners(one)) for (const other of [STREETS, ...boxes]) assert.ok(other === one || !within(p, other), `${one.at} in ${other.at}`); if (!one.roof) assert.ok(plan.roads.some(({ at }) => at === one.at), `no road to ${one.at}`); }
      for (const { at, line } of plan.roads) { assert.ok(Math.abs(line.at(-1).x) < 1 && line.at(-1).z > STREET.from); for (const p of onLine(line)) { assert.ok(far(p, PAD) > PAD.r + 1.5, `road of ${at} crosses the landing place`); for (const box of [STREETS, ...boxes]) assert.ok(!within(p, box, 1.8), `road of ${at} runs through ${box.at ?? "the street"}`); } }
      for (const { at, over, line } of plan.glass) { assert.ok(!over || plan.glass.some((one) => one.at === over)); for (const p of onLine(line)) for (const box of boxes) assert.ok(box.at === at || box.at === over || !within(p, box, 2), `glass of ${at} runs through ${box.at}`); }
      for (const [k, one] of plan.glass.entries()) for (const other of plan.glass.slice(0, k)) assert.ok(!crosses(one.line, other.line), "two glass streets cross"); for (const one of links) assert.ok(plan.glass.some(({ at, over }) => at === one.at && over === one.over), `the street of ${one.at} moved`); links = plan.glass;
    }
  }
});
test("the same colony gives the same town, and every kind of colony a save can hold has one", () => { for (const [kind, make] of Object.entries(COLONIES)) { const { world, id, date } = make(), colony = colonyBy(world, id) || { plots: [] }, one = townPlan(colony, date, 5); assert.deepEqual(one, townPlan(JSON.parse(JSON.stringify(colony)), date, 5), kind); assert.equal(one.stands.length, colony.plots.length); assert.ok(!JSON.stringify(one).includes("null"), kind); } });

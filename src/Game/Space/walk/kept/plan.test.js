/*! Open Historia — test that one can walk everywhere in the Ordin's city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { createWalker } from "../walker.js";
import { carrier, core, KINDS, road } from "./built.js";
import { marchAt, PACE } from "./march.js";
import { AVENUE, BLOCK, BLOCKS, CORE, EDGE, groundOf, HALL, lotAt, MARCH, PITCH, ROADS, SPIRE, STAIR, STANDING, TERRACE, WAITING } from "./plan.js";
import { createWays } from "./solid.js";
import { HALF, HIGH, spire } from "./spire.js";
import { bastion, hall, inHall, plinth, terrace } from "./terrace.js";

const many = ({ shapes }) => shapes.reduce((sum, net) => sum + net.index.count / 3, 0), NORTH = 0, EAST = Math.PI / 2, SOUTH = Math.PI, WEST = -Math.PI / 2;
/** Somebody runs from a place, one way, for so many metres. */
const run = (from, turn, long, solid = createWays()) => { const walker = createWalker({ ...from, turn, solid, ground: groundOf, edge: EDGE }); for (let n = 0; n < (long / 6) * 20 + 10; n += 1) walker.step(0.05, { ahead: true, fast: true }); return walker.me; };

test("one runs down the avenue from the great tower to the gate of the core, and no farther", () => {
  const me = run({ x: 2, z: SPIRE.z - HALL.well - 8 }, NORTH, 2800); assert.ok(me.z < CORE.z + 185, `came to ${me.z}`); assert.ok(me.z > CORE.z + 165, "the core holds"); assert.ok(Math.abs(me.x - 2) < 0.5); assert.equal(Math.round(me.y), 0);
});
test("one walks into the hall of the great tower, round the pillar in its middle and out on the west and the east", () => {
  const solid = createWays(), at = run({ x: 0, z: SPIRE.z - 260 }, SOUTH, 400, solid); assert.ok(Math.abs(at.z - (SPIRE.z - 3.7)) < 1, `the pillar holds, ${at.z}`);
  for (const [turn, way] of [[WEST, -1], [EAST, 1]]) { const me = run({ x: way * 8, z: SPIRE.z - 9 }, turn, 220, solid); assert.ok(me.x * way > HALF + 60, `out at ${me.x}`); } const south = run({ x: 9, z: SPIRE.z }, SOUTH, 120, solid); assert.ok(Math.abs(south.z - (SPIRE.z + HALL.wall)) < 1, "the south gate is only to be looked into");
  const wall = run({ x: 0, z: SPIRE.z - 60 }, EAST, 60, solid); assert.ok(wall.x < HALL.half, "the walls of the hall hold"); const outside = run({ x: 60, z: SPIRE.z - 200 }, SOUTH, 160, solid); assert.ok(outside.z < SPIRE.z - HALF + 6, "and so does the tower from outside");
});
test("steps lead up to every block along the avenue, and only the steps do", () => {
  // (A pillar of the raised road stands before the middle of the steps: one goes up beside it.)
  const solid = createWays();
  for (const lot of BLOCKS.filter(({ i, x, z }) => i === 1 && Math.hypot(x, z) < EDGE - 80)) {
    const side = Math.sign(lot.x), up = run({ x: side * (AVENUE - STAIR.long - 2), z: lot.z + 4.5 }, side * EAST, STAIR.long + 5, solid); assert.ok(Math.abs(up.y - TERRACE) < 0.1, `${lot.x}, ${lot.z}: ${up.y}`); assert.ok(Math.abs(up.x) > AVENUE, "stands on the block");
    const not = run({ x: side * (AVENUE - 5), z: lot.z + 30 }, side * EAST, 14, solid); assert.ok(Math.abs(not.x) < AVENUE && not.y < 0.1, "the wall with the niches holds");
  }
});
test("nothing stands in the way in the middle of the streets, and the ground there is level", () => {
  const solid = createWays(), free = (x, z) => { const to = solid.clear(x, z, 0.34, 0); return Math.hypot(to.x - x, to.z - z) < 0.02 && groundOf(x, z) === 0; };
  for (let k = -6; k <= 12; k += 1) for (let x = 38; x < 620; x += 4) assert.ok(free(x, -k * PITCH) || Math.hypot(x, -k * PITCH - SPIRE.z) < 200, `street across ${k} at ${x}`);
  for (let i = 1; i <= 4; i += 1) for (const side of [-1, 1]) for (let z = -1200; z < 700; z += 4) assert.ok(free(side * (AVENUE + BLOCK + 14 + (i - 1) * PITCH), z), `street ${side * i} at ${z}`);
  for (const x of [-20, -11, 0, 11, 20]) for (let z = 800; z > -1700; z -= 3) assert.ok(free(x, z), `avenue at ${x}, ${z}`); assert.ok(!free(ROADS.x + 1.1, ROADS.from - ROADS.by / 2), "the pillars of the raised roads hold");
});
test("whoever runs and jumps about falls off no block and gets into nothing", () => {
  let seed = 7; const luck = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, solid = createWays(), up = (x, z) => groundOf(x, z) === TERRACE, starts = [...[576, 408, -425, -1185].flatMap((z) => [-1, 1].map((s) => [s * 37, z])), ...BLOCKS.filter(({ x, z }) => Math.hypot(x, z) < EDGE - 200).filter((_, n) => n % 9 === 0).map(({ x, z, side = Math.sign(x) }) => [x - side * (BLOCK / 2 - 0.6), z + 5])]; let left = 0;
  for (const gravity of [9.81, 3.5]) for (const [x, z] of starts) for (const jumps of [false, true]) {
    const one = createWalker({ x, z, turn: luck() * 6.28, solid, ground: groundOf, edge: EDGE, gravity }), { me } = one; assert.ok(up(x, z)); let was = groundOf(x, z);
    for (let k = 0; k < 900; k += 1) { if (luck() < 0.03) me.turn += (luck() - 0.5) * 3; one.step(1 / 30, { ahead: true, fast: true, jump: jumps && luck() < 0.15 }); const now = groundOf(me.x, me.z), at = `${me.x.toFixed(2)}, ${me.z.toFixed(2)}`; assert.ok(Math.abs(was - now) < 0.6, `off a block at ${at}`); if (now === 0 && was > 0) left += 1; was = now; const free = solid.clear(me.x, me.z, 0.2, me.y); if (!me.air && Math.abs(me.y - now) < 0.1) assert.ok(Math.hypot(free.x - me.x, free.z - me.z) < 0.25, `in a wall at ${at}`); }
  }
  assert.ok(left > 5, "and the steps still lead down");
});
test("what stands on a block stays on it, and no block stands where the core or the great tower does", () => {
  const feet = {}; for (const [kind, make] of Object.entries({ ...KINDS, obelisk: bastion })) feet[kind] = make(true).shapes.flatMap((net) => { const p = net.attributes.position.array; return Array.from({ length: p.length / 3 }, (_, n) => [p[n * 3], p[n * 3 + 1], p[n * 3 + 2]]).filter(([, y]) => y < 8); });
  for (const { kind, x, z, turn } of STANDING) { const lot = lotAt(x, z), c = Math.cos(turn), s = Math.sin(turn), [ox, oz] = kind === "obelisk" ? [0, 0] : [x - lot.x, z - lot.z]; for (const [px, , pz] of feet[kind]) { const u = Math.abs(ox + px * c - pz * s), v = Math.abs(oz + px * s + pz * c); assert.ok(u < BLOCK / 2 && v < BLOCK / 2 && u + v < BLOCK - 5.9, `${kind} at ${x}, ${z} hangs over the street`); } } for (const { x, z } of BLOCKS) { assert.ok(Math.hypot(x, z - CORE.z) > CORE.r + 150); assert.ok(Math.max(Math.abs(x), Math.abs(z - SPIRE.z)) - BLOCK / 2 > HALF); assert.equal(groundOf(x, z), TERRACE); }
});
test("the machines march in companies, all in one step, and never stand where the pillars are", () => {
  const at = (seconds) => { const out = []; marchAt(seconds, (x, z, way) => out.push([x, z, way])); return out; }, first = at(0), later = at(100); assert.ok(first.length > 1100 && Math.abs(first.length - later.length) <= MARCH.deep * MARCH.files.length * 2);
  for (const [x, z, way] of later) { assert.equal(Math.sign(x), way); assert.ok(z <= MARCH.from && z >= MARCH.to); assert.ok(ROADS.x - 1 - Math.abs(x) > 1); } const [x, z] = at(1).find(([px, pz, way]) => way > 0 && pz < 0 && pz > -200 && px > 0), next = at(2).filter(([px]) => px === x).map(([, pz]) => pz - z); assert.ok(next.some((on) => Math.abs(on - PACE) < 1e-6));
  assert.ok(WAITING.length > 400 && inHall().length === HALL.many * HALL.levels * 8);
});
test("it stays light enough to draw", () => {
  for (const [name, make] of Object.entries({ ...KINDS, plinth, terrace, bastion })) { assert.ok(many(make(false)) < 2600, `${name}: ${many(make(false))}`); assert.ok(many(make(true)) <= many(make(false)) && many(make(true)) < 800, `${name} from afar: ${many(make(true))}`); }
  assert.ok(many(spire()) < 6000 && many(hall()) < 60000 && many(core(CORE.r, CORE.y)) < 20000 && many(carrier()) < 100 && many(road(100, ROADS.wide, ROADS.y)) < 400); const net = spire().shapes[0]; net.computeBoundingBox(); assert.ok(Math.abs(net.boundingBox.max.y - HIGH) < 2); assert.ok(net.attributes.position.array.every(Number.isFinite));
});

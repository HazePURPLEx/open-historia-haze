/*! Open Historia — test that one can walk everywhere in the canyon city of the Hurn, and that it stays light enough to draw © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import { before, test } from "node:test";
import { Matrix4, Vector3 } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { createWalker } from "../walker.js";
import { CASTS, castOf, readCasts, rockOf } from "./casts.js";
import { boulders, cityParts, holdHouses, streetHouses, wayFire } from "./parts.js";
import { along, axis, built, EDGE, FIRES, GATE, groundOf, half, HOLD, IRON, LANDING, LEDGE_HOUSES, LEDGES, PANE, PANES, RING, SOUTH, STEPS, STONES, STREET_HOUSES, STREET_SIZES, TREE } from "./plan.js";
import { fallen } from "./rock.js";
import { wayOf } from "./way.js";

const many = (shapes) => shapes.reduce((sum, one) => sum + one.index.count / 3, 0), put = ({ x, y = 0, z, turn = 0, s = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s, s)).setPosition(x, y, z); let solid = null, city = null;
before(async () => {
  await MeshoptDecoder.ready; readCasts(new Uint8Array(fs.readFileSync(new URL("../../../../../public/space-age/hold/casts.bin", import.meta.url)))); city = cityParts({ floor: true }); const nets = [], add = (shape, one = null) => { const own = one ? shape.clone().applyMatrix4(put(one)) : shape; nets.push([own.attributes.position.array, own.index.array]); };
  for (const shape of city.shapes) add(shape); for (const [kinds, rows] of [[streetHouses(1), STREET_HOUSES], [[wayFire(1)], FIRES.map((one) => ({ ...one, kind: 0 }))], [boulders(), fallen()]]) for (const one of rows) for (const shape of kinds[one.kind].shapes) add(shape, one);
  solid = wayOf(nets, rockOf().near.map(([shape]) => shape.attributes.position.array));
});
const walker = (x, z, turn) => createWalker({ x, z, turn, solid, ground: groundOf, edge: EDGE }), go = (one, seconds, held = { ahead: true }) => { for (let n = 0; n < seconds * 30; n += 1) one.step(1 / 30, held); return one.me; };

test("the houses along the street don't stand in each other or on the street", () => {
  for (const side of [-1, 1]) { const row = STREET_HOUSES.filter((one) => one.side === side); assert.ok(row.length > 10); row.forEach((one, n) => { const [wide, deep] = STREET_SIZES[one.kind], next = row[n + 1]; assert.ok(Math.abs(one.x - axis(one.z)) - deep > 6); if (next) assert.ok(Math.hypot(next.x - one.x, next.z - one.z) > wide + STREET_SIZES[next.kind][0]); }); }
});
test("from the landing one can walk to the ring, both sides of the street, the tree, up to the gate and through the Great Hold to its fire", () => {
  const G = 0.3, x0 = axis(LANDING.z), z0 = LANDING.z, free = (x, z) => { for (let a = -0.25; a < 0.3; a += 0.125) for (let b = -0.25; b < 0.3; b += 0.125) if (a * a + b * b < 0.08 && solid.taken(x + a, z + b)) return false; return true; }, seen = new Set(["0,0"]), next = [[0, 0]];
  while (next.length) { const [i, j] = next.pop(), y = groundOf(x0 + i * G, z0 + j * G); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const key = `${i + a},${j + b}`, x = x0 + (i + a) * G, z = z0 + (j + b) * G; if (seen.has(key) || !free(x, z) || Math.abs(groundOf(x, z) - y) > 0.33) continue; seen.add(key); next.push([i + a, j + b]); assert.ok(seen.size < 600000, "he gets out of the city through a wall"); } }
  const near = (x, z) => { const i = Math.round((x - x0) / G), j = Math.round((z - z0) / G); for (let a = -3; a <= 3; a += 1) for (let b = -3; b <= 3; b += 1) if (seen.has(`${i + a},${j + b}`)) return true; return false; }, H = axis(HOLD);
  for (const [name, x, z] of [["the ring", axis(RING.z), RING.z], ["the gate, west", H - 7.9, HOLD + 20], ["the gate, east", H + 7.9, HOLD + 20], ["the hall, west", H - 4.1, STEPS.back + 2], ["the hall, east", H + 4.1, STEPS.back + 2], ["the tree", TREE.x - 9, TREE.z]]) assert.ok(near(x, z), name);
  for (let z = -110; z <= 116; z += 2) for (const side of [-1, 1]) assert.ok([3.4, 4.6, 6].some((off) => near(axis(z) + side * off * Math.cos(along(z)), z + side * off * Math.sin(along(z)))), `the street at ${z}, side ${side}`);
  for (const [z, x] of [...seen].slice(0, 200000).map((key) => key.split(",").map(Number)).map(([i, j]) => [z0 + j * G, x0 + i * G])) assert.ok(Math.abs(x - axis(z)) < half(z) + 14, `inside the rock at ${x}, ${z}`);
});
test("he goes up the steps, down into the ring, and neither into the rock nor into the poured iron", () => {
  assert.equal(groundOf(axis(HOLD) + 7.9, STEPS.top - 1), GATE.foot); assert.ok(go(walker(axis(HOLD) + 7.9, STEPS.end + 4, 0), 14).y > GATE.foot - 0.05); assert.ok(go(walker(axis(RING.z) + RING.r + 1.5, RING.z, -Math.PI / 2), 6).y < -2.2);
  for (const z of [IRON.first + 9, 20, 100]) for (const side of [-1, 1]) assert.ok(Math.abs(go(walker(axis(z) + side * 4, z, (-side * Math.PI) / 2), 6).x - axis(z)) > IRON.half); const over = go(walker(axis(IRON.first + 90) + 3.4, IRON.first + 90, -Math.PI / 2), 4); assert.ok(over.x - axis(over.z) < -1.4, "the grating bears him");
  for (let z = -115; z < 350; z += 9.3) for (const side of [-1, 1]) { const me = go(walker(axis(z) + side * (half(z) - 15), z, (side * Math.PI) / 2), 14, { ahead: true, fast: true }); assert.ok(Math.abs(me.x - axis(me.z)) < half(me.z) + 9, `through the rock at ${z}`); }
});
test("what is cast is there in every fineness, and the city stays light", () => {
  for (const name of Object.keys(CASTS)) { const sums = [0, 1, 2].map((level) => many(castOf(name, level))); assert.ok(sums[0] >= sums[1] && sums[1] >= sums[2] && sums[2] > 50, `${name}: ${sums}`); }
  const [fine, , far] = [0, 1, 2].map((level) => [holdHouses(level), streetHouses(level)].flat().map(({ shapes }) => many(shapes))); assert.ok(Math.max(...fine) < 50000); assert.ok(Math.max(...far) < 4500); assert.ok(LEDGE_HOUSES.length + STREET_HOUSES.length > 110);
  assert.ok(many(city.shapes) < 340000); assert.ok(rockOf().near.reduce((sum, [one]) => sum + one.index.count / 3, 0) < 480000); assert.equal(STONES.length, 2);
});
test("whoever runs and jumps about falls off nothing, gets into no iron and stays in the city", () => {
  let seed = 7; const luck = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, H = axis(HOLD), iron = (me) => { const off = Math.abs(me.x - axis(me.z)); return me.y < 0.1 && me.z > IRON.from && me.z < IRON.to && off < IRON.half - 0.4 && Math.abs(((me.z - IRON.first + IRON.every * 8.5) % IRON.every) - IRON.every / 2) > IRON.wide + 0.4; };
  assert.ok(groundOf(axis(SOUTH), SOUTH + 1) < -1); for (const gravity of [9.81, 3.5]) for (const [x, z] of [[axis(LANDING.z), LANDING.z], [axis(330), 335], [axis(200) + 4, 200], [axis(60) + 5, 60], [axis(IRON.first + 90), IRON.first + 90], [axis(-90) - 5, -90], ...[-1, 1].flatMap((s) => [[H + s * 7.9, STEPS.end - 6], [H + s * 7.9, STEPS.top], [H + s * 7.9, STEPS.top - 9]])]) for (let n = 0; n < 6; n += 1) {
    const one = createWalker({ x, z, turn: luck() * 6.28, solid, ground: groundOf, edge: EDGE, gravity }), { me } = one; for (let k = 0; k < 900; k += 1) { if (luck() < 0.02) me.turn += (luck() - 0.5) * 3; const on = me.x - H, was = groundOf(me.x, me.z); one.step(1 / 30, { ahead: true, fast: true, jump: n % 2 === 1 && luck() < 0.15 }); const at = `${me.x.toFixed(1)}, ${me.z.toFixed(1)}`; assert.ok(me.z < SOUTH, `out to the south at ${at}`); assert.ok(Math.abs(me.x - axis(me.z)) < half(me.z) + 14, `in the rock at ${at}`); assert.ok(!iron(me), `in the iron at ${at}`); if (me.z < STEPS.end && Math.abs(on) < STEPS.wide) assert.ok(was - groundOf(me.x, me.z) < 0.6, `off the steps at ${at}`); }
  }
});

test("every window in the rock is whole: on dressed rock over all its width, under its ledge, clear of the next", () => {
  assert.ok(PANES.length > 500 && [-1, 1].every((side) => PANES.filter((one) => one.side === side && one.z > 130 && one.z < 200).length > 30));
  for (const { side, row, z, y, stretch } of PANES) {
    const w = PANE.half / stretch, level = LEDGES.findIndex(([top]) => y < top); assert.ok(y + 6.1 <= LEDGES[level][0], `the window at ${z}, ${y} is cut by its ledge`);
    for (const t of [-1, -0.5, 0, 0.5, 1]) assert.ok(built(z + t * w, side, level) > 0.95, `the rock at ${z}, ${y} isn't dressed`);
    assert.ok(!PANES.some((one) => one.side === side && one.row === row && one.z > z && (one.z - z) * stretch < PANE.half * 2), `two windows meet at ${z}, ${y}`);
  }
});

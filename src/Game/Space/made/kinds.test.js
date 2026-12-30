/*! Open Historia — tests of the empty made worlds, kind by kind © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { STARS, worldsRound } from "../../../runtime/space/age/stars.js";
import { shapesOf } from "./kit.js";
import { KINDS } from "./kinds/index.js";
import { createLand, SHAPES } from "./land.js";
import { knownOf, madeOf } from "./ofPlace.js";
import { ROW, wildIn } from "./spread.js";
import { tileOf } from "./tile.js";

const HEX = /^#[0-9a-f]{6}$/, NETS = { low: 32, mid: 64, tall: 128 };
// (Three planets of each, beginning with the nearest. The green kinds and two of the seas have none near the Sun, so a few farther stars follow.)
const planets = {}; for (const star of [...STARS.map((one) => one.key), ...Array.from({ length: 110 }, (_, n) => `r${150 + Math.floor(n / 10)}-${1 + (n % 10)}`)]) for (const one of worldsRound(star) || []) { const say = madeOf(one.key); if (say) (planets[knownOf(one.key).kind] ||= []).push([one.key, say]); }

for (const place of ["moon", "mercury", "venus", "mars", "ceres", "jupiter", "saturn", "uranus", "neptune", "pluto"]) (planets[knownOf(place).kind] ||= []).push([place, madeOf(place)]);

test("every kind has a planet to show it", () => { for (const kind of Object.keys(KINDS)) assert.ok(planets[kind]?.length, kind); });
test("he sees the giant from its moon where he arrives, and no hill before it", () => {
  const moons = STARS.flatMap(({ key }) => worldsRound(key)).filter((one) => one.kind === "giant").map((one) => [one.key, madeOf(one.key)]).filter(([, say]) => say); assert.ok(moons.length > 25);
  for (const [place, say] of moons) { const { x, z, turn } = say.start, land = createLand(say), giant = say.sky.heavens.bodies[0], off = Math.abs(((((turn * 180) / Math.PI - giant.from[1]) % 360) + 540) % 360 - 180), y = land.height(x, z) + 1.7, way = (giant.from[1] * Math.PI) / 180; assert.ok(off < 50, `${place}: ${off}`); let high = -90; for (let d = 6; d < 1600; d *= 1.15) high = Math.max(high, (Math.atan((land.height(x + Math.sin(way) * d, z - Math.cos(way) * d) - y) / d) * 180) / Math.PI); assert.ok(high < giant.from[0] + 2, `${place}: a hill of ${high.toFixed(0)} degrees before it`); }
});
for (const [kind, all] of Object.entries(planets)) {
  test(`${kind}: each planet names only what there is, and is the same every time`, () => {
    for (const [place, say] of all.slice(0, 3)) {
      const shapes = shapesOf(say.dyes), there = (name) => assert.ok(shapes[name], `${place}: ${name}`); assert.deepEqual(madeOf(place), say);
      for (const one of say.land) assert.ok(SHAPES[one.shape], `${place}: ${one.shape}`); for (const one of say.ground) for (const hex of one.colours) assert.match(hex, HEX);
      for (const one of say.grows) { for (const name of one.kinds ? Array.from({ length: one.kinds }, (_, n) => one.shape + n) : [one.shape]) there(name); for (const hex of one.tints || []) assert.match(hex, HEX); }
      assert.ok(say.finds.length >= 3 && say.finds.length < 70, `${place}: ${say.finds.length} things to find`); for (const one of say.finds) { there(one.shape); assert.ok(Number.isFinite(one.size) && one.size > 0 && Number.isFinite(one.sink || 0), one.shape); if (one.tint) assert.match(one.tint, HEX); }
    }
  });
  test(`${kind}: every shape it names can be made, fine and plain`, () => {
    const [, say] = all[0], shapes = shapesOf(say.dyes); for (const name of new Set([...say.finds.map((one) => one.shape), ...say.grows.flatMap((one) => (one.kinds ? Array.from({ length: one.kinds }, (_, n) => one.shape + n) : [one.shape]))])) for (const fine of [1, 0.2]) { const at = shapes[name][0](fine).attributes.position; assert.ok(at.count > 0 && at.array.every(Number.isFinite), `${name} at ${fine}`); }
  });
  test(`${kind}: he starts dry and level, and sees the first thing`, () => {
    for (const [place, say] of all.slice(0, 3)) {
      const land = createLand({ ...say, finds: [] }), { x, z } = say.start, y = land.height(x, z), first = say.finds[0], [a, b] = first.at, top = land.height(a, b) - (first.sink || 0) + first.size * 0.75 * (first.tall || 1);
      assert.ok(!say.sea || y > say.sea.at + 0.5, `${place}: dry`); for (const [p, q] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) assert.ok(Math.abs(land.height(x + p, z + q) - y) < 1.2, `${place}: level`);
      let hid = -99; for (let t = 0.05; t < 0.9; t += 0.03) hid = Math.max(hid, land.height(x + (a - x) * t, z + (b - z) * t) - (y + 1.7 + (top - y - 1.7) * t)); assert.ok(hid < 0.5, `${place}: ${first.shape} hidden by ${hid.toFixed(1)} metres`);
    }
  });
  test(`${kind}: its land is whole, meets at the borders, and not too much stands in one square`, () => {
    const [, say] = all[0], land = createLand(say), dye = [0, 0, 0]; for (let n = 0; n < 700; n += 1) { const x = Math.cos(n * 2.4) * n * 7, z = Math.sin(n * 2.4) * n * 7, y = land.height(x, z); assert.ok(Number.isFinite(y) && Math.abs(y) < 1500, `${x}, ${z}: ${y}`); land.paint(x, z, y, 1, dye); assert.ok(dye.every((v) => v >= 0 && v <= 1)); }
    for (const size of [64, 512]) { const edge = (tile, x) => { const out = new Map(); for (let n = 0; n < tile.pos.length; n += 4) if (tile.pos[n] === x) out.set(tile.pos[n + 2], Math.max(out.get(tile.pos[n + 2]) ?? -1e9, tile.pos[n + 1])); return out; }, left = edge(tileOf(land, 0, 0, size), size), right = edge(tileOf(land, size, 0, size), 0); for (const [z, y] of left) assert.ok(Math.abs(y - right.get(z)) < 1e-3, `${size}: at ${z}`); }
    for (const [net, size] of Object.entries(NETS)) { const rows = say.grows.map((one, n) => ({ ...one, id: n })).filter((one) => one.net === net); for (const [i, j] of [[0, 0], [3, -2], [-5, 4]]) { let many = 0; for (const list of Object.values(wildIn(land, rows, i, j, size))) many += list.length / ROW; assert.ok(many < 1600, `${net}: ${many}`); } }
  });
}

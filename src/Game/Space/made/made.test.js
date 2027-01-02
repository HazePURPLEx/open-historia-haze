/*! Open Historia — tests of the worlds made from a description © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { KITS, shapesOf } from "./kit.js";
import { createLand, SHAPES } from "./land.js";
import { ROW, townIn, wildIn } from "./spread.js";
import { createStops } from "./stops.js";
import { tileOf } from "./tile.js";
import { WORLDS } from "./worlds.js";

// (Every file there, whether it is joined yet or not: worlds are made by several hands at once.)
const all = await Promise.all(fs.readdirSync(new URL("./worlds/", import.meta.url)).filter((one) => one.endsWith(".js")).map(async (one) => [one.slice(0, -3), (await import(`./worlds/${one}`)).default])), HEX = /^#[0-9a-f]{6}$/;
const NETS = { low: 32, mid: 64, tall: 128 };

for (const [id, say] of all) {
  test(`${id}: names only what there is`, () => {
    assert.match(id, /^[a-z][a-z0-9-]*$/); assert.ok(say.name && Number.isInteger(say.seed)); const shapes = { ...shapesOf(say.dyes), ...(say.kit ? KITS[say.kit](say.dyes) : {}) }; if (say.city) for (const { shape } of [...say.city.marks, ...(say.city.lanes || []), ...say.city.ways.filter((one) => one.shape)]) assert.ok(shapes[shape], `city: ${shape}`);
    for (const one of say.land) assert.ok(SHAPES[one.shape], `land: ${one.shape}`);
    for (const one of say.ground) for (const hex of one.colours) assert.match(hex, HEX);
    for (const [name, list] of Object.entries(say.dyes)) for (const hex of list) assert.match(hex, HEX, name);
    for (const one of say.grows) { assert.ok(NETS[one.net], `net: ${one.net}`); for (const name of one.kinds ? Array.from({ length: one.kinds }, (_, n) => one.shape + n) : [one.shape]) assert.ok(shapes[name], `grows: ${name}`); }
    for (const sun of say.sky.suns) { assert.match(sun.colour, HEX); assert.ok(sun.from[0] > 0, "a sun over the horizon"); }
  });
  test(`${id}: its land is whole, and the same every time`, () => {
    const a = createLand(say), b = createLand(say), dye = [0, 0, 0]; let most = 0;
    for (let n = 0; n < 1500; n += 1) { const x = Math.cos(n * 2.4) * n * 5, z = Math.sin(n * 2.4) * n * 5, y = a.height(x, z); assert.ok(Number.isFinite(y) && Math.abs(y) < 1500, `${x}, ${z}: ${y}`); assert.equal(y, b.height(x, z)); a.paint(x, z, y, 1, dye); assert.ok(dye.every((v) => v >= 0 && v <= 1)); most = Math.max(most, Math.abs(y)); }
    assert.ok(most > 1, "some of it rises");
  });
  test(`${id}: two squares beside each other meet without a gap`, () => {
    const land = createLand(say), [a, b] = [tileOf(land, 0, 0, 64), tileOf(land, 64, 0, 64)], edge = (tile, x) => { const out = new Map(); for (let n = 0; n < tile.pos.length; n += 4) if (tile.pos[n] === x) out.set(tile.pos[n + 2], Math.max(out.get(tile.pos[n + 2]) ?? -1e9, tile.pos[n + 1])); return out; }, left = edge(a, 64), right = edge(b, 0);
    assert.ok(left.size >= 64); for (const [z, y] of left) assert.ok(Math.abs(y - right.get(z)) < 1e-3, `at ${z}`);
  });
  test(`${id}: not too much stands in one square`, () => {
    const land = createLand(say); for (const [net, size] of Object.entries(NETS)) { const rows = say.grows.map((one, n) => ({ ...one, id: n })).filter((one) => one.net === net); for (const [i, j] of [[0, 0], [3, -2], [-5, 4]]) { let many = 0; for (const list of Object.values(wildIn(land, rows, i, j, size))) { assert.equal(list.length % ROW, 0); assert.ok(list.every(Number.isFinite)); many += list.length / ROW; } assert.ok(many < 1600, `${net}: ${many}`); } }
  });
}
test("the first town of the Liss stands on its decks, and he can walk from the port to the square", () => {
  const say = WORLDS.liss, land = createLand(say), town = land.towns.near(0, 0)[0], rows = Object.entries(townIn(land, town)), blocks = shapesOf(say.dyes), stops = createStops(land, (name) => blocks[name]?.[3] || 0); stops.add("town", rows);
  const [here] = town.places; assert.ok(land.besides(town.x + here.start[0], town.z + here.start[1]) <= 0, "where he begins is paved"); for (const loop of here.ways) for (const [x, z] of loop) assert.ok(land.besides(town.x + x, town.z + z) <= 0, `they walk at ${x}, ${z}, which is paved`); assert.ok(rows.some(([name]) => name === "deck"));
  for (const [x, z] of [[222, 34], [160, 24], [122, 23], [70, 13]]) assert.ok(land.besides(x, z) <= 0, `${x}, ${z} is paved or on stilts`);
});

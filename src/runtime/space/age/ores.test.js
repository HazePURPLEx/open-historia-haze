/*! Open Historia — which ore lies where, and how it comes aboard © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { GOODS } from "./goods.js";
import { holdOf, holdUsed } from "./hold.js";
import { sortOf } from "./lines.js";
import { dugOf, HARD, oreBy, oresAt, loadIs, piecesIn, roomFor, skims, withMined } from "./ores.js";

const PIECES = loadIs({}), MINED = Object.values(GOODS).filter((one) => one.kind === "mined").map((one) => one.id), PLACES = ["moon", "mercury", "ceres", "mars", "venus", "jupiter", "saturn", "uranus", "neptune", "pluto"];

// (A hold is that of a ship he flies himself.)
const flies = () => ({ hisSpace: { age: { pilot: { ships: [{ id: "own-1", kind: "kestrel", on: "2026-01-01" }] } } } });

test("every ore of the list can be mined, and nothing else is", () => {
  assert.deepEqual(Object.keys(HARD).sort(), [...MINED].sort()); const met = new Set(PLACES.flatMap((place) => oresAt(place).map(([good]) => good))); if (PLACES.some(skims)) met.add("helium3"); assert.deepEqual([...met].sort(), [...MINED].sort());
});
test("what a sort of ground sells cheaply is found on it", () => {
  for (const place of PLACES) for (const id of MINED) if (GOODS[id].rich.includes(sortOf(place))) assert.ok(id === "helium3" ? skims(place) : oresAt(place).some(([good]) => good === id), `${id} at ${place}`);
});
test("a throw always gives an ore of that place, the common ones more often", () => {
  const many = {}; for (let n = 0; n < 1000; n += 1) { const good = oreBy("moon", n / 1000); many[good] = (many[good] || 0) + 1; } assert.deepEqual(Object.keys(many).sort(), oresAt("moon").map(([good]) => good).sort()); assert.ok(many["ore-iron"] > many["ore-platinum"] * 4); assert.ok(oreBy("moon", 1));
});
test("a dearer ore takes longer, has fewer pieces, and earns no less in a minute", () => {
  const rows = MINED.filter((id) => id !== "helium3").sort((a, b) => GOODS[a].price - GOODS[b].price), pays = (id) => GOODS[id].price / HARD[id].ship;
  rows.slice(1).forEach((id, n) => { assert.ok(HARD[id].ship > HARD[rows[n]].ship); assert.ok(HARD[id].most <= HARD[rows[n]].most); assert.ok(pays(id) >= pays(rows[n])); }); assert.equal(piecesIn("ore-platinum", 0), 2); assert.equal(piecesIn("ore-iron", 1), 12);
});
test("four pieces make a load of a tonne, and what is over waits for the next", () => {
  let world = flies(), loads; ({ world } = withMined(world, "ore-iron", 3, "moon")); assert.equal(holdUsed(world), 0); assert.equal(dugOf(world, "ore-iron"), 3); ({ world, loads } = withMined(world, "ore-iron", 2, "moon")); assert.equal(loads, 1); assert.deepEqual(holdOf(world).map(({ key, many, from }) => [key, many, from]), [["ore-iron", 1, "moon"]]); assert.equal(dugOf(world, "ore-iron"), 1);
  ({ world } = withMined(world, "ore-iron", 3, "moon")); assert.equal(dugOf(world, "ore-iron"), 0); assert.equal(holdUsed(world), 2);
});
test("no more is mined than the hold takes, and nothing that isn't dug", () => {
  let world = flies(); const all = roomFor(world, "ice"); assert.equal(all % PIECES, 0); ({ world } = withMined(world, "ice", all - 1, "pluto")); assert.equal(roomFor(world, "ice"), 1); ({ world } = withMined(world, "ice", 1, "pluto")); assert.equal(roomFor(world, "ice"), 0); assert.equal(roomFor(world, "ore-iron"), 0);
  const { world: same, problem } = withMined(world, "ice", 4, "pluto"); assert.equal(same, world); assert.ok(problem); assert.equal(withMined(world, "parts", 4, "pluto").world, world);
});

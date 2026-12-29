/*! Open Historia — tests: one can walk through the pirates' hideout © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { readParts } from "../parts/parts.js";
import { createWalker } from "../walk/walker.js";
import { createWorks } from "./build.js";
import { createCave } from "./cave.js";
import { CAST, castFor } from "./crowd.js";
import { createTown } from "./town.js";
import { createWays } from "./ways.js";
import { BOARD, COURT, createYard, LIFT, MENDS } from "./yard.js";

const cave = createCave(), works = createWorks(), town = createTown({ cave, works }), yard = createYard({ cave, works, town }), { attributes, index } = works.done();
const things = ["crates", "goods"].flatMap((set) => { const file = fs.readFileSync(new URL(`../../../../public/space-age/parts/${set}.bin`, import.meta.url)); return [...readParts(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)).values()].map(({ name, shape }) => ({ shape, rows: town.parts.filter((one) => one.set === set && one.name === name) })); });
const ways = createWays({ cave, town, yard, built: { position: attributes.position.array, index: index.array }, things });
// He runs from place to place, and steps aside for a moment where something stands before him.
const goes = (place, [x, z], stops, near = 1.2) => {
  const walker = createWalker({ x, z, solid: place.solid, ground: place.ground }), { me } = walker; let held = 0, n = 0;
  for (let seconds = 0; n < stops.length && seconds < 200; seconds += 0.05) { const [a, b] = stops[n]; if (Math.hypot(a - me.x, b - me.z) < near) { n += 1; held = 0; continue; } me.turn = Math.atan2(a - me.x, -(b - me.z)) + (held > 1 ? Math.sin(seconds * 1.3) * 1.4 : 0); const was = [me.x, me.z]; walker.step(0.05, { ahead: true, fast: true }); held = Math.max(0, held + (Math.hypot(me.x - was[0], me.z - was[1]) < 0.05 ? 0.05 : -0.02)); }
  return { there: n === stops.length, x: me.x, z: me.z, y: me.y };
};
test("from his ship one can walk to the workshop, the board and the lift", () => { assert.ok(goes(ways.deck, [163, 16], [[MENDS.x + 2.5, MENDS.z - 3], [BOARD.x + 1.5, BOARD.z], [LIFT.x + 1.5, LIFT.z]], 2.5).there); });
test("from the lift one can walk down the market to the seat at its end, and up to it", () => {
  const { x, z, turn } = COURT, at = goes(ways.market, [LIFT.x - 3, LIFT.z], [[90, 6], [74, 6], [60, 2], [30, 0], [-10, -2], [-40, -3], [-70, -6], [-95, 7], [-117, 14], [-121.5, 18.5], [x + Math.sin(turn) * 1.4, z + Math.cos(turn) * 1.4]]); assert.ok(at.there, `${at.x} ${at.z}`);
});
test("nobody looks like whoever stands next to them", () => {
  const folk = town.folk.map((one, n) => ({ ...one, who: { drawn: n % 2 ? "him" : "her", age: 25 + (n * 7) % 30 } })), looks = castFor(folk);
  folk.forEach((one, n) => { assert.equal(CAST[looks[n]].drawn, one.who.drawn); folk.forEach((other, k) => { if (k < n && looks[k] === looks[n]) assert.ok(Math.hypot(...one.at.map((v, q) => v - other.at[q])) > 5, `${n} ${k}`); }); });
});

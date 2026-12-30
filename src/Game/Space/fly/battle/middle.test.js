/*! Open Historia — tests of a ship in fewer triangles © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { readFleetShip } from "../../ships/fleetShips.js";
import { MIDDLES, fewer } from "./middle.js";

const ship = (key) => { const file = fs.readFileSync(new URL(`../../../../../public/space-age/fleet-ships/${key}.bin`, import.meta.url)); return readFleetShip(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)); };
const listOf = ({ long, parts: { near } }) => fewer({ places: near.places, normals: near.normals, corners: near.corners, long });

test("a Cruiser and a Flagship are drawn in less than half their triangles where they are small", () => {
  for (const key of ["navy-cruiser", "navy-flagship"]) { const one = ship(key), list = listOf(one); assert.ok(list.length < one.parts.near.corners.length / 2, `${key}: ${list.length / 3}`); assert.equal(list.length % 3, 0); assert.ok(list.every((n) => n < one.parts.near.points)); }
});
test("no corner goes further than the box it is in, and the ship stays as long, wide and high", () => {
  const one = ship("navy-cruiser"), list = listOf(one), { places, corners } = one.parts.near, box = one.long / MIDDLES[0].boxes;
  const sizeOf = (which) => [0, 1, 2].flatMap((k) => { let low = Infinity, high = -Infinity; for (const n of which) { low = Math.min(low, places[n * 3 + k]); high = Math.max(high, places[n * 3 + k]); } return [low, high]; }), was = sizeOf(corners); sizeOf(list).forEach((v, n) => assert.ok(Math.abs(v - was[n]) <= box * 1.01, `${v} for ${was[n]}`));
});
test("a ship with few triangles keeps the one it has", () => { assert.equal(fewer({ places: new Float32Array(9), normals: new Float32Array(9), corners: new Uint32Array([0, 1, 2]), long: 1 }), null); });

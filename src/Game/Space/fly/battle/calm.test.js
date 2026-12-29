import assert from "node:assert/strict";
import test from "node:test";
import { calmOf } from "./calm.js";

// A wall of white plates that faces right, ten by ten, with one small dark ledge on it that faces up.
const wall = () => {
  const places = [], normals = [], tone = [], own = [], stuff = [], corners = [];
  const face = (four, way, colour, side = 0) => { const n = places.length / 3; for (const at of four) { places.push(...at); normals.push(...way); tone.push(...colour); own.push(side); stuff.push(0, 0, 1, 0); } corners.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  for (let y = 0; y < 10; y += 1) for (let z = 0; z < 10; z += 1) face([[0, y, z], [0, y + 1, z], [0, y + 1, z + 1], [0, y, z + 1]], [1, 0, 0], [0.64, 0.64, 0.64], z > 7 ? 5 : 0);
  face([[0, 5, 2], [0.1, 5, 2], [0.1, 5, 2.2], [0, 5, 2.2]], [0, 1, 0], [0.01, 0.01, 0.01]);
  return { points: places.length / 3, places, normals, tone, own, stuff, corners };
};
const read = (calm, n) => ({ tone: calm[n * 4] >> 8, band: calm[n * 4 + 3] >> 8, way: [0, 1, 2].map((d) => ((calm[n * 4 + d] & 255) - 127.5) / 127.5) });

test("from far off a small ledge is painted as the wall it stands on, and the side's band stays", () => {
  const ship = wall(), calm = calmOf(ship), ledge = read(calm, ship.points - 1), plate = read(calm, 0), band = read(calm, 9 * 4);
  assert.equal(calm.length, ship.points * 4);
  assert.equal(plate.tone, 204); assert.ok(plate.way[0] > 0.98); assert.equal(plate.band, 0);
  assert.ok(ledge.tone > 190 && ledge.way[0] > 0.9, JSON.stringify(ledge));
  assert.ok(band.band > 200);
});

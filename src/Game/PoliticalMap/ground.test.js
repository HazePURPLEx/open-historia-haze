/*! Open Historia — the ground under the flat map stays under it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { cameraOf, giveGround, NEAREST, putGround } from "./ground.js";
import { placeOf, WORLD_KM } from "./geometry.js";

const TILE = 512;
// Where MapLibre draws a place: its own sums, from its centre and its zoom, on a screen of 1600 by 900.
const drawnAt = ([lng, lat], { center, zoom }) => {
  const across = (l) => (l + 180) / 360, down = (l) => (180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (l * Math.PI) / 360))) / 360, size = TILE * 2 ** zoom;
  return [(across(lng) - across(center[0])) * size + 800, (down(lat) - down(center[1])) * size + 450];
};

test("the ground falls where the flat map has it, from the whole world to a street", () => {
  for (const k of [0.031, 0.27, 1.13, 24, NEAREST]) for (const at of [[-0.12, 51.5], [139.7, 35.7], [-43.2, -22.9]]) {
    // (It draws every turn of the world: whichever of them is there.)
    const [x, y] = placeOf(...at), view = { x: x + 300 / k, y: y - 200 / k, k }, [px, py] = drawnAt(at, cameraOf(view)), round = WORLD_KM * k;
    assert.ok(Math.hypot(px - 500 - Math.round((px - 500) / round) * round, py - 650) < 0.01, `${at} at ${k}: ${px}, ${py}`);
  }
});

test("it is put there at once, and only when the view has changed or the ground is new", () => {
  const told = [], ground = () => ({ jumpTo: () => told.push("to"), redraw: () => told.push("drawn") }), view = { x: 0, y: 0, k: 1, width: 1600, height: 900 };
  putGround(view);
  assert.deepEqual(told, []);
  const first = giveGround(ground());
  putGround(view); putGround({ ...view });
  assert.deepEqual(told, ["to", "drawn"]);
  putGround({ ...view, x: 1 }); putGround({ ...view, x: 1, width: 1200 });
  assert.equal(told.length, 6);
  // Made anew, the last one's going takes nothing from the new one.
  const second = giveGround(ground());
  first(); putGround({ ...view, x: 1, width: 1200 });
  assert.equal(told.length, 8);
  second(); putGround(view);
  assert.equal(told.length, 8);
});

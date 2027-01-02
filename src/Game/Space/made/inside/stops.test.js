/*! Open Historia — what stops somebody in a shop: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createStops } from "../stops.js";
import { stopsOf } from "./stops.js";

const land = { besides: () => -9, height: () => 0, towns: {} };
/** Walks from one spot to another in the shop, x to the right as he looks in, z inwards, and says where he ends. */
const walk = (unit, from, to) => { const stops = createStops(land, () => 0); stops.fixed(stopsOf([unit])); const [, X, Z, turn] = unit, c = Math.cos(turn), s = Math.sin(turn), out = ([a, b]) => ({ x: X - a * c - b * s, z: Z - a * s + b * c }); let at = out(from); const goal = out(to); for (let n = 0; n < 600; n += 1) { const dx = goal.x - at.x, dz = goal.z - at.z, l = Math.hypot(dx, dz); if (l < 0.03) break; at = stops.clear(at.x + (dx / l) * 0.03, at.z + (dz / l) * 0.03, 0.3, 0); } const x = at.x - X, z = at.z - Z; return [-(x * c + z * s), -x * s + z * c]; };

for (const shop of ["food", "clothes"]) for (const turn of [Math.PI / 2, -Math.PI / 2, 0.4]) test(`${shop}, turned ${turn.toFixed(1)}: he comes in by the door and up to the counter, and through nothing`, () => {
  const unit = [shop, 30, -170, turn], near = ([a, b], [c, d], text) => assert.ok(Math.hypot(a - c, b - d) < 0.12, `${text}: ${a.toFixed(2)}, ${b.toFixed(2)}`);
  near(walk(unit, [2.75, -1], [2.75, 5]), [2.75, 5], "in by the door"); const [, z] = walk(unit, [2.4, 5.6], [0.3, 5.9]); assert.ok(z < 6.6, "before the counter"); const [, over] = walk(unit, [0.4, 5.9], [0.4, 9.2]); assert.ok(over < 7, `not over the counter: ${over}`);
  assert.ok(walk(unit, [-1, -1], [-1, 5])[1] < 1.9, "not through the window"); assert.ok(walk(unit, [2.6, 6.4], [6, 6.4])[0] < 4.7, "not through the right wall"); assert.ok(walk(unit, [-3, 6.4], [-6, 6.4])[0] > -4.7, "not through the left wall"); assert.ok(walk(unit, [2.4, 9.3], [2.4, 12])[1] < 10.2, "not through the back");
});

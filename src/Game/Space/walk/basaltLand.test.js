/*! Open Historia — tests of the land round a city on the world of black columns, and of its falls © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { BASALT } from "../../../runtime/space/age/basaltWorld.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { soilOf } from "../ground/soils.js";
import { createBasaltLand } from "./basaltLand.js";
import { APART, fallIn, LEAST } from "./falls.js";

const SEA = -6, bars = { air: 0.42, warmth: 0.6, water: 0.92, life: 0 }, beside = (x, z) => Math.max(0, Math.hypot(x, z) - 430), high = (x, z) => -0.3 + 0.2 * Math.sin(x / 90) * Math.cos(z / 70), it = createBasaltLand({ land: { at: high, beside }, sea: SEA, all: {}, soil: soilOf(BASALT), bars, theme: themeOf(BASALT, bars), highOf: (v) => v });

test("where the houses stand the land is as it was, and further off there are sea, pavement and cliffs", () => {
  for (const [x, z] of [[0, 0], [160, -240], [-320, 64]]) assert.ok(Math.abs(it.at(x, z) - high(x, z)) < 0.01); const over = []; for (let x = -1500; x < 1500; x += 61) for (let z = -1500; z < 1500; z += 61) if (beside(x, z) > 300) over.push(it.at(x, z) - SEA);
  const share = (is) => over.filter(is).length / over.length; assert.ok(share((h) => h < 0) > 0.15); assert.ok(share((h) => h > 0 && h < 9) > 0.15); assert.ok(share((h) => h > 25) > 0.08);
});
test("its ground is laid a piece at a time, and there is an end to it", () => { let many = 0; const work = it.lay(0, 0); while (!work.next().done && many < 60) many += 1; assert.equal(many, 60); assert.ok(it.group.children[0].children.length > 20); });
test("water falls only over the edge of a real cliff, always at the same places", () => {
  const { heights } = it, R = heights.radius, found = []; for (let k = -4; k <= 4; k += 1) for (let i = -4; i <= 4; i += 1) for (let j = -1; j <= 1; j += 1) { const one = fallIn(i, Math.floor(R / APART) + j, k, heights); if (one) found.push([[i, Math.floor(R / APART) + j, k], one]); } assert.ok(found.length >= 3, String(found.length));
  for (const [cell, one] of found) { assert.deepEqual(fallIn(...cell, heights), one); for (const { top, foot, wide } of one.threads) { assert.ok(top - foot > LEAST * 0.5); assert.ok(wide < 4); } assert.ok(Math.abs(Math.hypot(...one.out) - 1) < 1e-6); }
});

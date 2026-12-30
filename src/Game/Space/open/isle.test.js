/*! Open Historia — tests for the islands of the Naiun's sea and the black columns on their shores © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { NAIUN_HOME } from "../../../runtime/space/age/naiunHome.js";
import { placeAt } from "../../../runtime/space/places.js";
import { createColumns, OPEN } from "../walk/columns.js";
import { homeBars } from "../world/worldTypes.js";
import { worldLook } from "../world/worldLook.js";
import { createHeights } from "./height.js";

// (A map with high land, deep sea and all between, wherever it is asked: none of it may show.)
const map = (fill) => ({ w: 8, h: 4, data: Uint8Array.from({ length: 128 }, (_, n) => fill[n % fill.length]) }), maps = { heights: map([250, 60, 0, 255, 90, 60, 0, 255]), rivers: map([0, 0, 0, 255]), base: map([90, 90, 90, 255]) };
const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; }, radius = 6371e3 * Math.cbrt(placeAt(NAIUN_HOME).heavy), heights = createHeights({ maps, look: worldLook(NAIUN_HOME, homeBars("naiun").near), radius }), lands = landsOn(NAIUN_HOME), { sea, isles } = heights;
const over = (isle, e, s, fine = 1) => { const p = isle.up.map((v, n) => v + (isle.east[n] * e + isle.south[n] * s) / radius), l = Math.hypot(...p); return heights.at(...p.map((v) => v / l), fine).high - sea; };

test("every place where ships come down is an island of its own, dry and level there", () => {
  assert.equal(isles.all.length, lands.length);
  isles.all.forEach((isle, n) => { const here = over(isle, 0, 0); assert.ok(here > 1.5, `${lands[n].id} ${here}`); for (let a = 0; a < 6.28; a += 0.4) for (const r of [6, 12, 18]) { const one = over(isle, Math.cos(a) * r, Math.sin(a) * r); assert.ok(Math.abs(one - here) < 1.5, `${lands[n].id} ${a} ${r}: ${one - here}`); } });
});
test("there is no other land, whatever the world's map says, and all is counted from the sea", () => {
  for (let n = 0; n < 2000; n += 1) { const y = 1 - (2 * n + 1) / 2000, r = Math.sqrt(1 - y * y), a = n * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; assert.equal(heights.level(x, y, z), sea); if (!isles.at(x, y, z, 30)) assert.ok(heights.at(x, y, z, 30).high < sea - 100, `${n}`); }
});
test("the town beside the island lies deep and level under water", () => {
  const [E, S] = [-262, 36]; for (const isle of isles.all) for (const [e, s] of [[0, 0], [60, 0], [0, -60], [-80, 30]]) assert.ok(Math.abs(over(isle, E + e, S + s) + 86) < 4, `${over(isle, E + e, S + s)}`);
});
test("the columns leave room to land, stand out of the water, and whoever walks into one is put beside it", () => {
  const isle = isles.all[0], shore = done(createColumns({}, (e, s) => { const p = isle.up.map((v, n) => v + (isle.east[n] * e + isle.south[n] * s) / radius), l = Math.hypot(...p); return isles.at(...p.map((v) => v / l), 1) || { high: -200, out: 9999 }; }));
  assert.ok(shore.rows.length > 500, `${shore.rows.length}`); let tried = 0;
  shore.rows.forEach((one, n) => { assert.ok(Math.hypot(one.x, one.z) >= OPEN && one.top > 0.1); if (n % 37 || one.top - one.foot < 0.45) return; const to = shore.clear(one.x + 0.1, one.z, 0.35); assert.ok(to); assert.ok(shore.stands(one.x, one.z) >= 0.45); tried += 1; });
  assert.ok(tried > 5); assert.equal(shore.clear(0, 0, 0.35), null); assert.equal(shore.stands(0, 0), 0); shore.dispose();
});

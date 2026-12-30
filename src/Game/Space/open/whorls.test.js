/*! Open Historia — tests for the ice that is wound like a shell © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { WOUND_ICE } from "../../../runtime/space/age/youngGrounds.js";
import { placeAt } from "../../../runtime/space/places.js";
import { worldLook } from "../world/worldLook.js";
import { homeBars } from "../world/worldTypes.js";
import { madeMaps } from "../zoom/madeMaps.js";
import { createHeights } from "./height.js";
import { COIL } from "./whorls.js";

const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; }, k = Math.PI / 180, it = placeAt(WOUND_ICE), bars = homeBars("y2").near, radius = 6371e3 * Math.cbrt(it.heavy);
const heights = createHeights({ maps: done(madeMaps({ key: it.key, kind: it.kind, home: "y2" }, 256, 128)), look: worldLook(WOUND_ICE, bars), radius }), lands = landsOn(WOUND_ICE);
const from = ({ lng, lat }) => { const la = lat * k, lo = lng * k, up = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east = [Math.cos(lo), 0, -Math.sin(lo)], south = [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)]; return (e, s, fine = 0.6) => { const p = up.map((v, n) => v + (east[n] * e + south[n] * s) / radius), l = Math.hypot(...p), { high, water, patch } = heights.at(...p.map((v) => v / l), fine); return { high, water, cliff: patch[1] }; }; };

test("wherever a ship comes down the ice is level, dry and wide enough", () => {
  for (const land of lands) { const at = from(land), { high, water } = at(0, 0); assert.ok(high > water + 100, land.name); for (let a = 0; a < 6.28; a += 0.35) for (const r of [6, 12, 18]) { const one = at(Math.cos(a) * r, Math.sin(a) * r); assert.ok(Math.abs(one.high - high) < 1.6, `${land.name} ${r} ${one.high - high}`); } }
});
test("he lands between a cliff of ice and the round side of the next turn, and can walk along between them", () => {
  const at = from(lands[0]), here = at(0, 0).high; let cliff = 0; for (let e = 0; e < 260; e += 1) cliff = Math.max(cliff, at(e, 0).high - here); assert.ok(cliff > 50, `${cliff}`);
  // (Along the floor of the coil, which winds inwards as he goes.)
  let last = null; for (let a = -0.6; a < 1.6; a += 0.0012) { const r = COIL.off * COIL.grows ** (-a / (2 * Math.PI)), e = -COIL.off + Math.cos(a) * r, s = Math.sin(a) * r, { high } = at(e, s); if (last !== null) assert.ok(Math.abs(high - last) / 0.33 < 1, `${a} ${high - last}`); last = high; }
});
test("the coil is a shell: every turn is wider and higher than the one inside it", () => {
  const at = from(lands[0]), at_ = (turns) => COIL.off * COIL.grows ** (turns - COIL.stands); let wide = 0, tall = 0;
  for (let n = -2; n <= 2; n += 1) { const edge = at_(n), floor = at(at_(n - 0.28) - COIL.off, 0).high; let top = -Infinity; for (let r = edge - 24; r < edge + 6; r += 0.5) top = Math.max(top, at(r - COIL.off, 0).high); assert.ok(top - floor > tall, `${n} ${top - floor} ${tall}`); tall = top - floor; assert.ok(at_(n + 1) - edge > wide); wide = at_(n + 1) - edge; }
});
test("nothing tears where the coil goes over into the ice round it", () => { const at = from(lands[0]); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0.7, -0.7]]) { let last = null, most = 0; for (let r = 1300; r < 2700; r += 2) { const { high, cliff } = at(a * r, b * r, 2); if (last !== null && cliff < 0.3) most = Math.max(most, Math.abs(high - last)); last = high; } assert.ok(most < 6, `${a} ${b} ${most}`); } });

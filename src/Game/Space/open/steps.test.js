/*! Open Historia — tests for the hills cut into steps © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { STEPPED_HILLS } from "../../../runtime/space/age/youngGrounds.js";
import { placeAt } from "../../../runtime/space/places.js";
import { homeBars } from "../world/worldTypes.js";
import { worldLook } from "../world/worldLook.js";
import { madeMaps } from "../zoom/madeMaps.js";
import { createHeights } from "./height.js";
import { fieldAt, KINDS, kindOf, PATH, YARD } from "./steps.js";

const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; }, k = Math.PI / 180, it = placeAt(STEPPED_HILLS), bars = homeBars("y1").near, radius = 6371e3 * Math.cbrt(it.heavy), look = worldLook(STEPPED_HILLS, bars), { rise } = look.steps;
const heights = createHeights({ maps: done(madeMaps({ key: it.key, kind: it.kind, home: "y1" }, 256, 128)), look, radius }), lands = landsOn(STEPPED_HILLS);
const from = ({ lng, lat }) => { const la = lat * k, lo = lng * k, up = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east = [Math.cos(lo), 0, -Math.sin(lo)], south = [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)]; return (e, s, fine = 0.6) => { const p = up.map((v, n) => v + (east[n] * e + south[n] * s) / radius), l = Math.hypot(...p), { high, water, patch } = heights.at(...p.map((v) => v / l), fine); return { high, water, s: patch[0], path: patch[1] }; }; };

test("wherever a ship comes down the field is level, dry and wide enough", () => {
  for (const land of lands) { const at = from(land), { high, water } = at(0, 0); assert.ok(high > water + 0.6, `${land.name} ${high - water}`); for (let a = 0; a < 6.28; a += 0.35) for (const r of [6, 12, 18]) { const one = at(Math.cos(a) * r, Math.sin(a) * r); assert.ok(Math.abs(one.high - high) < 0.45, `${land.name} ${r} ${one.high - high}`); assert.ok(one.path < 0); } }
});
test("from there a path leads up and down the hill, nowhere too steep to walk", () => {
  for (const land of lands) { const at = from(land), way = (e) => { let s = 0; for (let n = 0; n < 30; n += 1) { const t = Math.max(0, Math.min(1, (Math.hypot(e, s) - YARD) / 60)); s = -(15 * Math.sin(e / 47) + 6 * Math.sin(e / 17 + 1)) * t * t * (3 - 2 * t); } return s; };
    for (const to of [-1, 1]) { let last = at(to * (YARD + 1), way(to * (YARD + 1))), walked = 0; for (let e = YARD + 1.3; e < 420; e += 0.3) { const one = at(to * e, way(to * e)); if (one.high < one.water + 0.3) break; const along = Math.hypot(0.3, way(to * e) - way(to * (e - 0.3))); assert.ok(Math.abs(one.high - last.high) / along < 1, `${land.name} ${to * e} ${(one.high - last.high) / along}`); last = one; walked = e; } assert.ok(walked > 100, `${land.name} ${walked}`); } }
});
test("each field lies as level as water, and between two of them stands a wall", () => {
  const at = from(lands[0]); let level = 0, walls = 0; for (let e = -900; e < -120; e += 0.7) { const a = at(e, 160), b = at(e + 0.7, 160), k_ = Math.floor(a.s); if (a.s < 1) continue; if (a.path < PATH + 2 || Math.floor(b.s) !== k_) { if (Math.floor(b.s) !== k_) walls += 1; continue; } const f = a.s - k_; if (f > 0.65 && f < 0.95) { level += 1; assert.ok(Math.abs(a.high - look.sea - (k_ + 1) * rise) < 0.03, `${e} ${a.high - look.sea} ${a.s}`); } } assert.ok(level > 60 && walls > 40, `${level} ${walls}`);
});
test("what grows on a field is the same all over it, and there is some of each", () => {
  const many = [0, 0, 0, 0]; for (let a = 0; a < 200; a += 1) for (let c = 0; c < 6; c += 1) many[kindOf(a, c)] += 1; many.forEach((n, kind) => assert.ok(Math.abs(n / 1200 - ((KINDS[kind] ?? 1) - (KINDS[kind - 1] ?? 0))) < 0.05, `${kind} ${n}`));
  assert.equal(fieldAt(12.5, -3, 0.2, rise).kind, 3); assert.ok(fieldAt(12.01, 20, 0.2, rise).off < 0); assert.ok(fieldAt(12.6, 12, 0.2, rise).off > 1);
});

/*! Open Historia — tests of the lakes of lava on the moon of sulphur © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fountainsRound, SEEN } from "../walk/fountains.js";
import { ripple } from "./height.js";
import { createSulphur, FAR_OFF, SHORE } from "./sulphur.js";

const R = 2229850, levelOf = (x, y, z) => 40 * Math.sin(x / 9000) + 30 * Math.cos(z / 7000 + y / 9000), fresh = () => createSulphur({ ripple, radius: R, levelOf }), HERE = [1.2, 0.5, 1.6].map((v, _, all) => (v / Math.hypot(...all)) * R);
const beside = (one, far, turn = 0) => { const p = [0, 1, 2].map((n) => [one.x, one.y, one.z][n] + [one.ax, one.ay, one.az][n] * far * Math.cos(turn) + [one.bx, one.by, one.bz][n] * far * Math.sin(turn)), l = Math.hypot(...p); return p.map((v) => (v / l) * R); };
const at = (its, p, much = 1, fine = 1) => ({ ...its.at(...p, levelOf(...p), 0, much, fine) });

test("a lake lies level at the bottom of its walls, well below the plain", () => {
  const its = fresh(), lakes = its.round(...HERE, 20000); assert.ok(lakes.length > 20 && lakes.length < 160, `${lakes.length}`);
  for (const one of lakes.slice(0, 30)) { const middle = at(its, beside(one, 0)); assert.ok(middle.off < -SHORE); assert.ok(Math.abs(middle.high - (one.level - one.deep)) < 0.01); for (let n = 0; n < 6; n += 1) { const by = at(its, beside(one, one.size * 0.3, n)); assert.ok(by.off < -SHORE && Math.abs(by.high - middle.high) < 0.01, "the lava lies level"); } }
});
test("two lakes never run into each other, and beside each there is a shoulder to look down from", () => {
  const its = fresh(), lakes = its.round(...HERE, 20000); for (const a of lakes) for (const b of lakes) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) >= 1500);
  let high = 0; for (const one of lakes) if (at(its, one.from).high > one.level + 25) high += 1; assert.ok(high > lakes.length * 0.8, `${high} of ${lakes.length}`);
});
test("a place is the same whatever was asked before it, and beside a town there is none of it", () => {
  const its = fresh(), [one] = its.round(...HERE, 20000), p = beside(one, one.size + 40, 1), first = at(its, p); for (let n = 0; n < 3000; n += 1) at(its, beside(one, n * 9, n)); assert.deepEqual(at(its, p), first); assert.deepEqual(at(fresh(), p), first);
  const bare = at(its, beside(one, 0), 0); assert.deepEqual(bare, { high: levelOf(...beside(one, 0)), off: FAR_OFF, flow: 0 });
});
test("every fountain rises out of a lake, the nearest is told first, and they are the same each time", () => {
  const its = fresh(), heights = { radius: R, lakes: (x, y, z, far) => its.round(x * R, y * R, z * R, far) }, here = HERE.map((v) => v / R), rows = fountainsRound(here, heights); assert.ok(rows.length > 3 && rows.length < 40, `${rows.length}`);
  rows.forEach((one, n) => { assert.ok(one.off <= SEEN && (!n || one.off >= rows[n - 1].off) && one.tall >= 2300 && one.tall <= 5300); assert.ok(its.round(...one.at, 10).length, "no lake under it"); }); assert.deepEqual(fountainsRound(here, heights), rows);
});

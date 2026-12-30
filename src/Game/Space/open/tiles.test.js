/*! Open Historia — tests of a world's ground in pieces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { pavedAt } from "./height.js";
import { choose, createWaiting, cutsOf, lacking, leftBehind } from "./tiles.js";

const radius = 1737000, cuts = cutsOf(radius), RAD = Math.PI / 180, KEEP = 900;
const from = (lng, lat, over) => { const l = lng * RAD, b = lat * RAD, r = radius + over; return [Math.sin(l) * Math.cos(b) * r, Math.sin(b) * r, Math.cos(l) * Math.cos(b) * r]; };
// Some minutes of flight as scene.js goes about it, with every piece made that is asked for, a few a round.
test("however long he flies low, the ground under him never goes coarse again", () => {
  const used = new Map(); let now = 0, fine = false, most = 0;
  for (let n = 0; n < 6000; n += 1) {
    const over = n < 400 ? 60000 * 0.985 ** n + 120 : 120, { show, want, under } = choose({ eye: from(24 + Math.max(0, n - 400) * 0.00012, 1.5, over), over, radius, cuts, has: (name) => used.has(name) }); now += 1;
    for (const name of [...show, ...under]) used.set(name, now); want.sort((a, b) => b[1] - a[1]); for (const [name] of want.slice(0, 6)) used.set(name, now);
    const finest = Math.max(...show.map((name) => Number(name.split("/")[1]))); if (fine) assert.equal(finest, cuts, `round ${n}: the finest ground there is was cut ${finest} times of ${cuts}`); else if (n > 700) { assert.equal(finest, cuts); fine = true; }
    for (const name of leftBehind([...used], now, KEEP)) used.delete(name); most = Math.max(most, used.size);
  }
  assert.ok(most < 2500, `${most} pieces kept`);
});

test("a city never stands beside a wall of water: where the world's sea would lie over it, both are one water", () => {
  assert.equal(pavedAt(-4000, -3257, -82) - 82, -3257); assert.equal(pavedAt(-3240, -3257, -82) - 82, -3257); assert.equal(pavedAt(-2739, -3257, -82), -2739);
  assert.equal(pavedAt(-4000, -3257, -803), -3257); assert.equal(pavedAt(120, -1e9, -803), 120);
});
test("the ground counts as there once its finest pieces are, not when few are asked for", () => {
  const radius = 6.4e6, off = Math.hypot(0.3, 0.5, 0.81), have = new Set(), seen = { eye: [0.3, 0.5, 0.81].map((v) => (v / off) * (radius + 1000)), over: 3, radius, cuts: cutsOf(radius), has: (name) => have.has(name) }, all = lacking(seen); let fewest = Infinity;
  for (let want; (want = choose(seen).want).length; ) { if (lacking(seen) > all / 2) fewest = Math.min(fewest, want.length); for (const [name] of want) have.add(name); }
  assert.ok(all > 500 && fewest < 12, `${all} pieces, ${fewest} asked for while most were missing`); assert.equal(lacking(seen), 0);
});
test("nobody waits for ever for a ground of which nothing more comes", () => {
  const waiting = createWaiting(20000); let at = 0; for (let missing = 900; missing > 40; missing -= 1) assert.equal(waiting.over(missing, 1, at += 19000), false); // (However slowly it comes.)
  assert.equal(waiting.over(41, 1, at + 19000), false); assert.equal(waiting.over(60, 1, at + 20001), true); assert.equal(waiting.over(60, 2, at + 20002), false, "its heights still come"); assert.equal(waiting.over(60, 2, at + 41000), true); waiting.anew(); assert.equal(waiting.over(700, 2, at + 90000), false);
});

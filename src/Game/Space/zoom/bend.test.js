/*! Open Historia — tests of a black hole as a thing he can go round, and of comets on their way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { ACROSS, bendTable, besideAt, DARK, discSeen, FAR_ROUND, HALF, ROUND, turnedBy } from "./bend.js";
import { cometAt, cometsOf, grainAt, STREAMS, wayOf } from "./comets.js";
import { HOLES } from "./holes.js";

const table = bendTable(), beside = (row) => besideAt((row / (ACROSS - 1)) * 2 - 1), dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);

test("light: what comes nearer than the edge of the dark falls in, what passes far off is bent a little, and the nearer the more", () => {
  assert.ok(Math.abs(DARK - 2.598) < 0.001); let was = 0;
  for (let row = ACROSS - 1; row >= 0; row -= 1) { const b = beside(row); if (b < DARK * 0.999) { assert.equal(table.whole[row], 0); assert.ok(table.near[row * ROUND + ROUND - 1] > 1); } else if (b > DARK * 1.01) { const by = turnedBy(table, row); assert.ok(by > was, String(b)); was = by; } }
  // (Einstein's own sum for far off: twice the hole's width over the distance, and a little more so near.)
  const far = turnedBy(table, ACROSS - 1); assert.ok(far > 2 / HALF && far < (2 / HALF) * 1.25, String(far));
  assert.ok(FAR_ROUND > Math.PI * 2);
});

test("the disc is seen from every side as he goes round: from above, along its edge and from below, and once round is where he began", () => {
  for (const one of HOLES.slice(0, 20)) {
    const first = discSeen(one); assert.ok(first.up[2] > 0.1, one.name);
    for (const turn of [0, 1, 2.5, 4]) for (const tilt of [-1, 0, 0.8]) { const { along, across, up } = discSeen(one, turn, tilt); for (const side of [along, across, up]) assert.ok(Math.abs(dot(side, side) - 1) < 1e-9); assert.ok(Math.abs(dot(along, across)) < 1e-9 && Math.abs(dot(along, up)) < 1e-9 && Math.abs(dot(across, up)) < 1e-9); }
    const round = discSeen(one, Math.PI * 2); round.up.forEach((n, i) => assert.ok(Math.abs(n - first.up[i]) < 1e-9));
    assert.ok(discSeen(one, 0, 1.5 - one.rise).up[2] > 0.6); assert.ok(discSeen(one, 0, -1.5 - one.rise).up[2] < -0.6);
  }
});

test("a comet begins where it is on the day, goes on along its path without a jump or a stop, and comes round again", () => {
  for (const star of [{ key: "sun", sun: true }, { key: "sirius" }, { key: "epsilon-eridani" }]) for (const one of cometsOf(star)) {
    const day = cometAt(one, "2026-12-28"), way = wayOf(one), first = way.on(day.real, 0), near = (a, b, by) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < by, one.key); near(first, day, 0.0003); near(way.on(day.real, way.round), first, 1e-6);
    let was = first; for (let s = 1; s < way.round; s += 1) { const at = way.on(day.real, s), by = Math.hypot(at.x - was.x, at.y - was.y); assert.ok(by > 0.0004 && by < 0.0022, `${one.key} ${s} ${by}`); was = at; }
    assert.ok(way.round > 20 && way.round < 300, String(way.round));
  }
});

test("a comet's tail points away from the star, hangs back behind it, and never swings or jumps from one moment to the next", () => {
  for (const star of [{ key: "sun", sun: true }, { key: "kruger-60" }]) for (const one of cometsOf(star)) {
    const { real } = cometAt(one, "2026-12-28"), way = wayOf(one);
    for (const how of Object.values(STREAMS)) {
      const end = (s, k) => grainAt(way.going(real, s - how.life * k), how, how.life * k); let was = null;
      for (let s = 0; s < way.round; s += 0.25) {
        const head = way.on(real, s); assert.ok(Math.hypot(end(s, 0).x - head.x, end(s, 0).y - head.y) < 1e-6, one.key); if (head.tail < 0.3) { was = null; continue; }
        const tip = end(s, 0.6), out = (tip.x - head.x) * head.x + (tip.y - head.y) * head.y; assert.ok(out > 0, `${one.key} ${s}: towards the star`);
        if (was) assert.ok(Math.hypot(tip.x - was.x, tip.y - was.y) < 0.0016, `${one.key} ${s}: ${Math.hypot(tip.x - was.x, tip.y - was.y)}`); was = tip;
      }
    }
  }
});

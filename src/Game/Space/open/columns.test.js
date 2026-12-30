/*! Open Historia — tests of land made of columns of basalt, and of their shapes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { AGAIN, ALONG, cellUnder, createColumns, DEEP, ROWS, standsAt, topOf, walkedOver, WIDE } from "./columns.js";
import { bundled, makeColumns, pillared, SIZES } from "./columnShapes.js";
import { ripple } from "./height.js";
import { PERIOD } from "./tiles.js";

const R = 8311211, made = createColumns({ ripple }), line = (over, fine, many, step) => Array.from({ length: many }, (_, n) => ({ ...made.at(n * step, R, 900, over, over, 1, fine) }));

test("they begin anew exactly where the grain of the ground does, and none is cut there", () => {
  assert.equal(AGAIN, PERIOD); assert.ok(Number.isInteger(ALONG)); assert.equal(ROWS % 2, 0); for (const [i, j] of [[3, 7], [-5, 12]]) { const a = [0, 0], b = [0, 0]; standsAt(i, j, a); standsAt(i + ALONG, j + ROWS, b); assert.ok(Math.abs(b[0] - a[0] - PERIOD) < 1e-6 && Math.abs(b[1] - a[1] - PERIOD) < 1e-6); }
});
test("the column under a place is the nearest one", () => {
  const cell = [0, 0], own = [0, 0]; for (let n = 0; n < 400; n += 1) { const x = n * 1.37 - 200, y = n * 0.91 - 90; cellUnder(x, y, cell); standsAt(...cell, own); const off = Math.hypot(own[0] - x, own[1] - y); for (let j = -3; j <= 3; j += 1) for (let i = -3; i <= 3; i += 1) { standsAt(cell[0] + i, cell[1] + j, own); assert.ok(Math.hypot(own[0] - x, own[1] - y) >= off - 1e-9); } }
});
test("along a coast there are the sea, flat pavement and high cliffs; where a town stands nothing is changed", () => {
  const rows = line(6, 1.25, 6000, 7), share = (is) => rows.filter(is).length / rows.length; assert.ok(share(({ high }) => high < 0) > 0.15); assert.ok(share(({ high }) => high > 0 && high < 6) > 0.1); assert.ok(share(({ high }) => high > 30) > 0.1); assert.ok(rows.every(({ high }) => high > -70 && high < 220));
  let steep = 0; for (let n = 1; n < 4000; n += 1) steep = Math.max(steep, Math.abs(made.at(n * 2.5, R, 900, 6, 6, 1, 1.25).high - made.at(n * 2.5 - 2.5, R, 900, 6, 6, 1, 1.25).high)); assert.ok(steep > 12, "upright: " + steep);
  assert.equal(made.at(50, R, 80, 6, 11, 0, 1.25).high, 11);
});
test("one walks over the tops: they lie in steps, and between two of them it goes up little by little", () => {
  const top = (face, i, j) => topOf(i, j, { high: 3, wall: 0, rim: 0, free: 1 }), on = walkedOver(top); let most = 0, tall = 0, was = on(0, 0, 0); for (let n = 1; n < 8000; n += 1) { const h = on(0, n * 0.05, n * 0.02); most = Math.max(most, Math.abs(h - was)); tall = Math.max(tall, Math.abs(h - 3)); was = h; } assert.ok(most < 0.25, String(most)); assert.ok(tall < 1.3, String(tall));
});
const shapes = (by, has = () => true, more = {}) => makeColumns({ top: (i, j) => topOf(i, j, { high: 4, wall: 0, rim: 0, free: 1 }), by, x: 100, y: 40, step: 1.5 * by, side: 8, has, level: () => null, range: 90, ...more, put: (x, y, high, out) => { out[0] = x; out[1] = y; out[2] = high; }, spot: { x: 100, y: 40 } });
test("each has a top that looks up and sides that look outwards, and nothing is drawn from behind", () => {
  for (const by of [1, 4]) {
    const it = shapes(by), P = it.position, N = it.normal; assert.ok(it.index.length / 3 / ((8 * 1.5) ** 2 / (WIDE * DEEP)) < 40, "not too many"); let up = 0;
    for (let n = 0; n < it.index.length; n += 3) { const [a, b, c] = [0, 1, 2].map((k) => it.index[n + k] * 3), u = [0, 1, 2].map((k) => P[b + k] - P[a + k]), v = [0, 1, 2].map((k) => P[c + k] - P[a + k]), own = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], side = own[0] * N[a] + own[1] * N[a + 1] + own[2] * N[a + 2]; assert.ok(side > -1e-3, by + ": " + n); if (N[a + 2] > 100) up += 1; } assert.ok(up > 0 && up < it.index.length / 3);
  }
  assert.equal(shapes(1, () => false), null);
});
test("on level land a little further off only those that stand out are left, and their feet reach down into it", () => {
  const few = shapes(1, () => false, { fine: false, strays: () => true, level: () => 4 }), all = shapes(1), high = (it) => { const out = []; for (let n = 2; n < it.position.length; n += 3) out.push(it.position[n]); return out; }; assert.ok(few.index.length < all.index.length / 8, `${few.index.length} of ${all.index.length}`);
  const tops = high(few).filter((_, n) => few.pillar[n * 4 + 2] < 200); assert.ok(tops.length && Math.min(...tops) > 4.05); assert.ok(Math.min(...high(few)) < 3.8);
  // Close by the same ones stay as they are, and all the others go down into the ground.
  const near = shapes(1, () => true, { level: () => 4 }); let stay = 0, sink = 0; for (let n = 0; n < near.low.length / 2; n += 1) if (near.pillar[n * 4 + 2] === 128) { if (Math.abs(near.position[n * 3 + 2] - near.low[n * 2] - 4) < 1e-3) sink += 1; else if (near.low[n * 2] === 0) stay += 1; } assert.ok(stay > 0 && sink > stay * 8);
});
test("one goes down into the coarser ground as a whole or not at all, and none that is part of a cliff does", () => {
  const cliff = (i) => topOf(i, 0, { high: i % 9 > 5 ? 40 : 4, wall: 0, rim: 0, free: 1 }), it = shapes(4, () => true, { top: cliff, level: (u) => (u < 118 ? null : 4), ground: () => 4 }), slid = (n) => it.low[n * 2] !== 0; let some = 0, none = 0, from = 0;
  for (let n = 1; n <= it.low.length / 2; n += 1) if (n === it.low.length / 2 || (it.pillar[n * 4 + 2] < 200 && it.pillar[(n - 1) * 4 + 2] > 200)) { const its = Array.from({ length: n - from }, (_, k) => slid(from + k)); assert.ok(its.every((v) => v === its[0]), `torn: ${from}`); if (it.position[from * 3 + 2] > 30) assert.ok(!its[0]); if (its[0]) some += 1; else none += 1; from = n; }
  assert.ok(some > 3 && none > 3, `${some} and ${none}`);
  // (Its sides keep their height as they go: foot and top move by the same.)
  for (let n = 0; n + 3 < it.low.length / 2; n += 1) if (it.pillar[n * 4 + 2] > 200 && it.pillar[(n - 1) * 4 + 2] < 200) for (let k = n; k + 3 < it.low.length / 2 && it.pillar[k * 4 + 2] > 200; k += 4) for (const c of [0, 1]) assert.equal(it.low[(k + c) * 2], it.low[(k + c + 2) * 2]);
});
test("where a cliff begins in a square that has none, its wall is there all the same, and looks this way", () => {
  const at = Math.floor(118 / (WIDE * 4)), it = shapes(4, (i) => i < 4, { top: (i) => topOf(i, 0, { high: i > at ? 40 : 4, wall: 0, rim: 0, free: 1 }), ground: (u) => (u > 118 ? 40 : 4) }), P = it.position; let walls = 0;
  for (let n = 0; n < it.index.length; n += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => it.index[n + k] * 3); const z = [a, b, c].map((k) => P[k + 2]); if (Math.max(...z) < 30 || Math.min(...z) > 30 || P[a + 1] < 50 || P[a + 1] > 78 || it.pillar[(a / 3) * 4 + 2] < 200) continue; walls += 1; assert.ok(it.normal[a] < 40, "towards the low ones"); assert.equal(it.low[(a / 3) * 2], 0);
    const u = [0, 1, 2].map((k) => P[b + k] - P[a + k]), v = [0, 1, 2].map((k) => P[c + k] - P[a + k]), own = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; assert.ok(own[0] * it.normal[a] + own[1] * it.normal[a + 1] + own[2] * it.normal[a + 2] > 0, "not from behind");
  }
  assert.ok(walls > 4, String(walls));
});
test("far cliffs are drawn as whole bundles of them, level ground there not at all", () => {
  for (let n = 1; n < SIZES; n += 1) assert.ok(bundled(n) >= bundled(n - 1)); assert.equal(bundled(0), 1); const of = (tall) => (i) => [i * tall, 0, 1]; assert.ok(pillared(of(30), 0, 0, 1, 12, false)); assert.ok(!pillared(of(1), 0, 0, 1, 12, false)); const foot = () => [3, 0.6, 1]; assert.ok(pillared(foot, 0, 0, 1, 12, false)); assert.ok(!pillared(foot, 0, 0, 1, 12, false, false), "nor what lies at the foot of one"); assert.ok(pillared(of(1), 0, 0, 1, 1.5, true)); assert.ok(!pillared(() => [-40, 0, 1], 0, 0, 1, 1.5, true), "deep in the sea");
});

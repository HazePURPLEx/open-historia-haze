/*! Open Historia — tests of the huge cities of made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { CITY, createCity, createLanes, doorsAt, lineOf } from "./city.js";
import { ROW } from "./spread.js";

const SAY = {
  foot: -80, reach: 3000, every: 200, fill: 0.4, low: 90, under: { every: 90, high: [6, 20], shapes: [["dome", 1]] },
  districts: [{ name: "a", at: [-900, 0], wide: 600, high: 500, shapes: [["one", 5]] }, { name: "b", at: [1200, 300], wide: 700, high: 300, shapes: [["two", 6]], tints: ["#c0d0e0"] }],
  free: [{ at: [0, 0], r: 200 }, { along: [[0, 0], [0, -1500]], wide: 300 }], marks: [{ shape: "mark", at: [0, 0], y: 0 }], ways: [{ shape: "way", long: 40, along: [[0, 0, -40], [30, 0, -700], [0, 0, -1500]] }],
};
const squares = Math.ceil(SAY.reach / CITY) + 1, every = (city, tell) => { for (let i = -squares; i < squares; i += 1) for (let j = -squares; j < squares; j += 1) for (const [name, list] of Object.entries(city.rowsIn(i, j))) for (let n = 0; n < list.length; n += ROW) tell(name, list.subarray(n, n + ROW), i, j); };

test("a huge city: the same every time, whole, and what is free stays free", () => {
  const city = createCity(SAY, 5), sums = {}, places = new Set(); every(city, (name, row, i, j) => {
    sums[name] = (sums[name] || 0) + 1; assert.ok(row.every(Number.isFinite)); if (["one", "two"].includes(name)) assert.ok(city.free(row[0], row[2]) >= row[4] - 1e-2, `a ${name} at ${row[0]}, ${row[2]} stands in the way`);
    if (name === "mark") assert.deepEqual([i, j], [0, 0]); const key = `${name},${row[0].toFixed(2)},${row[2].toFixed(2)}`; assert.ok(!places.has(key), `${key} twice`); places.add(key);
  });
  assert.equal(sums.mark, 1); assert.ok(sums.one > 100 && sums.two > 100 && sums.dome > 1000 && sums.way > 30, JSON.stringify(sums)); assert.deepEqual(createCity(SAY, 5).rowsIn(-2, 1), city.rowsIn(-2, 1)); assert.equal(city.at(-900, 0)[0], 0); assert.equal(city.at(1200, 300)[0], 1);
});
test("a line is measured out evenly", () => { const line = lineOf([[0, 0, 0], [100, 10, -300], [900, 40, -500]]), a = [0, 0, 0, 0], b = [0, 0, 0, 0]; for (let s = 0; s + 20 < line.long; s += 20) { line.at(s, a); line.at(s + 20, b); const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); assert.ok(d > 18.5 && d < 20.5, `${d} at ${s}`); assert.ok(Math.abs(b[3] - a[3]) < 0.6); } });
test("lanes: nothing jumps from one picture to the next, and trams halt together", () => {
  const along = [[0, 0, 0], [400, 20, -300], [1500, 40, -200]]; for (const more of [{ loose: 8 }, { halts: 0.5 }]) {
    const lanes = createLanes([{ shape: "ship", along, every: 100, speed: 40, ...more }]), at = (t) => { const [list, many] = lanes.rows(t).ship; return Array.from({ length: many }, (_, n) => Array.from(list.subarray(n * ROW, n * ROW + ROW))); }; let was = at(0), still = 0;
    for (let n = 1; n < 600; n += 1) { const now = at(n / 30); let most = 0; now.forEach((row, k) => { const d = Math.hypot(row[0] - was[k][0], row[1] - was[k][1], row[2] - was[k][2]); if (row[4] > 0.05 && was[k][4] > 0.05) most = Math.max(most, d); assert.ok(row.every(Number.isFinite)); }); assert.ok(most < 7, `${most} metres in one picture`); if (most < 0.01) still += 1; was = now; }
    if (more.halts) assert.ok(still > 60, `${still} pictures at rest`);
  }
});
test("a train's doors are open only while it stands", () => {
  const tram = { shape: "car", along: [[0, 0, 0], [0, 0, -900]], every: 300, speed: 12, halts: 0.6 }, lanes = createLanes([tram]), z = (t) => { const [list] = lanes.rows(t).car; return [list[0], list[2]]; }; let open = 0;
  for (let t = 0; t < 50; t += 0.05) { const k = doorsAt(tram, t); assert.ok(k >= 0 && k <= 1); if (k > 0) { const a = z(t), b = z(t + 0.05); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3, `${t}`); } if (k === 1) open += 0.05; } assert.ok(open > 8, `${open}`);
});

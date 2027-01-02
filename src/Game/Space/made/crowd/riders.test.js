/*! Open Historia — made worlds: whoever sits in a train goes along with it. AGPL-3.0-or-later. */
import assert from "node:assert/strict";
import test from "node:test";
import { trains } from "../doings/liss/city.js";
import { createLanes } from "../city.js";
import { ROW } from "../spread.js";
import people from "./peoples/liss.js";
import { createRiders } from "./riders.js";

const clip = (from) => ({ from, many: 20, seconds: 9 }), looks = Array.from({ length: 12 }, (_, n) => ({ name: `sea-liss-${n}`, kind: "own", drawn: n % 2 ? "her" : "him", tall: 1, moves: { clips: { sits: clip(0), sitsPane: clip(20), sitsOver: clip(40) } } }));
const ride = () => { const it = trains(); return { ...it, riders: createRiders({ ...it, people: { ...people, who: () => 1 }, looks }) }; };
test("the seats lie inside the carriage, clear of its doors and of each other", () => {
  for (const seats of Object.values(trains().seats)) { assert.ok(seats.length > 20); for (const [x, z] of seats) { assert.ok(Math.abs(x) < 1.7 && Math.abs(z) < 10.1); for (const d of [-6, 0, 6]) assert.ok(Math.abs(z - d) > 1.2, `${z}`); } for (let a = 0; a < seats.length; a += 1) for (let b = 0; b < a; b += 1) assert.ok(Math.hypot(seats[a][0] - seats[b][0], seats[a][1] - seats[b][1]) > 0.6); }
});
test("they sit in the train that is near him, keep their seats while it goes, and nobody is there without one", () => {
  const { line, riders, floor } = ride(), at = 1000, k = Array.from({ length: line.many }, (_, n) => n).find((n) => { const p = line.at(n, at); return p[2] < -150 && p[2] > -900; }), here = line.at(k, at), him = { x: here[0], y: here[1] + floor + 1.6, z: here[2] };
  riders.step(0.016, him, at, 5); assert.ok(riders.list.length >= 20); const first = riders.list.map((one) => ({ which: one.which, along: one.z - here[2] })); assert.equal(new Set(riders.list.map(({ x, z }) => `${x.toFixed(2)} ${z.toFixed(2)}`)).size, riders.list.length);
  assert.ok(riders.list.filter((one) => !one.away).length > 12); for (const one of riders.list) { assert.equal(one.away, Math.abs(one.seat.car - 1.5) > 1); assert.ok(one.own === (one.away ? 1 : 0) && Math.abs(one.x - here[0]) < 1.7 && Math.abs(one.z - here[2]) < 43); assert.ok(Math.abs(one.y - here[1] - floor) < 1e-6 && Number.isFinite(one.rowA)); }
  for (let n = 1; n <= 60; n += 1) { const now = line.at(k, at + n * 0.1); riders.step(0.1, { x: now[0], y: him.y, z: now[2] }, at + n * 0.1, 5 + n * 0.1); riders.list.forEach((one, i) => { assert.equal(one.which, first[i].which); assert.ok(Math.abs(one.z - now[2] - first[i].along) < 1e-3); }); }
  riders.step(0.016, { x: 4000, y: 2, z: 4000 }, at, 12); assert.ok(riders.list.every((one) => one.away));
});
test("nobody sits in the open over the tunnel: whoever's carriage has gone into it isn't seen any more", () => {
  const { line, riders, tram } = ride(), lanes = createLanes([tram], 1), [lo, hi] = tram.seen; let hidden = 0, seen = 0;
  for (let t = 0; t < 120; t += 0.25) for (const s of [lo, hi]) {
    const p = line.line.at(s, [0, 0, 0, 0]), him = { x: p[0] + 3, y: p[1] + 2.6, z: p[2] }; riders.step(0.25, him, t, t); const rows = lanes.rows(t), stand = Object.values(rows).flatMap(([list, many]) => Array.from({ length: many }, (_, k) => list.subarray(k * ROW, k * ROW + ROW)).filter((row) => row[4] > 0));
    for (const one of riders.list) { if (one.away) { hidden += 1; continue; } seen += 1; assert.ok(stand.some((row) => Math.hypot(row[0] - one.x, row[2] - one.z) < 11), `${one.x}, ${one.z} at ${t}: no carriage there`); }
  }
  assert.ok(hidden > 100 && seen > 100);
});

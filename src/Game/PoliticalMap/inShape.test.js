/*! Open Historia — formations on the flat map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/inShape.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { unitsOf } from "./armyUnits.js";
import { further } from "./battle.js";
import { placed, TAG } from "./counters.js";
import { stands, together } from "./inShape.js";

const form = (shape) => ({ id: "form-hammer", name: "The Hammer", shape });
const unit = (name, count, spot, shape, more = {}) => ({ id: name, side: 0, who: "The Vanguard", icon: "robot", name, count, condition: 100, does: "attacking", his: true, spot, formation: form(shape), ...more });
const five = (shape) => [unit("A", 5000, "front", shape), unit("B", 4000, "front", shape), unit("C", 3000, "front", shape), unit("D", 2000, "back", shape), unit("E", 1000, "reserve", shape)];
// A front that runs across the screen: his ground below it, theirs above.
const line = Array.from({ length: 101 }, (_, at) => ({ x: at * 10, y: 400, dx: 0, dy: -1 }));
const place = (units, more = {}) => placed(units, { lines: [line], heads: [0], X: (x) => x, Y: (y) => y, k: 1, box: TAG, whose: (x, y) => (y > 400 ? 0 : 1), ...more });

test("all of a formation is one counter from afar: its name, everybody in it, and how it fights", () => {
  const [one, other] = together([...five("spearhead"), { id: "x", side: 1, who: "Libya", icon: "infantry", count: 10, condition: 50 }]);
  assert.deepEqual([one.name, one.count, one.does, one.many, one.back], ["The Hammer", 15000, "spearhead", 5, false]);
  assert.equal(other.who, "Libya");
  const alone = [unit("A", 5, "front", "line")];
  assert.deepEqual(together(alone), alone);
});

test("close up nobody is lost or put on another, on ground of his own, and each way has its own shape", () => {
  for (const shape of ["line", "spearhead", "pincer", "wall", "reserve"]) {
    const there = place(five(shape)), [w, h] = TAG;
    assert.deepEqual(there.map((one) => one.id).sort(), ["A", "B", "C", "D", "E"], shape);
    for (const one of there) assert.ok(one.y > 400, `${shape}: ${one.id} is on their side`);
    for (const a of there) for (const b of there) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= w || Math.abs(a.y - b.y) >= h, `${shape}: ${a.id} and ${b.id}`);
    const y = Object.fromEntries(there.map((one) => [one.id, one.y])), x = Object.fromEntries(there.map((one) => [one.id, one.x]));
    assert.ok(y.D > Math.min(y.A, y.B, y.C) && y.E > y.D, `${shape}: those behind stand behind`);
    if (shape === "line") assert.ok(y.A === y.B && y.B === y.C && x.B > x.A !== x.C > x.A, "abreast, the biggest in the middle");
    if (shape === "spearhead") assert.ok(y.A < y.B && y.A < y.C && x.B > x.A !== x.C > x.A, "the biggest at its point, the rest back on either side");
    if (shape === "pincer") assert.ok(y.A === y.B && y.D > y.A && x.D > Math.min(x.A, x.B) && x.D < Math.max(x.A, x.B) && y.C > y.A, "two horns, and whoever is behind drawn back between them");
  }
});

test("where there is no room to stand in shape it stays one counter, and nobody else moves for it", () => {
  const there = place(five("line"), { whose: (x, y) => (y > 400 && y < 440 && x > 470 && x < 530 ? 0 : 1) });
  assert.deepEqual(there.map((one) => [one.name, one.count]), [["The Hammer", 15000]]);
});

test("somebody who waited in reserve and went in stands in front with the rest", () => {
  const armies = (does) => [{ who: "The Vanguard", side: 0, lead: true, own: true, thousands: 9, quality: 50, condition: 100, units: [{ id: "a", name: "A", badge: "robot", count: 9, does, his: true, spot: "reserve", formation: form("line"), ...(does === "in reserve" ? { back: true } : {}) }] }];
  assert.equal(unitsOf(armies("in reserve"))[0].spot, "reserve");
  assert.equal(unitsOf(armies("attacking"))[0].spot, "front");
});

test("those of any number and any places all stand somewhere of their own", () => {
  for (const shape of ["line", "spearhead", "pincer", "wall", "reserve"]) for (let n = 1; n <= 9; n += 1) for (const spots of [["front"], ["side"], ["back"], ["reserve"], ["front", "side", "back", "reserve"]]) {
    const who = Array.from({ length: n }, (_, at) => unit(`u${at}`, 100 + at, spots[at % spots.length], shape)), there = stands(shape, who);
    assert.equal(there.length, n);
    assert.equal(new Set(there.map(({ t, n: back, row }) => `${t}:${back}:${row}`)).size, n, `${shape} ${n} ${spots}`);
  }
});

test("further along a line, and straight on past its ends", () => {
  assert.deepEqual([further(line, 0.5, 100).x, further(line, 0.5, -100).x, further(line, 1, 50).x, further(line, 0, -50).x], [600, 400, 1050, -50]);
});

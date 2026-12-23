import test from "node:test";
import assert from "node:assert/strict";
import { placesIn } from "./placesIn.js";

test("in the small picture nobody stands on anybody else or off its edge, however many and wherever he puts them", () => {
  for (const shape of ["line", "spearhead", "pincer", "wall", "reserve"]) for (let n = 1; n <= 7; n += 1) for (const spots of [["front"], ["side"], ["back"], ["front", "front", "back"], ["front", "side", "back", "reserve"]]) {
    const there = placesIn(shape, Array.from({ length: n }, (_, id) => ({ id, count: 9 - id, spot: spots[id % spots.length] }))), said = `${shape} ${n} ${spots}`;
    assert.equal(there.length, n, said);
    for (const one of there) assert.ok(one.x >= 8 && one.x <= 92 && one.y >= 20 && one.y <= 92.5, `${said}: ${one.x}, ${one.y}`);
    for (const a of there) for (const b of there) if (a.id < b.id) assert.ok(Math.abs(a.x - b.x) >= 6 || Math.abs(a.y - b.y) >= 9, `${said}: ${a.id} on ${b.id}`);
  }
});

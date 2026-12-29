/*! Open Historia — the light over a picked land goes with the day: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { litPart } from "./landsOn.js";

const wide = (part) => { const xs = part.map(([x]) => x); return part.length ? [Math.min(...xs), Math.max(...xs)] : null; };
test("only the day side is lit: with the Sun to the right, that half; with it behind him, the whole ball; behind the ball, nothing", () => {
  const ball = { x: 500, y: 400, size: 100 };
  const [left, right] = wide(litPart({ ...ball, sun: [1, 0, 0] }, 0)); assert.ok(Math.abs(left - 500) < 4 && Math.abs(right - 600) < 1);
  const [from, to] = wide(litPart({ ...ball, sun: [0, 0, 1] }, 0)); assert.ok(Math.abs(from - 400) < 1 && Math.abs(to - 600) < 1);
  assert.equal(litPart({ ...ball, sun: [0, 0, -1] }, 0.02).length, 0);
});
test("where the Sun has to stand higher the part is smaller, and up is up", () => {
  const ball = { x: 0, y: 0, size: 1, sun: [0, 1, 0.4] }, low = litPart(ball, 0), high = litPart(ball, 0.34), top = (part) => Math.max(...part.map(([, y]) => y));
  assert.ok(top(high) < top(low)); assert.ok(high.every(([, y]) => y < 0.35));
});

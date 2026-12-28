/*! Open Historia — tests: how many points the picture is drawn with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createSharpness } from "./sharpness.js";

// `takes(ratio, second)`: how long a picture takes then.
const run = (it, seconds, takes) => { const seen = []; for (let t = 0; t < seconds;) { const dt = takes(it.ratio, t); it.frame(dt); seen.push(it.ratio); t += dt; } return seen; };

test("a quick card keeps every point", () => { const it = createSharpness(1); assert.ok(run(it, 60, () => 1 / 60).every((one) => one === 1)); });
test("a slow card draws fewer, but never so few that it looks coarse", () => { const it = createSharpness(1), seen = run(it, 60, (r) => 0.08 * r * r); assert.equal(Math.min(...seen), 0.7); assert.equal(it.ratio, 0.7); });
test("a screen of thirty pictures a second is not made coarse for nothing", () => { const it = createSharpness(1), seen = run(it, 120, () => 1 / 30); assert.equal(it.ratio, 1); assert.ok(seen.slice(-3000).every((one) => one === 1)); });
test("the points come back once it goes smoothly again", () => { const it = createSharpness(1); run(it, 20, (r) => 0.05 * r * r); assert.ok(it.ratio < 1); run(it, 90, () => 1 / 60); assert.equal(it.ratio, 1); });
test("between two of them it does not swing to and fro", () => { const it = createSharpness(1.5), seen = run(it, 55, (r) => Math.max(1 / 60, 0.02 * r * r)); let changes = 0; seen.forEach((one, n) => { if (n && one !== seen[n - 1]) changes += 1; }); assert.ok(changes <= 2, String(changes)); });
test("no screen, or a picture that hung, says nothing", () => { const it = createSharpness(undefined); assert.equal(it.ratio, 1); assert.equal(it.frame(3), false); assert.equal(it.frame(0), false); });

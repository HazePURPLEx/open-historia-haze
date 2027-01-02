/*! Open Historia — something large made beside a game that goes on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { atOnce, breathe, early, inBreaths, isQuiet, letsGoOf, piece, quietly, taken } from "./quiet.js";

const busy = (ms) => { const until = performance.now() + ms; while (performance.now() < until); }, work = function* (many, each) { for (let n = 0; n < many; n += 1) { busy(each); yield; } return many; };

test("quiet lasts until everybody has let go of it, and nobody lets go twice", () => { const a = quietly(), b = quietly(); assert.equal(piece(12), 4); a(); a(); assert.ok(isQuiet()); b(); assert.ok(!isQuiet()); assert.equal(piece(12), 12); });
test("with each picture no more is done than fits into one piece, however many make something", async () => {
  let picture = 0; globalThis.requestAnimationFrame = (go) => setTimeout(() => { picture += 1; go(performance.now()); }, 10); const done = new Map(), loud = quietly();
  const one = async () => { for (let n = 0; n < 6; n += 1) { await breathe(); busy(3); done.set(picture, (done.get(picture) || 0) + 1); } }; await Promise.all([one(), one(), one()]); assert.ok(Math.max(...done.values()) <= 3, JSON.stringify([...done])); assert.ok(done.size >= 6); loud(); delete globalThis.requestAnimationFrame;
});
test("work in breaths and work at once come to the same", async () => { assert.equal(await inBreaths(work(5, 1)), 5); assert.equal(atOnce(work(5, 0)), 5); });
test("what was made early is given away once, and the rest is let go of", async () => { let gone = 0; await early("a", (function* () { yield; return { dispose() { gone += 1; } }; })()); await early("b", (function* () { yield; return { dispose() { gone += 1; } }; })()); assert.ok(taken("a")); assert.equal(taken("a"), undefined); letsGoOf(); assert.equal(gone, 1); assert.equal(taken("b"), undefined); });

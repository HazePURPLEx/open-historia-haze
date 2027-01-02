/*! Open Historia — tests: who makes the pieces of a world's ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/open/crew.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { createCrew } from "./crew.js";

test("a piece that is finished and not yet taken is not made again", () => {
  const told = [], made = { postMessage: (what) => told.push(what), terminate() {} }, crew = createCrew({ world: { maps: { heights: {}, rivers: {}, base: {} } }, start: () => made, many: 1 }), ends = (name) => made.onmessage({ data: { name } }), names = () => told.slice(1).map((one) => one.name);
  crew.ask(["a", "b"]); crew.ask(["a", "b"]); ends("a"); crew.ask(["a", "b"]); ends("b"); crew.ask(["a", "b"]); assert.deepEqual(names(), ["a", "b"]);
  assert.equal(crew.take().name, "a"); assert.equal(crew.take().name, "b"); assert.equal(crew.take(), undefined); crew.ask(["a"]); assert.deepEqual(names(), ["a", "b", "a"]);
});

test("one that fails is replaced and its piece made by another; once they fail again and again there is nothing more to wait for", (t) => {
  t.mock.method(console, "warn", () => {}); const all = [], start = () => { const one = { told: [], postMessage(what) { this.told.push(what); }, terminate() { this.over = true; } }; all.push(one); return one; }, crew = createCrew({ world: { maps: { heights: {}, rivers: {}, base: {} } }, start, many: 1 }), fails = () => all.at(-1).onerror({ message: "no" });
  crew.ask(["a", "b"]); fails(); assert.equal(all.length, 2); assert.ok(all[0].over && all[1].told[0].world && !crew.lost); crew.ask(["a", "b"]); assert.equal(all[1].told.at(-1).name, "b"); all[1].onmessage({ data: { name: "b" } }); assert.equal(all[1].told.at(-1).name, "a");
  fails(); assert.ok(!crew.lost); fails(); assert.ok(crew.lost && all.length === 3); crew.dispose();
});

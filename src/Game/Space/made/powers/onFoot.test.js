/*! Open Historia — tests of the powers on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/made/powers/onFoot.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { createWalker } from "../../walk/walker.js";
import { aimedAt, createFlight, FOOT, leapsTo } from "./onFoot.js";

const at = (one, x, z, y = 1) => ({ one, at: [x, y, z] }), ids = (row) => row.map(({ one }) => one);
test("the bolt goes to whoever is nearest to where he looks, not through a wall", () => {
  const all = [at("left", -1, -20), at("middle", 0.3, -30), at("behind", 0, 20), at("far", 0, -200)]; assert.equal(aimedAt([0, 1, 0], [0, 0, -1], all).one, "middle"); assert.equal(aimedAt([0, 1, 0], [0, 0, -1], all, FOOT, (_, to) => to[0] < 0).one, "left"); assert.equal(aimedAt([0, 1, 0], [1, 0, 0], all), null);
});
test("it leaps to the nearest who is left, no more than so many, and not over a wide gap", () => {
  const all = [0, 5, 10, 15, 20, 25, 30].map((x) => at(x, x, 0)); assert.deepEqual(ids(leapsTo(all[0], all)), [0, 5, 10, 15, 20]); assert.deepEqual(ids(leapsTo(at("a", 0, 0), [at("b", 5, 0), at("c", 40, 0)])), ["a", "b"]);
});
test("from somebody who is after him it leaps only to others who are; from anybody else to anybody", () => {
  const all = [at("guard", 0, 0), at("passer", 2, 0), at("drone", 6, 0, 4)], foe = (one) => one !== "passer"; assert.deepEqual(ids(leapsTo(all[0], all, FOOT, { foe })), ["guard", "drone"]); assert.deepEqual(ids(leapsTo(all[1], all, FOOT, { foe })), ["passer", "guard", "drone"]);
});
const flier = (first = () => 1) => { const solid = { clear: (x, z) => ({ x, z }) }, walker = createWalker({ x: 0, z: 0, solid }), flight = createFlight({ walker, floor: () => 0, first, clear: solid.clear }), run = (seconds, held) => { for (let t = 0; t < seconds; t += 1 / 60) if (!flight.step(1 / 60, held)) walker.step(1 / 60, held); }; return { me: walker.me, flight, run }; };
test("a short press is a jump, a held one lifts him, he stays up there, and lands by sinking", () => {
  const a = flier(); a.run(0.1, { jump: true }); assert.equal(a.flight.on, false); a.run(2, {}); assert.equal(a.me.y, 0); a.run(2, { jump: true }); assert.ok(a.flight.on && a.me.y > 5); a.run(2, {}); const high = a.me.y; a.run(3, {}); assert.ok(Math.abs(a.me.y - high) < 0.2); a.run(2, { ahead: true }); assert.ok(a.me.z < -8); a.run(8, { sinks: true }); assert.equal(a.flight.on, false); assert.equal(a.me.y, 0); assert.equal(a.me.air, false);
});
test("he doesn't fly through a wall", () => { const wall = (a, b) => (a[2] > -10 && b[2] < -10 ? (a[2] + 10) / (a[2] - b[2]) : 1), a = flier(wall); a.run(1, { jump: true }); a.run(6, { ahead: true, fast: true }); assert.ok(a.me.z > -10 && a.me.z < -8.5); });
test("without the power he falls", () => { const a = flier(); a.run(2, { jump: true }); for (let t = 0; t < 4; t += 1 / 60) if (!a.flight.step(1 / 60, {}, false)) a.run(0, {}) || a.me.air; assert.equal(a.flight.on, false); });
test("over water he stays afloat", () => { const solid = { clear: (x, z) => ({ x, z }) }, walker = createWalker({ x: 0, z: 0, solid }), flight = createFlight({ walker, floor: () => 0, first: () => 1, clear: solid.clear, lands: () => false }); for (let t = 0; t < 1; t += 1 / 60) if (!flight.step(1 / 60, { jump: true })) walker.step(1 / 60, { jump: true }); for (let t = 0; t < 5; t += 1 / 60) flight.step(1 / 60, { sinks: true }); assert.equal(flight.on, true); assert.equal(walker.me.y, 0); });
test("where a hull closes a place in, he stays inside it", () => {
  const solid = { clear: (x, z) => ({ x, z }) }, walker = createWalker({ x: 0, z: 0, solid }), flight = createFlight({ walker, floor: () => 0, first: () => 1, clear: solid.clear, within: (x, y, z) => y < 12 && Math.hypot(x, z) < 30 }), run = (seconds, held) => { for (let t = 0; t < seconds; t += 1 / 60) if (!flight.step(1 / 60, held)) walker.step(1 / 60, held); };
  run(6, { jump: true, fast: true, ahead: true }); assert.ok(walker.me.y < 12 && walker.me.y > 9); assert.ok(Math.hypot(walker.me.x, walker.me.z) < 30); run(6, { sinks: true }); assert.equal(walker.me.y, 0);
});
test("he lands on a street that is drawn as well, however fast he comes down", () => { for (const fast of [false, true]) { const a = flier((from, to) => (from[1] > 0 && to[1] < 0 ? from[1] / (from[1] - to[1]) : 1)); a.run(3, { jump: true }); a.run(8, { sinks: true, fast }); assert.equal(a.me.y, 0); assert.equal(a.flight.on, false); } });

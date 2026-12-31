/*! Open Historia — tests of the watch over the Liss' ring © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/fly/defence/watch.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { watchRules } from "../../../../runtime/space/age/defences.js";
import { byRing, theirsAt } from "./theirs.js";
import { createWatch } from "./watch.js";

const R = 1109.5, RULES = watchRules({}), its = theirsAt(R), gate = its.gates[0], k = R / 1000, NONE = { war: false, price: 0, open: true, broken: { cannon: [], sea: [], shield: false } }, len = (a) => Math.hypot(...a), unit = (a) => a.map((v) => v / len(a)), add = (a, b, m = 1) => a.map((v, n) => v + b[n] * m), out = unit(gate.at);
// Beside the ring, half way to the next gate, so far outside of it.
const by = (far = 120) => add(its.cannons[0].at, unit(its.cannons[0].at), far), still = (at, more = {}) => ({ at, way: [0, 0, 0], front: gate.along, ...more });
const go = (watch, seconds, him, more = {}) => { const said = []; for (let t = 0; t < seconds; t += 1 / 30) said.push(...watch.turn(1 / 30, typeof him === "function" ? him(t) : him, more)); return said; };
const made = (at = {}) => { const watch = createWatch({ r: R, rules: RULES }); watch.now({ ...NONE, ...at }); return watch; };

test("whoever nobody wants comes and goes, and no cannon opens", () => { const watch = made(); assert.deepEqual(go(watch, 60, still(by())), []); assert.equal(watch.step, 0); assert.equal(watch.seen().cannons.length, 0); });
test("wanted: they call him near the ring, two cannons open in three seconds, and he has thirty", () => {
  const watch = made({ price: 5e5 }); assert.deepEqual(go(watch, 5, still(by(3000))), []); assert.deepEqual(go(watch, 4, still(by())), ["called"]); assert.equal(watch.step, 1); assert.equal(watch.why, "wanted"); const { cannons } = watch.seen(); assert.equal(cannons.length, 2); assert.ok(cannons.every(({ open }) => open === 1));
  assert.ok(watch.left < 27 && watch.left > 25); watch.now({ ...NONE }); assert.equal(watch.step, 0, "paid, wherever he paid it"); go(watch, 4, still(by())); assert.equal(watch.seen().cannons.length, 0);
});
test("he leaves in time: over, and called again only when he comes back", () => { const watch = made({ price: 5e5 }); go(watch, 1, still(by())); assert.deepEqual(go(watch, 1, still(by(3000))), ["left"]); assert.deepEqual(go(watch, 1, still(by())), ["called"]); });
test("a shot by the ring: called, and with his weapons away it is over at once; far from the ring nobody hears it", () => {
  const watch = made(); assert.deepEqual(watch.turn(0.03, still(by(3000)), { shot: true }), []); assert.deepEqual(watch.turn(0.03, still(by()), { shot: true }), ["called"]); assert.equal(watch.why, "shot"); watch.settle(); assert.equal(watch.step, 0); assert.deepEqual(go(watch, 5, still(by())), []); assert.deepEqual(watch.turn(0.03, still(by()), { shot: true }), ["called"]);
});
test("he stays: three ships come out of the nearest gate, their light slows him, and after six seconds in it they have him", () => {
  const watch = made({ price: 5e5 }), him = still(by()), first = go(watch, 30.2, him); assert.deepEqual(first, ["called", "patrol"]); assert.equal(watch.ships.length, 3); const away = Math.min(...its.gates.map((one) => len(add(one.at, him.at, -1)))); let t = 0, slowed = 0; const said = [];
  for (; t < 60 && !said.length; t += 1 / 30) { said.push(...watch.turn(1 / 30, him)); slowed = Math.max(slowed, watch.slows); for (const one of watch.ships) { assert.ok(byRing(one.at, R).off > 12, `${byRing(one.at, R).off} from the ring`); assert.ok(len(one.at) > R + 20); assert.ok(len(one.way) < RULES.fast * 1.8); } }
  assert.deepEqual(said, ["held"]); assert.equal(slowed, 0.3); assert.ok(t > 6 && t < 6 + away / RULES.fast + 12, `${t} seconds`); assert.equal(watch.step, 0); assert.deepEqual(go(watch, 20, him), [], "they leave him alone now");
});
test("he runs at once and gets away; whoever only cruises is caught", () => {
  const flee = (v) => { const watch = made({ price: 5e5 }), from = by(); go(watch, 30.1, still(from)); const said = go(watch, 60, (t) => ({ at: add(from, out, v * t), way: out.map((c) => c * v), front: out })); return said[0]; }; assert.equal(flee(270), "away"); assert.equal(flee(95), "held");
});
test("a hit on anything of theirs: four cannons open, and then it is a battle", () => { const watch = made(); assert.deepEqual(watch.turn(0.03, still(by()), { shot: true, hit: true }), ["attack"]); assert.equal(watch.step, 3); const said = go(watch, 5, still(by())); assert.deepEqual(said, ["fight"]); assert.equal(watch.seen().cannons.length, 4); watch.rest(); assert.deepEqual(go(watch, 5, still(by())), []); });
test("at war: called with the same thirty seconds, then all of them; with their shield broken they start nothing", () => {
  const watch = made({ war: true, price: 1e7, open: false }); assert.deepEqual(go(watch, 34, still(by())), ["called", "attack", "fight"]); const open = made({ war: true, price: 1e7, open: true }); assert.deepEqual(go(open, 40, still(by())), []);
});
test("a broken cannon doesn't open, and without a patrol on the rules' page nobody comes", () => {
  const [near] = its.cannons, watch = made({ price: 5, broken: { cannon: [near.n], sea: [], shield: false } }); go(watch, 1, still(add(near.at, unit(near.at), 30))); assert.ok(!watch.seen().cannons.some(({ n }) => n === near.n));
  const alone = createWatch({ r: R, rules: { ...RULES, patrol: 0 } }); alone.now({ ...NONE, price: 5 }); assert.deepEqual(go(alone, 60, still(by())), ["called"]); assert.ok(k > 1);
});

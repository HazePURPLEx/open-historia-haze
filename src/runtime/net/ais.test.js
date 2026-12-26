/*! Open Historia — JAX is on the Net from the start © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { netAis } from "./ais.js";
import { hasNet, netBack, netMoved, normalizeNet } from "./kept.js";
import { withAiOnNet } from "./network.js";
import { daysFor, strengthOf, withBreakIn, withSite } from "./program.js";

const when = { date: "2016-01-01" }, WREN = { id: "ai-1", name: "Wren", tier: "advanced", count: 1 };
const his = (more = {}) => ({ person: { home: "United Kingdom" }, ventures: { settings: { manager: "JAX" }, ventures: [] }, ...more });
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };

test("JAX is on the Net from the start at 1,000: one data centre, and an ordinary country takes 3 days", () => {
  const world = his();
  assert.deepEqual(netAis(world).map(({ name, tier, on, power }) => [name, tier, on, power]), [["JAX", "core", true, 1000]]);
  assert.equal(hasNet(world), false, "and nothing is kept for it: a game with nothing on the Net is as it was");
  const built = ok(withSite(world, { name: "Dock", town: "Leeds", country: "United Kingdom", lng: -1.5, lat: 53.8 }, when));
  assert.equal(daysFor(built, "France"), 3);
  assert.equal(ok(withBreakIn(built, { country: "France", systems: ["banks"] }, when)).net.countries[0].coming.length, 1);
});

test("he can take JAX off it and put him back, whatever else is on it, and an undo puts back what was", () => {
  const world = his({ character: { ais: [WREN] } }), both = ok(withAiOnNet(world, "ai-1", true, when)), off = ok(withAiOnNet(both, "keeper", false, when)), back = ok(withAiOnNet(off, "keeper", true, when));
  assert.deepEqual([world, both, off, back].map(strengthOf), [1000, 1100, 100, 1100]);
  assert.deepEqual(normalizeNet(off.net).ais, ["ai-1"]); assert.equal(normalizeNet(back.net).keeperOff, undefined);
  assert.deepEqual(netMoved(both.net, off.net), ["One of your AIs came off the Net"]); assert.deepEqual(netMoved(off.net, back.net), ["One of your AIs went on the Net"]);
  const alone = ok(withAiOnNet(his(), "keeper", false, when));
  assert.equal(strengthOf(alone), 0); assert.equal(hasNet(alone), true); assert.equal(strengthOf({ ...alone, net: JSON.parse(JSON.stringify(alone.net)) }), 0, "it is kept in a save");
  assert.equal(strengthOf({ ...alone, net: netBack(undefined) }), 1000);
});

test("an AI he built and called JAX is the one that counts, and a story that names nobody gives him none", () => {
  const own = his({ character: { ais: [{ ...WREN, name: "Jax" }] } });
  assert.deepEqual(netAis(own).map((ai) => [ai.id, ai.on]), [["ai-1", false]]); assert.equal(strengthOf(own), 0);
  assert.deepEqual(netAis({ ventures: { settings: {}, ventures: [] } }), []); assert.deepEqual(netAis({}), []);
});

/*! Open Historia — tests: those who fight aboard © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { CHAIR, ENTRY, free, KEEPS, POSTS } from "./plan.js";
import { createWits, RULES } from "./wits.js";

const keepers = (side = 1) => POSTS.map(([x, z, , arm], n) => ({ id: `k${n}`, side, x, z, turn: Math.PI, arm, task: "holds", lead: n === POSTS.length - 1 })), crew = (many, task = "storms") => ENTRY.slice(0, many).map(([x, z], n) => ({ id: `b${n}`, side: 0, x, z, arm: n % 3 === 2 ? "shotgun" : "rifle", task, goal: [CHAIR.x, CHAIR.z + 1.2] }));
const runs = (wits, seconds, now = () => null) => { for (let n = 0; n < seconds * 20 && !wits.over && wits.gone.size === 0; n += 1) { wits.step(0.05, now(wits)); for (const one of wits.all) assert.ok([one.x, one.z, one.turn, one.health].every(Number.isFinite)); } return wits; };

test("whoever keeps the ship stays where they are until somebody comes", () => { const wits = createWits({ rows: keepers(), him: { side: 0 }, dice: sameDice(3) }); for (let n = 0; n < 400; n += 1) wits.step(0.05, { x: 2.6, y: 0, z: 31, v: 0 }); for (const [n, one] of wits.all.entries()) { assert.equal(one.x, POSTS[n][0]); assert.equal(one.warned, false); } });
test("two sides of them fight it out through the ship, and one gives up", () => {
  let won = 0; for (const seed of [1, 2, 3, 4, 5, 6]) { const said = [], wits = runs(createWits({ rows: [...keepers(), ...crew(6).map((one) => ({ ...one, health: 260 }))], dice: sameDice(seed), tell: (what) => said.push(what) }), 400); assert.equal(wits.gone.size, 1, `seed ${seed}: ${Math.round(wits.seconds)} s, ${wits.all.map((one) => `${one.id}:${one.state}/${one.does}`)}`); assert.ok(said.includes("shot")); if (wits.gone.has(1)) won += 1; for (const one of wits.all) assert.ok(free(one.x, one.z), `${one.id} ${one.x} ${one.z}`); } assert.ok(won >= 1);
});
test("whoever stands in the open in the hold is brought down, not at once; behind a door he mends", () => {
  const at = { x: 0, y: 0, z: 23.5, v: 0 }, times = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => { const wits = runs(createWits({ rows: keepers(), him: { side: 0 }, dice: sameDice(seed) }), 120, () => at); assert.equal(wits.over, "beaten"); return wits.seconds; }); assert.ok(Math.min(...times) > 2.5);
  const wits = createWits({ rows: [], him: { side: 0 } }); wits.hurt(wits.me, 60); wits.step(4, { x: 0, y: 0, z: 36 }); assert.equal(Math.round(wits.me.health), 40); for (let n = 0; n < 200; n += 1) wits.step(0.05, { x: 0, y: 0, z: 36 }); assert.equal(wits.me.health, RULES.health.him);
});
test("his crew stays with him, and a side gives up with its leader and the leader's room", () => {
  const wits = createWits({ rows: [...crew(2, "follows"), ...KEEPS.slice(1).map(([x, z], n) => ({ id: `x${n}`, side: 1, x, z: z - 3, arm: "pistol", task: "holds", lead: n === 0 })), { id: "far", side: 1, x: -8.6, z: 11.9, arm: "pistol", task: "holds" }], him: { side: 0 }, dice: sameDice(4) }); for (let n = 0; n < 300; n += 1) wits.step(0.05, { x: 0, y: 0, z: 27 + Math.max(0, 7 - n * 0.05), v: 1 }); for (const one of wits.all.slice(0, 2)) assert.ok(Math.hypot(one.x, one.z - 27) < 9.5, `${one.x} ${one.z}`);
  const [, , lead, mate, far] = wits.all; wits.hurt(lead, 999); assert.equal(wits.gone.size, 0); wits.hurt(mate, 999); assert.ok(wits.gone.has(1)); assert.equal(far.state === "down" || far.state === "yields", true);
});

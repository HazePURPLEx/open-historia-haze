/*! Open Historia — mining from the ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { Quaternion, Vector3 } from "three";
import { HARD, piecesIn } from "../../../../runtime/space/age/ores.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { createMine, stoneAt } from "./mine.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const flight = (rocks) => ({ at: V(), way: V(), turn: new Quaternion(), balls: [], ball: null, row: { long: 2 }, events: [], hits: { rock: 0 }, targets: rocks, dice: sameDice(3), last: 100, seconds: 0, waits: [] });
const rock = (more = {}) => ({ id: 1, kind: "rock", at: V(0, 0, -40), way: V(), r: 8, holds: 12, shape: 0, tone: 0.3, turn: new Quaternion(), axis: V(0, 1, 0), spin: 0.1, age: 5, ...more }), ore = (good, left = 3) => ({ good, left, all: left, done: 0, hot: V(), heat: 0 }), AIM = { from: V(), way: V(0, 0, -1) };
const run = (mine, state, seconds, held = true) => { for (let t = 0; t < seconds; t += 1 / 30) mine.step(1 / 30, state, { held, aim: { from: AIM.from.clone(), way: AIM.way.clone() }, muzzle: V(0, -0.1, -1) }); };

test("the beam brings one piece after another aboard, as fast as the ore is hard", () => {
  const got = [], state = flight([rock({ ore: ore("ore-iron") })]), mine = createMine({ place: () => "moon", room: () => 80, took: (good) => got.push(good) }); run(mine, state, HARD["ore-iron"].ship * 0.9); assert.equal(got.length + mine.pieces.length, 0); assert.ok(mine.beam.rock);
  run(mine, state, HARD["ore-iron"].ship * 2.4); assert.equal(state.targets.find((one) => one.id === 1)?.ore ?? null, null); run(mine, state, 6, false); assert.deepEqual(got, ["ore-iron", "ore-iron", "ore-iron"]); assert.equal(mine.beam, null);
});
test("nothing breaks loose without the beam, out of its reach, or with the hold full", () => {
  for (const [held, at, room] of [[false, -40, 80], [true, -400, 80], [true, -40, 0]]) { const state = flight([rock({ at: V(0, 0, at), ore: ore("ice") })]), mine = createMine({ place: () => "pluto", room: () => room }); run(mine, state, 20, held); assert.equal(state.targets[0].ore.left, 3); assert.equal(mine.pieces.length, 0); }
});
test("a rock that has just come gets its ore once, what is left of one that was shot has none", () => {
  const all = Array.from({ length: 200 }, (_, n) => rock({ id: n, at: V(0, 500, n * 40), r: 3 + (n % 13), piece: n % 2 === 1 })), state = flight(all), mine = createMine({ place: () => "ceres", room: () => 80, dice: sameDice(5) }); run(mine, state, 0.05, false); const with_ = all.filter((one) => one.ore);
  assert.ok(with_.length > 55 && with_.length < 95, String(with_.length)); assert.ok(all.every((one) => one.ore !== undefined && (!one.piece || one.ore === null))); for (const { ore: its } of with_) assert.ok(its.left >= 2 && its.left <= piecesIn(its.good, 1)); const was = with_[0].ore; run(mine, state, 0.05, false); assert.equal(with_[0].ore, was);
});
test("the beam ends on the stone", () => { const one = rock(), hit = stoneAt(one, V(), V(0, 0, -1)); assert.ok(hit.off > 28 && hit.off < 40); assert.equal(stoneAt(one, V(), V(0, 1, 0)), null); });
test("over a giant the beam draws helium-3 out of the clouds", () => {
  const got = [], state = flight([]); state.balls = [{ at: V(0, 0, -1100), r: 1000, low: 10 }]; const mine = createMine({ place: () => "saturn", skims: () => true, room: () => 80, took: (good) => got.push(good) }); run(mine, state, HARD.helium3.ship * 1.1); assert.deepEqual(got, ["helium3"]); assert.ok(mine.skim);
});

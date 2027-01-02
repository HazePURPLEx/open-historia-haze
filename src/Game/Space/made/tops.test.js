/*! Open Historia — tests of stones one can stand on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createWalker } from "../walk/walker.js";
import { shapesOf } from "./kit.js";
import { createStops } from "./stops.js";
import { solidAs, topOf } from "./tops.js";

const SHAPES = shapesOf({}), flat = { sea: -1e4, towns: { say: null }, height: () => 0, besides: () => 1e9 }, tops = {}, topsOf = (name) => (tops[name] ??= solidAs(name) && { as: solidAs(name), top: topOf(SHAPES[name][0](0.5)) }) || null;
const stopsWith = (name, w, tall = w, turn = 0.7) => { const stops = createStops(flat, (one) => SHAPES[one]?.[3] || 0, { tops: topsOf }); stops.add("a", [[name, new Float32Array([0, 0, 0, turn, w, tall, 1, 1, 1, 0.5])]]); return stops; };
const STONES = Object.keys(SHAPES).filter((name) => solidAs(name));

test("every stone is as high from above as its shape is", () => { assert.ok(STONES.length > 60); for (const name of STONES) { const { top } = topsOf(name); let most = -1e9; for (let x = -top.r; x < top.r; x += top.r / 30) for (let z = -top.r; z < top.r; z += top.r / 30) most = Math.max(most, top.at(x, z)); assert.ok(most > top.high * 0.75 - 0.05 && most <= top.high + 1e-6, `${name}: ${most} of ${top.high}`); } });
test("whoever walks at a large stone stops at it, from every side, and never gets stuck", () => {
  for (const name of STONES.filter((one) => solidAs(one) === "whole" && !/plate|orbs/.test(one))) { const size = 5, stops = stopsWith(name, size), solid = topsOf(name).top; for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2, walker = createWalker({ x: Math.sin(a) * 9, z: -Math.cos(a) * 9, turn: a + Math.PI, solid: stops }), { me } = walker; for (let n = 0; n < 60 * 6; n += 1) { walker.step(1 / 60, { ahead: true, fast: true }); const h = stops.floor(me.x, me.z, 1e3); assert.ok(!(h > me.y + 0.75), `${name}: inside it, ${h - me.y} deep`); }
    // (Straight away from its middle, and where a spike of it stands there, another way.)
    const out = Math.atan2(me.x, -me.z); let away = false; for (let way = 0; way < 6 && !away; way += 1) { me.turn = out + (way % 2 ? 1 : -1) * Math.ceil(way / 2) * 0.8; for (let n = 0; n < 60 * 6; n += 1) walker.step(1 / 60, { ahead: true, jump: n === 60 }); away = Math.hypot(me.x, me.z) > solid.r * size; } assert.ok(away, `${name}: can't get away from ${k}`);
  } }
});
test("he lands on top of a stone, stands there and jumps off again", () => {
  for (const [name, size] of [["crag2", 4], ["block0", 3], ["iceblock0", 3], ["table0", 6], ["balanced0", 8]]) {
    const stops = stopsWith(name, size), walker = createWalker({ x: 0, z: 0, solid: stops, gravity: 1.62, ground: () => 0 }), { me } = walker; me.y = 14; me.air = true; for (let n = 0; n < 60 * 20; n += 1) walker.step(1 / 60, {}); const top = stops.floor(0, 0, 1e3); assert.ok(!me.air && Math.abs(me.y - top) < 0.05 && top > 1, `${name}: ${me.y} of ${top}`);
    walker.step(1 / 60, { jump: true }); assert.ok(me.air); for (let n = 0; n < 60 * 30; n += 1) walker.step(1 / 60, { ahead: true, fast: true }); assert.ok(!me.air && Math.abs(me.y) < 0.02, `${name}: down again, at ${me.y}`);
  }
});

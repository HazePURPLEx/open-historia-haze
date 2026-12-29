/*! Open Historia — tests for the measured ground of a real world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/open/relief.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { createCrew } from "./crew.js";
import { createReal, woodsAt } from "./real.js";
import { evened, createRelief, sheetFor, watered } from "./relief.js";
import { makePiece, pointsIn } from "./tiles.js";

const SIDE = 256, R = 6371000, flat = (w, h, fill) => ({ w, h, data: Uint8ClampedArray.from({ length: w * h * 4 }, (_, n) => fill[n % 4]) }), water = flat(8, 4, [0, 0, 0, 255]), at = (lng, lat) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
// A made-up world: 500 m high in the east, 100 m deep under the sea in the west, a point like any other nowhere flat.
const highAt = (lng, i, j) => (lng > 0 ? 500 : -100) + ((i * 7 + j * 13) % 10), asked = [], take = async (url) => { asked.push(url); if (url.startsWith("colours")) return { width: 4, height: 4, data: Uint8ClampedArray.from({ length: 64 }, (_, n) => [50, 70, 40, 255][n % 4]) }; const [z, x, y] = url.split("/").slice(1).map(Number), data = new Uint8ClampedArray(SIDE * SIDE * 4); for (let j = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) { const lng = ((x + (i + 0.5) / SIDE) / 2 ** z) * 360 - 180, v = highAt(lng, i, j) + 32768, n = (j * SIDE + i) * 4; data[n] = v >> 8; data[n + 1] = v & 255; data[n + 3] = y >= 0 ? 255 : 0; } return { width: SIDE, height: SIDE, data }; };
const real = { heights: "h/{z}/{x}/{y}", colours: "colours/{x}/{y}", pieces: new Array(16).fill("1".repeat(32)), sea: 0 };

test("a sheet is as fine as the points asked for, and no finer than there is", () => { assert.equal(sheetFor(1), 12); assert.equal(sheetFor(1e6), 0); assert.ok(sheetFor(400) > sheetFor(4000)); });
test("water is where many points beside each other are exactly as high, and flat dry ground isn't", () => {
  const raw = Float32Array.from({ length: SIDE * SIDE }, (_, n) => 300 + (n % 7) + ((n / SIDE) | 0) % 5); for (let j = 100; j < 130; j += 1) for (let i = 100; i < 130; i += 1) raw[j * SIDE + i] = 290; for (let j = 20; j < 26; j += 1) for (let i = 20; i < 26; i += 1) raw[j * SIDE + i] = 295;
  const { high, level } = watered(raw, () => 0, 12), lake = 115 * SIDE + 115, field = 23 * SIDE + 23; assert.equal(level[lake], 290); assert.ok(high[lake] < 290); assert.ok(level[field] < -1e8); assert.equal(high[field], 295);
  const sea = watered(raw.map(() => 0), () => 1, 12); assert.equal(sea.level[lake], 0); assert.ok(sea.high[lake] < -2);
  const polder = watered(raw.map((v) => v - 310), () => 0, 12); assert.ok(polder.level[field + 40] < -1e8, "land below the sea stays dry where no water is");
});
test("the ground is where it was measured, and a coarser sheet stands in until the finest has come", async () => {
  const relief = createRelief({ real, water: flat(8, 4, [255, 255, 255, 255]), take }), here = at(10, 45); assert.ok(await relief.begin()); const before = relief.at(...here, 1).high; assert.ok(before > 480 && before < 520); assert.equal(relief.known(...here), false); const { version } = relief;
  await relief.ready(here, 1, true); assert.ok(relief.version > version); for (let n = 0; n < 50 && !relief.known(...here); n += 1) await new Promise((go) => { setTimeout(go, 5); }); assert.ok(relief.known(...here)); const { high, water: wet } = relief.at(...here, 1); assert.ok(high > 495 && high < 515); assert.ok(wet < -1e8);
  const sea = at(-10, 45); await relief.ready(sea, 1, false); assert.equal(relief.at(...sea, 1).water, 0); assert.ok(relief.at(...sea, 1).high < -50);
});
test("without the internet it says so, and nothing breaks", async () => { const relief = createRelief({ real, water, take: async () => { throw new Error("offline"); } }); assert.equal(await relief.begin(), false); assert.equal(relief.at(0, 0, 1, 1).high, 0); });
test("a piece of it is made like one of any other world, its points where he walks", async () => {
  const its = createReal({ maps: { base: flat(8, 4, [60, 80, 40, 255]), water }, look: { sea: 0 }, radius: R, real, take }), name = "0/14/9000/12000"; await its.begin(); const { places, step } = pointsIn(name, R); await its.ready(places, step); const piece = makePiece(its, name); assert.ok(piece.least > 470 && piece.most < 540); assert.equal(piece.water, null); assert.ok(piece.hue[1] > piece.hue[0]);
  assert.ok(its.grows([0.05, 0.08, 0.03]) > 0.9); assert.equal(its.grows([0.44, 0.33, 0.23]), 0);
});
test("firs stand where it is cool and no tree where it is too cold for any", () => {
  assert.deepEqual(woodsAt(0, 100, 0.9), { trees: 1, firs: 0, hot: 0, wet: 1 }); assert.equal(woodsAt(28.5, 3).firs, 0); assert.ok(woodsAt(12, 300, 0.4).hot > 0.9 && woodsAt(12, 300, 0.4).wet === 0); assert.ok(woodsAt(38, 1300).firs > 0.4); assert.ok(woodsAt(62, 200).firs > 0.9 && woodsAt(62, 200).trees < 0.3); assert.ok(woodsAt(52, 50).firs < 0.2 && woodsAt(52, 50).trees > 0.8); assert.ok(woodsAt(46, 2700).firs < 0.2); assert.deepEqual([woodsAt(80, 0).trees, woodsAt(80, 0).firs], [0, 0]);
});

test("a piece that is finished and not yet taken is not made again", () => {
  const told = [], made = { postMessage: (what) => told.push(what), terminate() {} }, crew = createCrew({ world: { maps: { heights: {}, rivers: {}, base: {} } }, start: () => made, many: 1 }), ends = (name) => made.onmessage({ data: { name } }), names = () => told.slice(1).map((one) => one.name);
  crew.ask(["a", "b"]); crew.ask(["a", "b"]); ends("a"); crew.ask(["a", "b"]); ends("b"); crew.ask(["a", "b"]); assert.deepEqual(names(), ["a", "b"]);
  assert.equal(crew.take().name, "a"); assert.equal(crew.take().name, "b"); assert.equal(crew.take(), undefined); crew.ask(["a"]); assert.deepEqual(names(), ["a", "b", "a"]);
});
test("a single point that stands far over all round it is an error of measuring; a mountain is not", () => {
  const S = 256, flat = Float32Array.from({ length: S * S }, (_, n) => 4 + ((n * 7) % 5)), peak = Float32Array.from({ length: S * S }, (_, n) => Math.max(0, 1500 - 34 * Math.hypot((n % S) - 128, Math.floor(n / S) - 128))); flat[100 * S + 60] = 394; flat[100 * S + 61] = 131; flat[180 * S + 9] = -293; flat[0] = 209;
  const out = evened(flat), same = evened(peak); assert.ok(out.every((h) => h >= 4 && h <= 8)); assert.deepEqual(same, peak); const cliff = Float32Array.from({ length: S * S }, (_, n) => (n % S > 90 ? 210 : 3)); assert.deepEqual(evened(cliff), cliff);
});

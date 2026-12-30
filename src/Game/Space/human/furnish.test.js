/*! Open Historia — tests for what makes a street look lived in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/human/furnish.test.js
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { readParts } from "../parts/parts.js";
import { buildCity } from "../walk/city.js";
import { cityOf } from "../walk/plan.js";
import { builder } from "../walk/shapes.js";
import { streetSpots } from "../talk/spots.js";
import { createSolid } from "../walk/solid.js";
import { baysOn, door, furnish, onWall, wallsOf } from "./furnish.js";
import { CLEAR_OF, dressPad } from "./pad.js";
import { LAYERS } from "./surfaces.js";
import { boxes, SUITS, VEHICLES } from "./things.js";
import { bedsOf } from "./crops.js";
import { dressQuarter, FINE, WORKING } from "./quarters.js";
import { claysOf } from "./tones.js";

const plots = "0:homes 1:works 2:homes 3:farm 4:water 5:homes 6:homes".split(" ").map((one) => ({ at: Number(one.split(":")[0]), what: one.split(":")[1] })), CITY = cityOf({ plots, bars: { air: 0.03, warmth: 0.32, water: 0.07, life: 0 } });
const made = () => { const { trees } = buildCity(CITY), was = [...trees]; return { ...furnish(CITY, trees), trees: was, grown: trees.length - was.length }; }, IT = made();
const pieces = (set) => { const file = fs.readFileSync(new URL(`../../../../public/space-age/parts/${set}.bin`, import.meta.url)); return readParts(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)); };
// (A vehicle has files of its own.)
const stands = (set, name) => set === VEHICLES && ["glb"].concat(["skin", "bumps", "rough"].map((what) => `${what}.webp`)).every((end) => fs.existsSync(new URL(`../../../../public/space-age/vehicles/${name}${end === "glb" ? "." : "-"}${end}`, import.meta.url)));

test("a street is the same each time", () => { const again = made(); assert.deepEqual(again.things, IT.things); assert.deepEqual(again.parts.map(({ shape }) => shape.attributes.position.array), IT.parts.map(({ shape }) => shape.attributes.position.array)); });
test("homes and the quarters where people work are dressed, and every number is one", () => { assert.deepEqual([...new Set(IT.parts.map(({ at }) => at))].sort(), [0, 1, 2, 3, 4, 5, 6]); for (const { shape } of IT.parts) for (const key of ["position", "normal", "stuff", "tint"]) assert.ok(shape.attributes[key].array.every(Number.isFinite), key); });
test("everything that stands about is in its file, and the pictures of the surfaces are there", () => {
  const sets = new Map(["street", "crates", "cargo", "gear", "works", "wall", "guns"].map((set) => [set, pieces(set)])); for (const { rows } of IT.things) for (const { set, name } of rows) assert.ok(set === SUITS || stands(set, name) || sets.get(set).has(name), `${set}/${name}`); assert.ok(IT.grown > 50);
  for (const name of Object.keys(LAYERS)) for (const what of ["colour", "lie"]) assert.ok(fs.existsSync(new URL(`../../../../public/space-age/human/${name}-${what}.webp`, import.meta.url)), `${name}-${what}`);
});
test("nothing on the ground stands in a house or in a tree", () => {
  const inside = (one, x, z) => Math.abs(x - one.x) < one.w - 0.05 && Math.abs(z - one.z) < one.d - 0.05;
  for (const { rows } of IT.things) for (const { name, at: [x, y, z] } of rows) if (y < 0.2) { assert.ok(!CITY.homes.some((one) => inside(one, x, z)), name); assert.ok(!IT.trees.some((one) => one.y < 1 && !one.bush && Math.hypot(one.x - x, one.z - z) < 0.6), `${name} in a tree`); }
});
test("one can still go round every house: something stands in the way at its walls, but a way of a metre is left between it and the next house", () => {
  const solid = createSolid(), shape = boxes(IT.things); solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array });
  for (const { rows } of IT.things) for (const { name, at: [x, y, z] } of rows) { if (y > 0.2 || name === "manhole") continue; const beside = CITY.homes.map((one) => Math.hypot(Math.max(0, Math.abs(x - one.x) - one.w), Math.max(0, Math.abs(z - one.z) - one.d))).sort((a, b) => a - b); assert.ok(beside[1] > 1.4, `${name} ${beside[1]}`); }
});
test("doors and frames go by the windows of the house", () => { for (const h of CITY.homes.filter((one) => !one.tower && one.kind !== "hall")) for (const wall of wallsOf(h)) { assert.ok(Math.abs(Math.hypot(...wall.out) - 1) < 1e-9); const p = [wall.a[0] + wall.way[0] * wall.long * 0.5 + wall.out[0], wall.a[1] + wall.way[1] * wall.long * 0.5 + wall.out[1]]; assert.ok(Math.abs(p[0] - h.x) > h.w || Math.abs(p[1] - h.z) > h.d, "its outside is outside"); for (const u of baysOn(wall)) assert.ok(Math.abs((((u + wall.from) / 3.1) % 1) - 0.5) < 1e-6); } });

test("on a landing field everything stands clear of where ships come down, on the field's own ground", () => {
  const b = builder(), { rows, lamps } = dressPad(b, { x: 0, z: 0 }, 22, { door, onWall }), { position: { array }, stuff } = b.done().attributes, sets = new Map(["street", "crates", "cargo", "gear", "guns"].map((set) => [set, pieces(set)])); assert.equal(lamps.length, 3); assert.ok(stuff.array.every(Number.isFinite));
  for (let n = 0; n < array.length; n += 3) { assert.ok([array[n], array[n + 1], array[n + 2]].every(Number.isFinite)); if (array[n + 1] > 0.3) assert.ok(Math.hypot(array[n], array[n + 2]) > CLEAR_OF - 0.6, `${array.slice(n, n + 3)}`); }
  for (const { set, name, at } of rows) { assert.ok(stands(set, name) || sets.get(set).has(name), name); assert.ok(Math.hypot(at[0], at[2]) > CLEAR_OF, name); }
});

test("people stand where there is room: by a door, at the screen and two beside a rover, who look at each other", () => {
  const solid = createSolid(); for (const { shape } of IT.parts) solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array, holds: shape.userData.holds });
  const pairs = IT.meets.filter((one) => one.length > 1); assert.ok(pairs.length); for (const [a, b] of pairs) { const l = Math.hypot(b.x - a.x, b.z - a.z); assert.ok(l > 0.9 && l < 1.6); assert.ok((Math.sin(a.turn) * (b.x - a.x) + Math.cos(a.turn) * (b.z - a.z)) / l > 0.99); assert.ok((Math.sin(b.turn) * (a.x - b.x) + Math.cos(b.turn) * (a.z - b.z)) / l > 0.99); }
  const spots = streetSpots(CITY, solid, 8, { x: 0, z: 0 }, IT.meets); assert.equal(spots.length, 8); assert.ok(spots.filter((one) => IT.meets.flat().some((each) => each.x === one.x && each.z === one.z)).length >= 5); for (const { x, z } of spots) assert.ok(!solid.taken(x, z)); assert.equal(streetSpots(CITY, solid, 3).length, 3);
});

test("every quarter where people work has what belongs to it: whole numbers, pieces that are in their files, the same each time, and inside its plot", () => {
  const sets = new Map(["street", "crates", "cargo", "gear", "works", "wall", "guns"].map((set) => [set, pieces(set)])), clays = claysOf(null);
  for (const what of WORKING) {
    const make = () => { const b = builder(), f = builder(), more = dressQuarter(what, { b, f, x: 0, z: 0, at: 7, door, onWall, clays }); return { ...more, far: b.done(), fine: f.done() }; }, one = make(), two = make(); assert.deepEqual(one.rows, two.rows, what);
    for (const shape of [one.far, one.fine]) if (shape.attributes.position) for (const key of ["position", "normal", "stuff", "tint"]) assert.ok(shape.attributes[key].array.every(Number.isFinite), `${what} ${key}`);
    const { array } = one.far.attributes.position; for (let n = 0; n < array.length; n += 3) assert.ok(Math.abs(array[n]) < 62 && Math.abs(array[n + 2]) < 62, `${what} ${array.slice(n, n + 3)}`);
    for (const { set, name, at } of one.rows) { assert.ok(stands(set, name) || sets.get(set)?.has(name), `${what} ${set}/${name}`); assert.ok(at.every(Number.isFinite)); } for (const each of one.lamps) assert.ok([each.x, each.y, each.z].every(Number.isFinite));
  }
  assert.ok(FINE > 100);
});
test("a farm's beds don't lie in each other and some of them are ripe", () => { const beds = bedsOf(3); assert.equal(beds.length, 22); assert.ok(beds.some(({ ripe }) => ripe) && beds.some(({ ripe }) => !ripe)); for (const a of beds) for (const b of beds) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= a.half + b.half || Math.abs(a.z - b.z) > 5.6); });

test("built a second time, as when the graphics card has lost it all, a town is the same down to every number", () => {
  const all = () => { const city = buildCity(CITY); return [...city.parts, ...furnish(CITY, city.trees).parts]; }, first = all(), second = all(); assert.equal(first.length, second.length);
  first.forEach(({ at, shape }, n) => { assert.equal(second[n].at, at); for (const [name, one] of [...Object.entries(shape.attributes), ["index", shape.index]]) assert.deepEqual((name === "index" ? second[n].shape.index : second[n].shape.attributes[name]).array, one.array, `${at} ${name}`); });
});
test("one is stopped by the same walls whether they tell all of their stuff or only its kind", () => {
  const { parts } = buildCity(CITY), whole = createSolid(), short = createSolid(); for (const { shape } of parts) { const { position, stuff } = shape.attributes, net = { position: position.array, index: shape.index.array }; whole.add({ ...net, stuff: stuff.array }); short.add({ ...net, kinds: Uint8Array.from({ length: stuff.count }, (_, n) => stuff.array[n * 4]) }); }
  let wet = 0; for (let x = -190; x < 190; x += 3.7) for (let z = -190; z < 190; z += 3.9) { assert.deepEqual(short.clear(x, z), whole.clear(x, z)); assert.equal(short.wet(x, z), whole.wet(x, z)); wet += whole.wet(x, z) ? 1 : 0; } assert.ok(wet > 0);
});

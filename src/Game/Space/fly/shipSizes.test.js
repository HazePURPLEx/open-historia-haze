/*! Open Historia — a ship is as long in every view, tried © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import * as THREE from "three";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { FOOT } from "../land/way.js";
import { SHIPS } from "./flight.js";
import { BUILT, FOUND, readFound } from "./found.js";
import { createShip, MAKE } from "./ships.js";

test("the ships one flies are modelled as long as they are said to be, and stand on the ground so", () => {
  assert.equal(FOOT, METRES);
  for (const [key, { long }] of Object.entries(SHIPS)) {
    assert.ok(Math.abs(long * METRES - SHIP_METRES[key]) < 0.5, key);
    if (FOUND.includes(key)) continue;
    const ship = createShip(key, { shades: false }), solid = new THREE.Box3();
    ship.group.traverse((one) => { if (one.isMesh && !one.material.transparent && one.material.blending !== THREE.AdditiveBlending) solid.expandByObject(one); });
    const real = (solid.max.z - solid.min.z) * METRES; assert.ok(Math.abs(real / SHIP_METRES[key] - 1) < 0.2, `${key} is ${real.toFixed(1)} m`); ship.dispose();
  }
});

test("those he found are as long in their files, whole, and what ships.js says of them is what the file says", () => {
  for (const key of FOUND) {
    const file = fs.readFileSync(new URL(`../../../../public/space-age/found-ships/${key}.bin`, import.meta.url)), one = readFound(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)), solid = new THREE.Box3(), engines = [], muzzles = [];
    for (const shape of Object.values(one.parts)) { shape.computeBoundingBox(); solid.union(shape.boundingBox); const { array } = shape.index; assert.equal(array.length % 3, 0); assert.ok(array.every((n) => n < shape.attributes.position.count), key); }
    assert.ok(Math.abs(((solid.max.z - solid.min.z) * METRES) / SHIP_METRES[key] - 1) < 0.05, key); assert.equal(one.long, SHIPS[key].long);
    const found = (name) => assert.equal(name, key), { long } = MAKE[key]({ found, core: () => {}, part: () => ({ found, group: { userData: {} } }), engine: (...all) => engines.push(all), muzzle: (...all) => muzzles.push(all) }); assert.equal(long, one.long);
    const near = (a, b) => a.every((v, n) => Math.abs(v - b[n]) < 0.05); assert.equal(engines.length, one.engines.length); for (const { at, r } of one.engines) assert.ok(engines.some((each) => near(at, each) && Math.abs(each[3] - r) < 0.001), key); assert.equal(muzzles.length, one.muzzles.length); for (const at of one.muzzles) assert.ok(muzzles.some((each) => near(at, each)), key);
    if (BUILT.includes(key)) { assert.ok(one.built); continue; }
    for (const what of ["colour", "make", "face"]) assert.ok(fs.existsSync(new URL(`../../../../public/space-age/found-ships/${key}-${what}.webp`, import.meta.url)), `${key} ${what}`);
  }
});

test("a fleet's ships are to each other as the map of space draws them", () => {
  const file = fs.readFileSync(new URL("../../../../public/space-age/ships.bin", import.meta.url)), { ships } = JSON.parse(file.subarray(4, 4 + file.readUInt32LE(0)));
  for (const [kind, { size }] of Object.entries(ships)) assert.ok(Math.abs(SHIP_METRES[kind] / SHIP_METRES.cruiser - size) < 0.02, kind);
});

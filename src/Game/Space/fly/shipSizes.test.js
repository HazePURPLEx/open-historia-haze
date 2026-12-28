/*! Open Historia — a ship is as long in every view, tried © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import * as THREE from "three";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { FOOT } from "../land/way.js";
import { SHIPS } from "./flight.js";
import { createShip } from "./ships.js";

test("the ships one flies are modelled as long as they are said to be, and stand on the ground so", () => {
  assert.equal(FOOT, METRES);
  for (const [key, { long }] of Object.entries(SHIPS)) {
    assert.ok(Math.abs(long * METRES - SHIP_METRES[key]) < 0.5, key);
    const ship = createShip(key, { shades: false }), solid = new THREE.Box3();
    ship.group.traverse((one) => { if (one.isMesh && !one.material.transparent && one.material.blending !== THREE.AdditiveBlending) solid.expandByObject(one); });
    const real = (solid.max.z - solid.min.z) * METRES; assert.ok(Math.abs(real / SHIP_METRES[key] - 1) < 0.2, `${key} is ${real.toFixed(1)} m`); ship.dispose();
  }
});

test("a fleet's ships are to each other as the map of space draws them", () => {
  const file = fs.readFileSync(new URL("../../../../public/space-age/ships.bin", import.meta.url)), { ships } = JSON.parse(file.subarray(4, 4 + file.readUInt32LE(0)));
  for (const [kind, { size }] of Object.entries(ships)) assert.ok(Math.abs(SHIP_METRES[kind] / SHIP_METRES.cruiser - size) < 0.02, kind);
});

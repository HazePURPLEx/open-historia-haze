/*! Open Historia — the feet of the animals of other worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { Group, Matrix4, Quaternion, Vector3 } from "three";
import { readThing } from "./bring.js";
import { createGait } from "./gait.js";

const read = (name) => { const file = fs.readFileSync(new URL(`../../../../../public/space-age/wild/${name}.bin`, import.meta.url)); return readThing(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)); };

test("a foot stands where it is set down, whichever way the animal looks, however big it is and on a slope", () => {
  for (const name of ["dragon", "reaper", "rhino", "wolf", "icespider", "lava", "croc", "boar", "beetle", "spider", "giant"]) {
    const gait = createGait(name, read(name).bones), holds = new Group(), inner = new Group(); inner.scale.setScalar(5); inner.add(gait.root); holds.add(inner);
    for (const speed of [0, 0.3]) for (let turn = -3; turn < 3; turn += 1) {
      holds.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(-0.05, 1, -0.08).normalize()).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn)); holds.updateMatrixWorld(true); for (let n = 0; n < 40; n += 1) gait.pose(1 / 30, { speed, ground: () => 0 }); holds.updateMatrixWorld(true);
      const back = new Matrix4().copy(inner.matrixWorld).invert(); for (const { bone, tip, leg } of gait.soles) if (leg && leg.high < 0.05) { const at = leg.toe.clone().sub(leg.ankle); assert.ok(tip.y === at.y); const off = at.applyMatrix4(bone.matrixWorld).applyMatrix4(back).distanceTo(leg.foot); assert.ok(off < 0.08, `${name} ${leg.name}, turned by ${turn}: ${off.toFixed(3)}`); }
    }
  }
});

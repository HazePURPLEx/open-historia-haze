/*! Open Historia — the feet of the animals of other worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { Group, Matrix4, MeshBasicMaterial, Quaternion, Skeleton, SkinnedMesh, Vector3 } from "three";
import { readThing } from "./bring.js";
import { createGait } from "./gait.js";

const read = (name) => { const file = fs.readFileSync(new URL(`../../../../../public/space-age/wild/${name}.bin`, import.meta.url)); return readThing(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)); };

const ANIMALS = ["dragon", "reaper", "rhino", "wolf", "icespider", "lava", "croc", "boar", "beetle", "spider", "giant", "glowcrab", "hermit"];

test("a foot stands where it is set down, whichever way the animal looks, however big it is and on a slope", () => {
  for (const name of ANIMALS) {
    const gait = createGait(name, read(name).bones), holds = new Group(), inner = new Group(); inner.scale.setScalar(5); inner.add(gait.root); holds.add(inner);
    for (const speed of [0, 0.3]) for (let turn = -3; turn < 3; turn += 1) {
      holds.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(-0.05, 1, -0.08).normalize()).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn)); holds.updateMatrixWorld(true); for (let n = 0; n < 40; n += 1) gait.pose(1 / 30, { speed, ground: () => 0 }); holds.updateMatrixWorld(true);
      const back = new Matrix4().copy(inner.matrixWorld).invert(); for (const { bone, tip, leg } of gait.soles) if (leg && leg.high < 0.05) { const at = leg.toe.clone().sub(leg.ankle); assert.ok(tip.y === at.y); const off = at.applyMatrix4(bone.matrixWorld).applyMatrix4(back).distanceTo(leg.foot); assert.ok(off < 0.08, `${name} ${leg.name}, turned by ${turn}: ${off.toFixed(3)}`); }
    }
  }
});

test("standing, every foot touches the ground: none hangs over it or goes into it", () => {
  for (const name of ANIMALS) {
    const it = read(name), gait = createGait(name, it.bones), shape = it.fine[0], { skinIndex, skinWeight, position } = shape.attributes, holds = new Group(), mesh = new SkinnedMesh(shape, new MeshBasicMaterial()), at = new Vector3();
    holds.add(gait.root, mesh); holds.updateMatrixWorld(true); mesh.bind(new Skeleton(gait.bones), mesh.matrixWorld); for (let n = 0; n < 60; n += 1) gait.pose(1 / 30, { speed: 0, ground: () => 0 }); holds.updateMatrixWorld(true); mesh.skeleton.update();
    for (const leg of gait.legs) {
      const bone = gait.bones.findIndex((one) => one.name === `${leg.name}c`); let low = Infinity;
      for (let n = 0; n < position.count; n += 1) { const held = [0, 1, 2, 3].reduce((sum, k) => sum + (skinIndex.getComponent(n, k) === bone ? skinWeight.getComponent(n, k) : 0), 0); if (held > 0.5) low = Math.min(low, mesh.getVertexPosition(n, at).y); }
      assert.ok(Math.abs(low - it.low.y) < 0.008, `${name} ${leg.name}: ${(low - it.low.y).toFixed(3)}`);
    }
  }
});

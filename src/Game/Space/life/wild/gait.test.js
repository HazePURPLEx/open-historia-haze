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

test("going, turning, starting and stopping on rough ground, a foot that stands doesn't slide", () => {
  const hill = (x, z) => 0.8 * Math.sin(x / 9) * Math.cos(z / 7) + 0.1 * Math.sin(x / 2.3) * Math.sin(z / 2.9);
  for (const name of ANIMALS) {
    const it = read(name), group = new Group(), holds = new Group(), inner = new Group(), gait = createGait(name, it.bones, { on: group, low: it.low.y }), size = 3, at = new Vector3(), was = new Map(); inner.scale.setScalar(size); inner.position.y = -it.low.y * size; inner.add(gait.root); holds.add(inner); group.add(holds); let turn = 0.4, x = 0, z = 0, stood = 0, slid = 0;
    for (let n = 0; n < 1200; n += 1) {
      const speed = [0, 0.9, 0.4, 0][Math.floor(n / 150) % 4], spin = [0, 0.3, -0.5][Math.floor(n / 200) % 3], dt = 1 / 60, way = gait.aside ? turn + Math.PI / 2 : turn; turn += spin * dt; x += Math.sin(way) * speed * dt; z += Math.cos(way) * speed * dt; holds.position.set(x, hill(x, z), z); holds.rotation.y = turn; gait.pose(dt, { speed: speed / size, turn: spin, floor: hill }); group.updateMatrixWorld(true);
      for (const { bone, tip, leg } of gait.soles) if (leg) { if (leg.t !== null) { was.delete(leg.name); continue; } at.copy(tip).applyMatrix4(bone.matrixWorld); const old = was.get(leg.name); if (old && n > 2) { stood += 1; if (Math.hypot(at.x - old.x, at.z - old.z) > 0.002) slid += 1; } was.set(leg.name, at.clone()); }
    }
    assert.ok(stood > 1000 && slid < stood * 0.03, `${name}: ${slid} of ${stood}`);
  }
});

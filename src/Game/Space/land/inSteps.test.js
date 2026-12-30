// What is made in steps while he flies off is the same as if it were made at once.
import assert from "node:assert/strict";
import test from "node:test";
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Raycaster, SphereGeometry, TorusKnotGeometry, Vector3 } from "three";
import { grow, growing, limb } from "../arms/grown.js";
import { builder, KIND } from "../walk/shapes.js";
import { createSolid } from "../walk/solid.js";
import { skinning, worldSkin } from "../world/worldSkin.js";
import { barsNow } from "../world/worldLook.js";
import { createStanding } from "./ship.js";

test("what stands in the way is the same whether it is gone through at once, in steps, or in the middle of them", () => {
  const b = builder(); for (let n = 0; n < 60; n += 1) b.box((n % 8) * 5 - 20, Math.floor(n / 8) * 5 - 18, 1 + (n % 3) * 0.4, 0.8, (n % 4) * 0.2, 0.6 + (n % 5), KIND.paint, "#000000", { turn: n * 0.3 }); const { attributes: { position, stuff }, index } = b.done(), what = { position: position.array, stuff: stuff.array, index: index.array };
  const [once, steps, asked] = [false, true, true].map((later) => { const one = createSolid(later); one.add(what); return one; }); for (const work = steps.work(50); !work.next().done;); const work = asked.work(50); work.next(); work.next();
  for (let x = -24; x < 24; x += 0.37) for (let z = -22; z < 22; z += 0.41) for (const one of [asked, steps]) assert.deepEqual([one.taken(x, z), one.floor(x, z, 1), one.over(x, z, 1)], [once.taken(x, z), once.floor(x, z, 1), once.over(x, z, 1)]);
});

test("the legs of a ship stand under its body, as high as three.js itself finds it there", () => {
  const legs = [[0.1, -0.2], [-0.1, -0.2], [0.02, 0.25], [0.4, 0.1]], made = () => { const group = new Group(); for (const [shape, at, turn] of [[new TorusKnotGeometry(1, 0.35, 90, 14), [0, 0.2, 0], 0.4], [new BoxGeometry(3, 0.4, 6), [0, 0, 0], 0], [new SphereGeometry(0.8, 20, 14).toNonIndexed(), [1.1, 0.1, 1], 1]]) { const mesh = new Mesh(shape, new MeshStandardMaterial()); mesh.userData.stands = () => new MeshStandardMaterial(); mesh.position.set(...at); mesh.rotation.set(turn, turn * 0.5, 0); mesh.scale.setScalar(1 + turn * 0.2); group.add(mesh); } return { group, long: 6, legs, set() {}, dispose() {} }; };
  const standing = createStanding(made), ray = new Raycaster(), { feet, hull } = standing;
  feet.forEach(([x, z], n) => { ray.set(new Vector3(x, -9, z), new Vector3(0, 1, 0)); const [met] = ray.intersectObjects(hull, false), leg = standing.group.children.filter((one) => one.isGroup && one !== hull[0].parent)[n]; assert.ok(met); assert.ok(Math.abs(leg.position.y - (met.point.y + 0.05)) < 1e-9); });
});

test("a grown shape and the skin of a world are the same made at once or in steps", () => {
  const its = [limb([0, 0, 0], [6, 3, 1], 3, 2), [-5, -5, -5], [10, 8, 6], 0.7, () => ({ tint: [1, 1, 1], stuff: [0, 0, 0, 0] })], all = (work) => { let steps = 0; for (;;) { const now = work.next(); if (now.done) return [now.value, steps]; steps += 1; } }, [shape, many] = all(growing(...its)); assert.ok(many > 20); assert.deepEqual(shape.attributes.position.array, grow(...its).attributes.position.array);
  const map = (n) => ({ w: 32, h: 16, data: Uint8ClampedArray.from({ length: 32 * 16 * 4 }, (_, k) => (k * n) % 251) }), maps = { heights: map(7), rivers: map(11), clouds: map(13), base: map(17) }, how = [maps, "mars", barsNow([40, 50, 60, 70]), 64, 32], [skin, rows] = all(skinning(...how)); assert.ok(rows > 2); assert.deepEqual(skin.data, worldSkin(...how).data);
});

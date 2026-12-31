/*! Open Historia — tests for the shapes of things © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/things/things.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { thingBy } from "../../../runtime/space/age/things.js";
import { BufferAttribute, BufferGeometry, Matrix4 } from "three";
import { joined } from "./shelf.js";
import { SHAPED } from "./things.js";

const partsOf = (id) => { const file = fs.readFileSync(new URL(`../../../../public/space-age/things/${id}.glb`, import.meta.url)); return { size: file.length, json: JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12))) }; };
test("every shape belongs to a thing on the list, has its file, a lighter one for further off, and says how it is held", () => {
  for (const [id, { glow, held }] of Object.entries(SHAPED)) {
    assert.ok(thingBy(id), id); const { size, json } = partsOf(id), names = json.nodes.map(({ name }) => name).filter(Boolean), skins = json.materials.map(({ name }) => name);
    assert.ok(size < 1.4e6, `${id}: ${size}`); for (const skin of skins) assert.ok(["solid", "pearl", "glass", "glow"].includes(skin) && names.includes(skin) && names.includes(`${skin}-far`), `${id}: ${skin}`); assert.equal(skins.includes("glow"), Boolean(glow), id);
    const many = (far) => json.nodes.filter(({ name }) => name && name.endsWith("-far") === far).flatMap((node) => node.children.map((n) => json.nodes[n].mesh)).flatMap((n) => json.meshes[n].primitives).reduce((sum, { indices }) => sum + json.accessors[indices].count / 3, 0);
    assert.ok(many(false) <= 33000, `${id}: ${many(false)}`); assert.ok(many(true) < 6500, `${id}: ${many(true)}`); if (held) assert.ok([held.grip, held.fist, held.lies].every((one) => one.length === 3 && one.every(Number.isFinite)), id);
  }
});

test("every shape has a light version for shelves, with the same skins, and not much of it", () => {
  for (const id of Object.keys(SHAPED)) {
    const { size, json } = partsOf(`small/${id}`), skinsOf = (all) => [...new Set(all.materials.map(({ name }) => name))].sort(), many = json.meshes.flatMap(({ primitives }) => primitives).reduce((sum, { indices }) => sum + json.accessors[indices].count / 3, 0);
    assert.deepEqual(skinsOf(json), skinsOf(partsOf(id).json), id); assert.ok(size < 8e4, `${id}: ${size}`); assert.ok(many <= 4500, `${id}: ${many}`);
  }
});

test("on a shelf all lie in one shape: each where it belongs, with its own picture, and one of them can be left out and put back", () => {
  const flat = (skin) => { const geometry = new BufferGeometry(); geometry.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3)); geometry.setAttribute("normal", new BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3)); geometry.setAttribute("uv", new BufferAttribute(new Float32Array(6), 2)); geometry.setIndex([0, 1, 2]); return { skin, geometry }; };
  const glow = { color: "#ffffff", edge: "#ff0000", bright: 2 }, row = (kind, x, ...skins) => ({ kind, glow, glass: "#00ff00", matrix: new Matrix4().makeTranslation(x, 0, 0), parts: skins.map(flat) }), all = joined([row(0, 0, "solid"), row(3, 5, "pearl", "glow")]), { solid } = all;
  assert.equal(all.glass, null); assert.equal(solid.attributes.position.getX(3), 5); assert.deepEqual([solid.attributes.skin_.getZ(0), solid.attributes.skin_.getW(0), solid.attributes.skin_.getZ(3), solid.attributes.skin_.getW(3)], [0, 0, 3, 1]); assert.equal(all.glow.attributes.color.getX(0), 2);
  all.shows(1, false); assert.deepEqual([...solid.index.array], [0, 1, 2, 0, 0, 0]); assert.deepEqual([...all.glow.index.array], [0, 0, 0]); all.shows(1, true); assert.deepEqual([...solid.index.array], [0, 1, 2, 3, 4, 5]); assert.deepEqual([...all.glow.index.array], [0, 1, 2]);
});

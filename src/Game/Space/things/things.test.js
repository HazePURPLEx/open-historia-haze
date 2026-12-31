/*! Open Historia — tests for the shapes of things © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/things/things.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { thingBy } from "../../../runtime/space/age/things.js";
import { SHAPED } from "./things.js";

const partsOf = (id) => { const file = fs.readFileSync(new URL(`../../../../public/space-age/things/${id}.glb`, import.meta.url)); return { size: file.length, json: JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12))) }; };
test("every shape belongs to a thing on the list, has its file, a lighter one for further off, and says how it is held", () => {
  for (const [id, { glow, held }] of Object.entries(SHAPED)) {
    assert.ok(thingBy(id), id); const { size, json } = partsOf(id), names = json.nodes.map(({ name }) => name).filter(Boolean), skins = json.materials.map(({ name }) => name);
    assert.ok(size < 1.4e6, `${id}: ${size}`); for (const skin of skins) assert.ok(["solid", "pearl", "glass", "glow"].includes(skin) && names.includes(skin) && names.includes(`${skin}-far`), `${id}: ${skin}`); assert.equal(skins.includes("glow"), Boolean(glow), id);
    const many = (far) => json.nodes.filter(({ name }) => name && name.endsWith("-far") === far).flatMap((node) => node.children.map((n) => json.nodes[n].mesh)).flatMap((n) => json.meshes[n].primitives).reduce((sum, { indices }) => sum + json.accessors[indices].count / 3, 0);
    assert.ok(many(false) <= 33000, `${id}: ${many(false)}`); assert.ok(many(true) < 5000, `${id}: ${many(true)}`); if (held) assert.ok([held.grip, held.fist, held.lies].every((one) => one.length === 3 && one.every(Number.isFinite)), id);
  }
});

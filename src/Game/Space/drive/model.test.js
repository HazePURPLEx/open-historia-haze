/*! Open Historia — tests of the vehicle one drives, out of its own files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { Texture, TextureLoader } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import runabout from "./kinds/runabout.js";
import { createModel } from "./model.js";

const PUBLIC = new URL("../../../../public/", import.meta.url).pathname;

test("the rover and whoever drives it have their pictures, or their shaders don't compile and nobody sees them", async (t) => {
  t.mock.method(TextureLoader.prototype, "loadAsync", async (from) => { assert.ok(fs.existsSync(from), from); return Object.assign(new Texture(), { name: from }); });
  t.mock.method(GLTFLoader.prototype, "loadAsync", function load(from) { const { buffer, byteOffset, byteLength } = fs.readFileSync(from); return this.parseAsync(buffer.slice(byteOffset, byteOffset + byteLength), ""); });
  const { group } = await createModel(runabout, PUBLIC), painted = group.children.map(({ material }) => material).filter((m) => "map" in m && /^shaped/.test(m.customProgramCacheKey()));
  assert.equal(painted.length, 2);
  for (const m of painted) for (const key of ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap"]) assert.match(m[key]?.name || "", /(runabout|suit)-(skin|bumps|rough)\.webp$/, key);
});

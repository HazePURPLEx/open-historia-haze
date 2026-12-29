/*! Open Historia — test that open ground can be drawn after a change of the ground's look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { ShaderLib } from "three";
import { openStuff } from "./scene.js";

// Open ground is walk/groundLook.js with some of its lines changed. A line that is no longer there throws when a ship lands, on every world.
test("every line of the ground's look that open ground changes is there", () => {
  const { vertexShader, fragmentShader } = ShaderLib.standard, made = { uniforms: {}, vertexShader, fragmentShader };
  openStuff({}, {}, { value: 6371000 }).onBeforeCompile(made, null);
  assert.ok(made.vertexShader.includes("vSpot=spot;"));
});
test("a drowned land is drawn from the same ground, wet along its pools", () => {
  const { vertexShader, fragmentShader } = ShaderLib.standard, made = { uniforms: {}, vertexShader, fragmentShader };
  openStuff({}, {}, { value: 6371000 }, "#5ff2e0").onBeforeCompile(made, null);
  assert.ok(made.fragmentShader.includes("wet_") && made.uniforms.shine);
});

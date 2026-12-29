/*! Open Historia — tests that the open ground still finds what it changes in the look of the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { ShaderLib } from "three";
import { soilOf } from "../ground/soils.js";
import { lookOf } from "../walk/groundLook.js";
import { openStuff } from "./scene.js";

test("the ground one lands on is made from the ground round a city, on ordinary worlds and in a drowned land", () => {
  const look = lookOf(soilOf("mars"), { air: 0.5, warmth: 0.5, water: 0.5, life: 0.5 }, 0, () => 9999);
  for (const bog of [false, "#5ff2e0"]) { const s = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader }; openStuff({}, look, { value: 1 }, bog).onBeforeCompile(s); assert.match(s.fragmentShader, /vec2 g=vSpot/); assert.equal(/wet_/.test(s.fragmentShader), Boolean(bog)); }
});

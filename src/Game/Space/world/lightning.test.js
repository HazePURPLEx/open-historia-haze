/*! Open Historia — tests: no planet waits for the lightning of another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/world/lightning.test.js
// Windows takes some thirty seconds to make the lightning ready, and the game stood still for it each time space was opened first (2026-12-29).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { withLightning } from "./lightning.js";
import { WINDS } from "./windsGl.js";

const without = (text) => text.replace(/#ifdef LIGHTNING[\s\S]*?#endif/g, "");
const settle = () => new Promise((done) => { setTimeout(done, 5); });

test("the lightning is no part of what every planet is drawn with", () => {
  assert.match(WINDS, /vec3 sparks\(/); assert.doesNotMatch(without(WINDS), /sparks\(|bolts\(/);
  for (const file of ["../zoom/sky.js", "../fly/planet.js"]) { const text = fs.readFileSync(new URL(file, import.meta.url), "utf8"); assert.match(text, /sparks\(/); assert.doesNotMatch(without(text), /sparks\(/, file); }
});

const stage = (z) => {
  const uniforms = { bolt: { value: { z } } }, plain = { uniforms }, mesh = { material: plain, geometry: {} }, asked = []; let finish = null, let_go = 0, to = "the screen";
  const renderer = { getRenderTarget: () => to, setRenderTarget: (next) => { to = next; }, compileAsync: (all) => { all.traverse((one) => asked.push([one.material, to])); return new Promise((done) => { finish = done; }); } };
  const it = withLightning(mesh, (more) => ({ uniforms, ...more, dispose: () => { let_go += 1; } }));
  return { mesh, plain, asked, it, uniforms, draw: () => mesh.onBeforeRender(renderer, {}, {}), finish: () => finish(), aim: (next) => { to = next; }, get to() { return to; }, get letGo() { return let_go; } };
};

test("a giant without lightning never asks for it", async () => {
  const one = stage(0); one.draw(); await settle(); assert.equal(one.asked.length, 0); assert.equal(one.mesh.material, one.plain);
});

test("one that has it is drawn without till it is ready, and asks once", async () => {
  const one = stage(1); one.aim("a picture"); one.draw(); one.draw(); one.aim("the screen"); await settle();
  assert.equal(one.asked.length, 1); assert.equal(one.asked[0][1], "a picture"); assert.equal(one.to, "the screen"); assert.equal(one.mesh.material, one.plain);
  one.finish(); await settle(); assert.equal(one.mesh.material.defines.LIGHTNING, 1); assert.equal(one.mesh.material.uniforms, one.uniforms);
  one.it.gone(); assert.equal(one.letGo, 1);
});

test("left before it was ready, it is let go of", async () => {
  const one = stage(1); one.draw(); await settle(); one.it.gone(); one.finish(); await settle(); assert.equal(one.mesh.material, one.plain); assert.equal(one.letGo, 1);
});

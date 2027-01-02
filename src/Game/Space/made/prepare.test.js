/*! Open Historia — tests of making the shapes of a made world ready © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { BoxGeometry, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Vector4 } from "three";
import { prepared } from "./prepare.js";

test("a window that gets another size while a place is made ready keeps that size", async () => {
  const scene = new Scene(), shape = new BoxGeometry(), look = new MeshBasicMaterial(); for (let n = 0; n < 60; n += 1) scene.add(new Mesh(shape, look));
  const port = new Vector4(0, 0, 256, 144), drawn = []; let told = 0;
  const renderer = { autoClear: true, shadowMap: { autoUpdate: true, needsUpdate: true }, capabilities: {}, properties: { get: () => ({}) }, info: { programs: [] }, getContext: () => ({ getExtension: () => null }), compile: () => new Set(), compileAsync: async () => {}, initTexture() {}, getRenderTarget: () => null, setRenderTarget() {}, getViewport: (to) => to.copy(port), setViewport(...to) { if (to[0].isVector4) port.copy(to[0]); else port.set(...to); }, render() { drawn.push(port.z); } };
  await prepared({ renderer, scene, camera: new PerspectiveCamera(), screen: true, tell: (part) => { told += 1; if (told === 3) port.set(0, 0, 960, 540); return part; } });
  assert.ok(drawn.filter((wide) => wide === 8).length >= 4); assert.deepEqual(port.toArray(), [0, 0, 960, 540]); assert.deepEqual(renderer.shadowMap, { autoUpdate: true, needsUpdate: true });
});

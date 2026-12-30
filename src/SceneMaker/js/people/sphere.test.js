// Run: node --test src/SceneMaker/js/people/sphere.test.js   (The ball round somebody's mesh is the one Three itself works out.)
import test from "node:test"; import assert from "node:assert/strict"; import { Bone, BufferAttribute, BufferGeometry, Matrix4, MeshBasicMaterial, Skeleton, SkinnedMesh } from "three"; import { ballRound } from "./sphere.js";
test("the ball round a bent arm is Three's own", () => {
  const n = 400, g = new BufferGeometry(), pos = new Float32Array(n * 3), I = new Uint8Array(n * 4), W = new Uint8Array(n * 4), bones = [new Bone(), new Bone(), new Bone()]; bones[0].add(bones[1]); bones[1].add(bones[2]); bones[1].position.y = .5; bones[2].position.y = .5; bones[0].updateMatrixWorld(true); const skeleton = new Skeleton(bones);
  for (let i = 0; i < n; i++) { pos.set([Math.sin(i * 7) * .1, i / n * 1.4, Math.cos(i * 3) * .1], i * 3); const b = Math.min(2, i / n * 3 | 0), w = i * 37 % 256; I.set([b, (b + 1) % 3, 0, 0], i * 4); W.set([w, 255 - w, 0, 0], i * 4); }
  g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("skinIndex", new BufferAttribute(I, 4)); g.setAttribute("skinWeight", new BufferAttribute(W, 4, true)); bones[1].rotation.set(.4, .2, 1.1); bones[2].rotation.x = -.9; bones[0].position.set(2, .1, -3); bones[0].updateMatrixWorld(true);
  const m = new SkinnedMesh(g, new MeshBasicMaterial()); m.bind(skeleton, new Matrix4()); m.computeBoundingSphere(); const { center: a, radius: ra } = m.boundingSphere.clone(); m.boundingSphere = null; m.computeBoundingSphere = ballRound; m.computeBoundingSphere(); const { center: b, radius: rb } = m.boundingSphere;
  assert.ok(a.distanceTo(b) < 1e-6 && Math.abs(ra - rb) < 1e-6, `${a.distanceTo(b)} ${ra} ${rb}`); assert.ok(ra > .4);
});

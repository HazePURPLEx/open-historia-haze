import test from "node:test";
import assert from "node:assert/strict";
import { Matrix4, PerspectiveCamera, PlaneGeometry, Scene, Texture } from "three";
import { createFigures } from "./figures.js";

test("batching preserves the instanced population, pose rows and triangle count through fades and empty frames", t => {
  const moves = { name: "shared", wide: 1, many: 1 };
  const looks = [0, 1, 2].map(i => ({
    moves: i === 2 ? { ...moves, name: "single" } : moves,
    sheet: new Texture({ width: 1, height: 1 }),
    levels: [4, 3, 2, 1].map(n => new PlaneGeometry(1, 1, n, n)),
  }));
  const ctx = { clearRect() {}, drawImage() {}, getImageData: () => ({ data: new Uint8Array(4) }) };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  t.after(() => { delete globalThis.document; });
  function build(multi) {
    const made = { scene: new Scene(), camera: new PerspectiveCamera(), all: { film: { value: 1 } },
      renderer: { extensions: { has: key => multi && key === "WEBGL_multi_draw" } } };
    const figures = createFigures({ made, pack: { looks, moves: {} }, most: 5 });
    return { made, figures };
  }
  const fast = build(true), plain = build(false);
  const batches = fast.made.scene.children.filter(m => m.isBatchedMesh);
  assert.equal(batches.length, 3);
  const shadow = batches.find(m => m.material.isShadowMaterial);
  assert.equal(shadow.userData.dry, true);
  assert.equal(shadow.material.forceSinglePass, true);
  assert.equal(shadow.renderOrder, 2);
  assert.ok(!plain.made.scene.children.some(m => m.isBatchedMesh));
  const person = (which, z) => ({ which, x: 0, y: 0, z, tall: 1, turn: 0.5, look: 0.25, rowA: 3, rowB: 4, mix: 0.75 });
  const people = [person(1, -9), person(0, -15), person(0, -40), person(1, -140), person(2, -21)];
  const compare = list => {
    for (const { figures } of [fast, plain]) figures.show(structuredClone(list), 0);
    assert.deepEqual(fast.figures.drawn, plain.figures.drawn);
    assert.equal(fast.figures.triangles, plain.figures.triangles);
    let triangles = 0;
    for (const mesh of fast.made.scene.children) if (mesh.visible) {
      if (!mesh.isBatchedMesh) triangles += mesh.geometry.instanceCount * mesh.geometry.index.count / 3;
      else for (let i = 0; i < mesh.instanceCount; i++) if (mesh.getVisibleAt(i)) {
        triangles += mesh.getGeometryRangeAt(mesh.getGeometryIdAt(i), {}).indexCount / 3;
      }
    }
    assert.equal(triangles, plain.figures.triangles);
  };
  compare(people);
  const near = batches.find(m => m.material.defines.BONES === 4);
  const pose = new Matrix4();
  near.getMatrixAt(0, pose);
  assert.deepEqual(pose.elements.slice(0, 12), [0, 0, -9, 1, 0.5, -0.25, 1, 1, 3, 4, 0.75, 0]);
  compare([]);
  assert.ok(batches.every(m => !m.visible));
  const fading = Array.from({ length: 5 }, () => ({ ...person(0, -15), net: 1, was: 0, part: 0.5 }));
  compare(fading);
  assert.equal(near.instanceCount, 10);
  compare([people[2]]);
  compare(people.toReversed());
  for (const { made, figures } of [fast, plain]) {
    figures.dispose();
    assert.equal(made.scene.children.length, 0);
  }
});

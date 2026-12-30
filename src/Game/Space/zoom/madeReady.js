/*! Open Historia — having the graphics card make things ready beside the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first time something is drawn, the graphics card has to make ready what it is drawn with. On Windows that can take many seconds, and whoever draws with it before it is done makes the whole game stand still.
/** Settles once `list` (meshes) can be drawn with at once, in `scene`; the game goes on meanwhile. Where it can't be made ready beforehand it is as it was: made as it is drawn. */
export const madeReady = (renderer, list, scene, camera) => {
  // (three.js asks for one thing to go through: this goes through the list, without taking any of it out of where it is.)
  const all = { traverse: (take) => list.forEach(take), traverseVisible: () => {} };
  try { return renderer.compileAsync(all, camera, scene).then(() => {}, () => {}); } catch (error) { console.warn("made ready", error); return Promise.resolve(); }
};
/** Settles once the pictures `list` is drawn with are in the graphics card: they go there one at a time, with a breath between, and not all of them the first time it is drawn. Asked once `madeReady` has settled, as only then is it known which are wanted. */
export const picturesReady = async (renderer, list, gone = () => false) => {
  const all = new Set(), take = (value) => { if (value?.isTexture && !value.isRenderTargetTexture && value.image) all.add(value); else if (Array.isArray(value)) value.forEach(take); };
  for (const mesh of list) for (const material of [mesh.material].flat()) { const { uniforms = {}, currentProgram: made } = renderer.properties.get(material); if (made?.isReady()) for (const { id } of made.getUniforms().seq) take(uniforms[id]?.value); }
  for (const picture of all) { if (gone()) return; renderer.initTexture(picture); await new Promise((done) => { setTimeout(done, 0); }); }
};

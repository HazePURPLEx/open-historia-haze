/*! Open Historia — having the graphics card make things ready beside the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first time something is drawn, the graphics card has to make ready what it is drawn with. On Windows that can take many seconds, and whoever draws with it before it is done makes the whole game stand still.
/** Settles once `list` (meshes) can be drawn with at once, in `scene`; the game goes on meanwhile. Where it can't be made ready beforehand it is as it was: made as it is drawn. */
export const madeReady = (renderer, list, scene, camera) => {
  // (three.js asks for one thing to go through: this goes through the list, without taking any of it out of where it is.)
  const all = { traverse: (take) => list.forEach(take), traverseVisible: () => {} };
  try { return renderer.compileAsync(all, camera, scene).then(() => {}, () => {}); } catch (error) { console.warn("made ready", error); return Promise.resolve(); }
};

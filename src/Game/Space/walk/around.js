/*! Open Historia — what a sky sheds on everything under it, from all sides © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On foot an hour of the day takes a minute, so the light is worked out anew every second. What three.js works it out with is therefore kept: made anew each time, Windows had to make its shaders ready every second too, and the picture stood still for a third of one.
import { PMREMGenerator, Scene } from "three";

/** `of(renderer, mesh, blur, near, far)`: the light of a sky, itself for the caller to dispose of; `mesh` goes back to where it was. */
export const createAround = () => {
  const only = new Scene(); let pm = null, by = null; const drop = () => { pm?.dispose(); pm = by = null; };
  return { of(renderer, mesh, blur = 0.01, near = 0.1, far = 10) { if (by !== renderer) { drop(); pm = new PMREMGenerator(renderer); by = renderer; } const was = mesh.parent; only.add(mesh); const made = pm.fromScene(only, blur, near, far); only.remove(mesh); was?.add(mesh); return made; }, dispose: drop };
};

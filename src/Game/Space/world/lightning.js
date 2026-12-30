/*! Open Historia — the lightning of a giant, made ready beside the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Windows takes some thirty seconds to make the lightning of windsGl.js ready for the graphics card. It was part of what every planet is drawn with, so the whole game stood still for that long the first time
// space was opened (HazePURPLEx, 2026-12-29). So now only a giant that has lightning asks for it, once it is in the picture, and it is drawn without till the lightning is there.
import { madeReady } from "../zoom/madeReady.js";

/** `mesh`: the ball, drawn without lightning. `look(more)`: what it is drawn with, made anew with `more`, and the same uniforms. Gives { gone }, for when the ball is let go. */
export const withLightning = (mesh, look) => {
  const plain = mesh.material; let begun = false, gone = false, bright = null;
  mesh.onBeforeRender = (renderer, scene, camera) => {
    if (begun || !(plain.uniforms.bolt.value?.z > 0)) return; begun = true; const to = renderer.getRenderTarget();
    // (Not in the middle of a picture. What it is made for is where the ball is drawn to.)
    queueMicrotask(() => {
      if (gone) return; const own = look({ defines: { LIGHTNING: 1 } }), was = renderer.getRenderTarget(); renderer.setRenderTarget(to);
      const done = madeReady(renderer, [{ material: own, isMesh: true, geometry: mesh.geometry }], scene, camera); renderer.setRenderTarget(was);
      void done.then(() => { if (gone) { own.dispose(); return; } bright = own; mesh.material = own; });
    });
  };
  return { gone: () => { gone = true; bright?.dispose(); } };
};

/*! Open Historia — made worlds: everything in the graphics card before he takes the first step © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is first drawn while somebody walks stops the page: its program is compiled (seconds, on Windows), its pictures and its shape are sent over. So all of it is done behind the picture one waits at:
// programs and pictures by zoom/madeReady.js, and then each thing is really drawn once, a few at a time, into a picture of a few dots, which takes its shape along and whatever else a driver puts off until then.
import { HalfFloatType, Vector4, WebGLRenderTarget } from "three";
import { nextTask } from "../../../runtime/nextTask.js";
import { sceneReady, screenReady } from "../zoom/madeReady.js";

const SOME = 14, OWN = 31;   // (so many things at a time, on a layer nothing else uses)
/** `screen`: the scene is drawn straight on to the screen, and not into a picture of its own (film.js); `first()`: draws the whole picture once. */
export const prepared = async ({ renderer, scene, camera, screen = false, first = () => {}, gone = () => false, tell = () => {} }) => {
  if (screen) await screenReady(renderer, scene, camera, { pictures: true, gone }); else await sceneReady(renderer, scene, camera, { gone }); if (gone()) return; tell(0.6);
  first(); await nextTask(); // (A whole picture: the shadows are there from then on, and everything else asks for them.)
  const list = [], lamps = [], view = new Vector4(); scene.traverse((one) => { if (one.isMesh || one.isPoints || one.isLine) list.push(one); if (one.isLight) lamps.push(one); }); const small = screen ? null : new WebGLRenderTarget(8, 8, { type: HalfFloatType, stencilBuffer: true });
  for (let at = 0; at < list.length && !gone(); at += SOME) {
    const some = list.slice(at, at + SOME), hidden = [], culled = some.filter((one) => one.frustumCulled), was = renderer.getRenderTarget(), { mask } = camera.layers, clears = renderer.autoClear;
    for (const one of some) { one.layers.enable(OWN); one.frustumCulled = false; for (let up = one; up; up = up.parent) if (!up.visible) { up.visible = true; hidden.push(up); } } for (const one of lamps) one.layers.enable(OWN);
    camera.layers.set(OWN); renderer.setRenderTarget(small); if (screen) { /* (Asked for each time: his window may have another size by now.) */ renderer.getViewport(view); renderer.setViewport(0, 0, 8, 8); } renderer.autoClear = true;
    try { renderer.render(scene, camera); } catch (error) { console.warn("[made] prepare", error); } finally { renderer.autoClear = clears; if (screen) renderer.setViewport(view); renderer.setRenderTarget(was); camera.layers.mask = mask; for (const one of hidden) one.visible = false; for (const one of culled) one.frustumCulled = true; for (const one of [...some, ...lamps]) one.layers.disable(OWN); }
    tell(0.6 + (0.4 * Math.min(list.length, at + SOME)) / list.length); await nextTask();
  }
  small?.dispose();
};

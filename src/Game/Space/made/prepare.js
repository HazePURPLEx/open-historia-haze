/*! Open Historia — made worlds: everything in the graphics card before he takes the first step © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is first drawn while somebody walks stops the page: its program is compiled (seconds, on Windows), its pictures and its shape are sent over. So all of it is done behind the picture one waits at:
// programs and pictures by zoom/madeReady.js, and then each thing is really drawn once, a few at a time, into a picture of a few dots, which takes its shape along and whatever else a driver puts off until then. Only then comes the first whole picture: by that time there is nothing left to send.
import { HalfFloatType, Vector4, WebGLRenderTarget } from "three";
import { breathe, isQuiet } from "../../../runtime/quiet.js";
import { cardDone, sceneReady, screenReady } from "../zoom/madeReady.js";

const SOME = 14, HEAVY = 8 << 20, QUIET = [2, 2 << 20] /* (and so many while he still plays) */, OWN = 31;   // (so many things at a time, or as many as have so many bytes together; on a layer nothing else uses)
// (How much a shape sends over the first time it is drawn.)
const weighs = ({ geometry: g }, sent) => { let sum = 0; for (const one of [g?.index, ...Object.values(g?.attributes || {})]) { const own = one?.data || one; if (own?.array && !sent.has(own)) { sent.add(own); sum += own.array.byteLength; } } return sum; };
/** `screen`: the scene is drawn straight on to the screen, and not into a picture of its own (film.js); `first()`: draws the whole picture once. `early`: things are still coming into the scene. What of them came too late to be asked for is left out, and so is the whole picture: drawn before it is ready it would stop the page. */
export const prepared = async ({ renderer, scene, camera, screen = false, first = () => {}, gone = () => false, tell = () => {}, early = false }) => {
  if (screen) await screenReady(renderer, scene, camera, { pictures: true, gone }); else await sceneReady(renderer, scene, camera, { gone }); if (gone()) return; tell(0.6);
  const list = [], lamps = [], view = new Vector4(); const there = (one) => !early || [one.material].flat().every((material) => renderer.properties.get(material).currentProgram?.isReady()); scene.traverse((one) => { if ((one.isMesh || one.isPoints || one.isLine) && there(one)) list.push(one); if (one.isLight) lamps.push(one); }); const small = screen ? null : new WebGLRenderTarget(8, 8, { type: HalfFloatType, stencilBuffer: true });
  // (Without shadows: they would take along all that throws one at once. But the map of them is there from the first turn on, with nothing in it: a driver refuses whatever asks for one that isn't.)
  const sent = new Set(), { shadowMap } = renderer;
  let owed = 0; for (let at = 0, many = 0, bare = true; (bare || at < list.length) && !gone(); at += many) {
    many = 0; let bytes = 0; for (; !bare && many < (isQuiet() ? QUIET[0] : SOME) && at + many < list.length && (!many || bytes < (isQuiet() ? QUIET[1] : HEAVY)); many += 1) bytes += weighs(list[at + many], sent);
    const some = list.slice(at, at + many), hidden = [], culled = some.filter((one) => one.frustumCulled), was = renderer.getRenderTarget(), { mask } = camera.layers, clears = renderer.autoClear, throws = [shadowMap.autoUpdate, shadowMap.needsUpdate]; shadowMap.autoUpdate = false; shadowMap.needsUpdate = bare; bare = false;
    for (const one of some) { one.layers.enable(OWN); one.frustumCulled = false; for (let up = one; up; up = up.parent) if (!up.visible) { up.visible = true; hidden.push(up); } } for (const one of lamps) one.layers.enable(OWN);
    camera.layers.set(OWN); renderer.setRenderTarget(small); if (screen) { /* (Asked for each time: his window may have another size by now.) */ renderer.getViewport(view); renderer.setViewport(0, 0, 8, 8); } renderer.autoClear = true;
    try { renderer.render(scene, camera); } catch (error) { console.warn("[made] prepare", error); } finally { [shadowMap.autoUpdate, shadowMap.needsUpdate] = throws; renderer.autoClear = clears; if (screen) renderer.setViewport(view); renderer.setRenderTarget(was); camera.layers.mask = mask; for (const one of hidden) one.visible = false; for (const one of culled) one.frustumCulled = true; for (const one of [...some, ...lamps]) one.layers.disable(OWN); }
    tell(0.6 + (0.4 * (at + many)) / (list.length || 1)); owed += bytes; if (owed >= HEAVY) { owed = 0; await cardDone(renderer); if (isQuiet()) await breathe(); } else await breathe();
  }
  small?.dispose(); if (gone() || early) return;
  await first(); await breathe(); // (And once the whole picture, with its shadows.)
};

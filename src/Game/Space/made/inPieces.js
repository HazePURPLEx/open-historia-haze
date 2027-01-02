/*! Open Historia — made worlds: a light's shadows thrown anew in pieces, over several pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// With the clock the sun goes on all the time, and with every few steps he takes the shadows go with him. Thrown in one go, all that stands there is drawn once more in a single picture: one heavy picture four times a second. Here a second map lies
// behind the one that is seen. Each picture throws a part of what stands there into it, and with the last part the two change places. So no picture has much to do, and no half a shadow is ever seen. A second map costs memory, not time.
import { Matrix4, Vector3 } from "three";

export const PARTS = 5;
/** `light`: the light; `share(n, of)`: from now on only the n-th part of what stands there throws a shadow, `share(-1)`: all of it (heap.js); `others(scene)`: all else that is in it, which throws its own with the first part. */
export const createInPieces = ({ renderer, light, share, others = () => [], parts = PARTS }) => {
  const { shadowMap } = renderer, { shadow } = light, own = shadowMap.render, clear = renderer.clear, nothing = () => {}, seenFrom = new Matrix4(), from = new Vector3(), to = new Vector3(), was = new Vector3(), wasTo = new Vector3(); let back = null, at = -1;
  const place = (a, b) => { light.position.copy(a); light.target.position.copy(b); light.updateMatrixWorld(); light.target.updateMatrixWorld(); };
  const throws = (scene, camera) => {
    const front = shadow.map, out = at ? others(scene).filter((one) => one.visible) : []; seenFrom.copy(shadow.matrix); was.copy(light.position); wasTo.copy(light.target.position); place(from, to); for (const one of out) one.visible = false;
    shadow.map = back; shadow.needsUpdate = true; if (at) renderer.clear = nothing; share(at, parts); try { own.call(shadowMap, [light], scene, camera); } finally { share(-1); renderer.clear = clear; for (const one of out) one.visible = true; } back = shadow.map; at += 1;
    if (at < parts) { shadow.map = front; shadow.matrix.copy(seenFrom); } else { back = front; at = -1; } place(was, wasTo);
  };
  shadowMap.render = (lights, scene, camera) => { own.call(shadowMap, lights, scene, camera); if (at >= 0 && shadow.map && (shadowMap.autoUpdate || shadowMap.needsUpdate)) throws(scene, camera); };
  const drop = () => { if (back) { back.depthTexture?.dispose(); back.dispose(); back = null; } at = -1; };
  return {
    /** The map behind is there before it is wanted. */ ready() { if (shadow.map && !back) { back = shadow.map.clone(); renderer.initRenderTarget(back); } },
    /** Whether it is still at it: until then the light had better not go on. */ get busy() { return at >= 0; },
    /** From where the light stands now, beginning with the next picture. */ begins() { from.copy(light.position); to.copy(light.target.position); at = 0; },
    /** It is thrown whole after all. */ stops() { at = -1; }, /** The map behind goes (another size is wanted). */ drop,
    dispose() { drop(); shadowMap.render = own; },
  };
};

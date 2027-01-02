/*! Open Historia — flying one's own ship through a great portal, and out of another one at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums for scene.js, and the picture one sees through the door. The other world is made ready while he is still on his way to the portal (`prepare` there), and its door only opens for him once that is done: so there is nothing to
// wait for. First his ship goes through the plane of the door, which hides it, then his eyes do, and in that moment the one world takes the place of the other: he, his way and where he looks come out of the other portal just as they
// went into this one. Whichever side he goes in by, he comes out on the side ships leave by. Which worlds, whether it opens for him and what it costs is runtime/space/age/warpPortals.js's.
// The portal's own frame (made/system/inPlace.js `gate`): the door in its x and y, ships leave along -z.
import { CubeCamera, LinearFilter, Matrix4, Quaternion, Scene, Vector3, WebGLCubeRenderTarget } from "three";

/** In the flight's lengths: from how near he is asked where to, the other world is made ready, and the door opens for him. */
export const NEAR = 1900, READY = 3200, OPENS = 1700;
/** How far open it has to be to go through, how long it takes to open for him and to shut again, in seconds, and how far off he is by then. */
export const PASSES = 0.9, TAKES = 5, SHUTS = 7, LEAVES = 520;
const V = () => new Vector3(), ROUND = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI), part = V(), whole = new Matrix4();

/** Where a portal stands now: { at, turn, size }: from its own frame to the flight's. */
export const frameOf = ({ group, base }) => { group.updateWorldMatrix(true, false); const at = V(), turn = new Quaternion(); whole.multiplyMatrices(group.matrixWorld, base).decompose(at, turn, part); return { at, turn, size: part.x }; };
const inside = ({ at, turn, size }, p) => p.clone().sub(at).applyQuaternion(turn.clone().invert()).divideScalar(size);
/** Where a line from `was` to `is` (both in the portal's frame) goes through the door, 1 or -1 by the side it came from; 0 where it doesn't. `r`: how wide the door is. */
export const crosses = (was, is, r) => { if (!was || was.z === is.z || Math.sign(was.z || 1) === Math.sign(is.z || 1)) return 0; const k = was.z / (was.z - is.z); return Math.hypot(was.x + (is.x - was.x) * k, was.y + (is.y - was.y) * k) < r ? Math.sign(was.z || 1) : 0; };
/** From one portal to another: gives { place(p), way(v), turn(q) }, each as it is on the other side. `side`: which side he went in by. */
export const across = (from, to, side) => {
  const back = from.turn.clone().invert(), flip = side > 0 ? new Quaternion() : ROUND, all = to.turn.clone().multiply(flip).multiply(back);
  return { place: (p) => p.clone().sub(from.at).divideScalar(from.size).applyQuaternion(all).multiplyScalar(to.size).add(to.at), way: (v) => v.clone().applyQuaternion(all), turn: (q) => all.clone().multiply(q) };
};

/** One flight's: which portal he is by and what happens there. */
export const createGate = () => {
  let gate = null, his = 0, was = null, eyes = null, open = false, seen = null, passed = 0, over = false, hit = 0;
  const usual = () => { if (!gate) return; gate.uniforms.real.value = 0; if (gate.uniforms.usual) gate.uniforms.beyond.value = gate.uniforms.usual; };
  return {
    /** How far open it is for him (made/system/hung.js). */ his: () => his,
    /** Whether it lets him through, by its owners. */ get open() { return open; }, set open(on) { open = Boolean(on); },
    /** Another world is round him: `next` is its portal, or null; `out`: he comes out of it. */
    take(next, out = false) { gate = next; was = eyes = null; passed = 0; over = false; hit = 0; seen = null; his = out ? 1 : 0; },
    /** What one sees through it from now on: { texture, turn: the portal's frame on the other side }, or null. */
    set seen(next) { seen = next; if (!gate) return; if (!seen) { usual(); return; } gate.uniforms.real.value = 1; gate.uniforms.beyond.value = seen.texture; gate.uniforms.there.value.setFromMatrix4(whole.makeRotationFromQuaternion(seen.turn)); },
    get seen() { return seen; }, get passed() { return passed; },
    /** After he has moved: `state` as flight.js has it. Turns him back where it is shut for him. */
    moved(state, dt) {
      if (!gate) return; const frame = frameOf(gate), here = inside(frame, state.at), far = here.length() * frame.size, wants = open && seen && far < (his >= 1 ? LEAVES + OPENS : OPENS) && (far < LEAVES || state.way.dot(part.copy(frame.at).sub(state.at)) > 0 || his > 0.5);
      his = Math.max(0, Math.min(1, his + (wants || passed ? dt / TAKES : -dt / SHUTS))); if (hit > 0) hit -= dt; if (passed) return;
      const side = gate.open >= PASSES ? crosses(was, here, gate.r) : 0;
      if (side && open) passed = side;
      else if (side) { const out = V().set(0, 0, side).applyQuaternion(frame.turn), into = state.way.dot(out); state.at.copy(was).applyQuaternion(frame.turn).multiplyScalar(frame.size).add(frame.at); if (into < 0) state.way.addScaledVector(out, -1.6 * into); hit = 6; return; }
      was = here;
    },
    /** After his eyes have: they wait before the door until all is ready. Gives by how much he and they are held back, or null. */
    looks(eye) { if (!gate || !passed) return null; const frame = frameOf(gate), at = inside(frame, eye), least = 0.6 / frame.size, short = least - at.z * passed; if (short <= 0) return null; over = true; return V().set(0, 0, short * passed * frame.size).applyQuaternion(frame.turn); },
    /** For whoever shows it: how far off it is, whether it lies before him, and what goes on. */
    told(state, ahead) { if (!gate) return null; const { at } = frameOf(gate), to = at.clone().sub(state.at), far = to.length(), front = to.dot(ahead) / far; return { far, near: far < NEAR && (front > 0.45 || far < 200) && !(his > 0.5 && front < 0), soon: far < READY && front > 0.2, passed: passed !== 0, over, shut: hit > 0 }; },
    /** It didn't let him through after all: he comes out again where he went in. */
    back(state) { if (!gate || !passed) return; const frame = frameOf(gate), out = V().set(0, 0, passed).applyQuaternion(frame.turn), here = inside(frame, state.at); here.z = (passed * 60) / frame.size; state.at.copy(here.multiplyScalar(frame.size).applyQuaternion(frame.turn).add(frame.at)); state.turn.premultiply(new Quaternion().setFromAxisAngle(V().set(0, 1, 0).applyQuaternion(state.turn), Math.PI)); state.way.addScaledVector(out, -2 * state.way.dot(out)); passed = 0; over = false; was = null; hit = 6; },
  };
};

const SIDE = 1280;
/** The other world as it is seen from its portal, all round: `far`: a scene with it and its sky, `near`: one with what is built there, laid over that; `set(eye, tall, camera)`: has them know who looks. One side with each call of `next()`, which gives whether there are more. */
export const createView = (renderer, [far, near], eye, set) => {
  const target = new WebGLCubeRenderTarget(SIDE, { minFilter: LinearFilter, generateMipmaps: false }), camera = new CubeCamera(1, 24000, target), room = new Scene(); room.add(camera); camera.position.copy(eye); camera.coordinateSystem = renderer.coordinateSystem; camera.updateCoordinateSystem(); room.updateMatrixWorld(true); let n = 0;
  return { texture: target.texture, next() { if (n >= 6) return false; const had = renderer.getRenderTarget(), auto = renderer.autoClear; const looks = camera.children[n]; set(eye, SIDE, Object.create(looks, { fov: { value: 90 } })); renderer.setRenderTarget(target, n); renderer.autoClear = true; renderer.render(far, looks); renderer.autoClear = false; renderer.clearDepth(); renderer.render(near, looks); renderer.setRenderTarget(had); renderer.autoClear = auto; n += 1; return n < 6; }, dispose() { target.dispose(); } };
};

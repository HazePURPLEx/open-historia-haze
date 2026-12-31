/*! Open Historia — made worlds: rooms and houses, drawn only where one sees them and plainer the farther off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (The plainer orders are plainRoom.js's: how much of a part is left when all that is smaller than a small cube is gone. A cube is never larger than about a point of the screen where it is drawn.)
import { BufferAttribute, BufferGeometry, Frustum, Matrix4, Sphere, Vector3 } from "three";
import { plainerRoom } from "./plainRoom.js";

/** How large a cube may be, in points of the picture: for him, and in the water, which moves. */
export const TRUE = 1, WET = 2;
const both = new Matrix4(), sees = new Frustum(), eye = new Vector3(), ball = new Sphere(); let lens = null;
/** From where the next questions are asked: a camera whose place is known. */
export const looksWith = (camera) => { lens = camera; sees.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); eye.setFromMatrixPosition(camera.matrixWorld); };
/** How far off, in metres, what stands at x, z, turned by `turn` and reaches from `lo` to `hi`, begins for that camera, or -1 if it doesn't show it. `front`: one sees into it only from before its front, its lower z; `over`: it is drawn upside down, under the floor; `high`: how high its floor lies. */
export const howFar = (x, z, turn, { lo, hi, front = false, over = false }, high = 0) => {
  const c = Math.cos(turn), s = Math.sin(turn), mx = (lo[0] + hi[0]) / 2, mz = (lo[2] + hi[2]) / 2, up = over ? -1 : 1, dx = eye.x - x, dz = eye.z - z, px = c * dx + s * dz, pz = c * dz - s * dx;
  ball.center.set(x + c * mx - s * mz, up * ((lo[1] + hi[1]) / 2 + high), z + s * mx + c * mz); ball.radius = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 0.2; if (!sees.intersectsSphere(ball)) return -1;
  const ox = Math.max(lo[0] - px, 0, px - hi[0]), oz = Math.max(lo[2] - pz, 0, pz - hi[2]); if (front && pz > lo[2] + 2.5 && (ox > 1 || oz > 1)) return -1;
  return Math.hypot(ox, Math.max(0, up * eye.y - hi[1] - high, lo[1] + high - up * eye.y), oz);
};
/** Lets a part of a room (a mesh that stands as often as its `stood` says) draw only what `camera` sees of it, as plain as it may be. `how`: { lo, hi, front, over, steps, raised: whether the fourth of where it stands is how high }; `may`: how large a cube may be (TRUE, WET). */
export const drawsAs = (mesh, how, may) => {
  const { geometry: g } = mesh; mesh.onBeforeRender = (renderer, _, camera) => {
    if (camera !== lens || camera.matrixWorldInverse.elements.some((v, n) => v !== known[n])) { looksWith(camera); known = camera.matrixWorldInverse.elements.slice(); }
    const { array } = g.attributes.stood, many = g.userData.many || 0; let off = Infinity; for (let n = 0; n < many; n += 1) { const one = howFar(array[n * 4], array[n * 4 + 1], array[n * 4 + 2], how, how.raised ? array[n * 4 + 3] : 0); if (one >= 0 && one < off) off = one; }
    g.instanceCount = off === Infinity ? 0 : many; if (!g.instanceCount) return; const point = (2 * may()) / (camera.projectionMatrix.elements[5] * (renderer.getRenderTarget()?.height || renderer.domElement.height)); let one = how.steps[0]; for (const next of how.steps) if (next[2] <= off * point) one = next; g.setDrawRange(one[0], one[1]);
  };
}; let known = [];

const GRAIN = 4096, spot = new Vector3(), from_ = new Vector3(), thin = new WeakMap();
/** Which points of a shape without an order are the very same in everything: an order of the first of each. */
const orderOf = (g) => { const all = Object.values(g.attributes), many = g.attributes.position.count, known = new Map(), order = new Uint32Array(many); for (let n = 0; n < many; n += 1) { let key = ""; for (const { array, itemSize: k } of all) for (let i = n * k; i < n * k + k; i += 1) key += `${array[i]},`; const had = known.get(key); if (had === undefined) known.set(key, n); order[n] = had ?? n; } return order; };
const thinned = (from) => {
  const { position: at, normal } = from.attributes; if (!normal || from.groups.length > 1 || at.isInterleavedBufferAttribute) return null; const many = at.count, body = new ArrayBuffer(many * 32), to = new Int16Array(body), way = new Int8Array(body); for (let n = 0; n < many; n += 1) { to[n * 16] = at.getX(n) * GRAIN; to[n * 16 + 1] = at.getY(n) * GRAIN; to[n * 16 + 2] = at.getZ(n) * GRAIN; way[n * 32 + 8] = normal.getX(n) * 127; way[n * 32 + 9] = normal.getY(n) * 127; way[n * 32 + 10] = normal.getZ(n) * 127; }
  const { rows, steps } = plainerRoom(body, from.index ? new Uint32Array(from.index.array) : orderOf(from), GRAIN), g = new BufferGeometry(); for (const [name, one] of Object.entries(from.attributes)) g.setAttribute(name, one); g.setIndex(new BufferAttribute(rows.index, 1)); if (!from.boundingSphere) from.computeBoundingSphere(); g.boundingSphere = from.boundingSphere; return { g, steps };
};
/** Lets a thing that lies in a room (a mesh in metres, no more than 7 m long) be drawn plainer from further off, and not at all where a picture doesn't have it. Its shape stays as it is for whoever else has it. Gives the shape it is now drawn from. */
export const thingAs = (mesh) => {
  const from = mesh.geometry; if (!thin.has(from)) thin.set(from, thinned(from)); const it = thin.get(from); if (!it) return null; const { g, steps } = it; mesh.geometry = g; mesh.frustumCulled = true;
  mesh.onBeforeRender = (renderer, _, camera) => { const size = mesh.matrixWorld.getMaxScaleOnAxis(), off = Math.max(0.05, spot.setFromMatrixPosition(mesh.matrixWorld).distanceTo(from_.setFromMatrixPosition(camera.matrixWorld)) - g.boundingSphere.radius * size), point = 2 / (camera.projectionMatrix.elements[5] * (renderer.getRenderTarget()?.height || renderer.domElement.height)); let one = steps[0]; for (const next of steps) if (next[2] * size <= off * point) one = next; g.setDrawRange(one[0], one[1]); };
  return g;
};

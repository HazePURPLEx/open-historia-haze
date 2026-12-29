/*! Open Historia — what the Hurn cast in iron, and the canyon itself, as shapes that are made once and fetched © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// scripts/space-age/hold/casts.mjs works them out and makes them light, each in several finenesses, and writes public/space-age/hold/casts.bin. Whoever changes CASTS, the rules there or the canyon in plan.js runs it again.
import { BufferAttribute, BufferGeometry, Color, Matrix4, Sphere, Vector3 } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { HUES } from "./look.js";

/** The beast over a door, the helm that is the gate of the Great Hold, and the plated roofs and shoulders: half their size, how many rows of plates and how many plates in a row. */
export const CASTS = Object.freeze({
  beast: {}, helm: {}, guard: { rx: 5.7, ry: 8.2, rz: 5.5, rows: 4, luck: 0.6, tip: 1 }, long: { rx: 3.2, ry: 5.2, rz: 5.0, rows: 4, luck: 0.55, tip: 1 }, front: { rx: 4.8, ry: 6.6, rz: 4.5, rows: 4, luck: 0.57, tip: 1 }, back: { rx: 4.0, ry: 7.4, rz: 4.0, rows: 4, luck: 0.6, tip: 1 }, great: { rx: 3.4, ry: 5.0, rz: 4.6, rows: 4, luck: 0.58, tip: 1 }, small: { rx: 3.7, ry: 5.8, rz: 4.5, rows: 4, luck: 0.52, tip: 1 }, family: { rx: 2.5, ry: 4.0, rz: 4.0, rows: 4, luck: 0.56, tip: 1 },
  forge: { rx: 7.6, ry: 4.4, rz: 7.9, rows: 5, points: 7, lift: 0.34, luck: 0.6 }, hall: { rx: 9.7, ry: 6.2, rz: 8.0, rows: 6, points: 9, lift: 0.4, luck: 0.62 }, arm: { rx: 9, ry: 7.2, rz: 8.55, rows: 5, points: 7, lift: 0.7, luck: 0.8 }, elbow: { rx: 8, ry: 6.4, rz: 7.6, rows: 5, points: 7, lift: 0.7, luck: 0.8 },
});
/** One point in the file: x, y, z (of 65535), kind, which colour, nx, ny, nz, luck (each a byte), u, v (of 65535). */
export const STRIDE = 16;
const made = new Map(); let coming = null;
/** Reads the file: { name: [{ levels: [geometry, …] }, …] }, the finenesses of a net sharing its points. */
export const readCasts = (file) => {
  const head = new DataView(file.buffer, file.byteOffset, 4).getUint32(0, true), { hues, nets } = JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + head))), body = 4 + head, tones = hues.map((hue) => new Color(HUES[hue]));
  for (const { name, many, at, long, lo, size, skin, levels } of nets) {
    const raw = new Uint8Array(many * STRIDE); MeshoptDecoder.decodeVertexBuffer(raw, many, STRIDE, file.subarray(body + at, body + at + long)); const see = new DataView(raw.buffer), rows = { position: new Float32Array(many * 3), normal: new Float32Array(many * 3), tint: new Float32Array(many * 3), stuff: new Float32Array(many * 4) };
    for (let n = 0, o = 0; n < many; n += 1, o += STRIDE) { for (let k = 0; k < 3; k += 1) { rows.position[n * 3 + k] = lo[k] + (see.getUint16(o + k * 2, true) / 65535) * size[k]; rows.normal[n * 3 + k] = see.getInt8(o + 8 + k) / 127; } tones[raw[o + 7]].toArray(rows.tint, n * 3); rows.stuff.set([200 + raw[o + 6], raw[o + 11] / 255, skin[0] + (see.getUint16(o + 12, true) / 65535) * skin[1], skin[2] + (see.getUint16(o + 14, true) / 65535) * skin[3]], n * 4); }
    const shared = Object.entries(rows).map(([key, row]) => [key, new BufferAttribute(row, key === "stuff" ? 4 : 3)]), round = new Sphere(new Vector3(...lo.map((v, k) => v + size[k] / 2)), Math.hypot(...size) / 2);
    const shapes = levels.map(({ corners, at: from, long: far }) => { const own = new Uint8Array(corners * 4), one = new BufferGeometry(); MeshoptDecoder.decodeIndexBuffer(own, corners, 4, file.subarray(body + from, body + from + far)); for (const [key, row] of shared) one.setAttribute(key, row); one.setIndex(new BufferAttribute(new Uint32Array(own.buffer), 1)); one.boundingSphere = round.clone(); one.userData.holds = []; return one; });
    if (!made.has(name)) made.set(name, []); made.get(name).push(shapes);
  }
};
/** Fetches them, once. The city can't be put together before. */
export const castsReady = () => { coming ??= Promise.all([fetch(`${import.meta.env?.BASE_URL || "/"}space-age/hold/casts.bin`).then((answer) => { if (!answer.ok) throw new Error(`The city of the Hurn: ${answer.status}`); return answer.arrayBuffer(); }), MeshoptDecoder.ready]).then(([file]) => { readCasts(new Uint8Array(file)); return true; }).catch((error) => { coming = null; throw error; }); return coming; };
const netsOf = (name) => { if (!made.has(name)) throw new Error(`${name}: castsReady() comes first`); return made.get(name); };
/** One of CASTS set down: its nets, `level` 0 the finest. The points no level needs are left out. */
export const castOf = (name, level = 0, { x = 0, y = 0, z = 0, s = 1, turn = 0 } = {}) => {
  const at = new Matrix4().makeRotationY(turn).scale(new Vector3(s, s, s)).setPosition(x, y, z);
  return netsOf(name).map((levels) => { const from = levels[Math.min(Number(level), levels.length - 1)], used = new Map(), index = from.index.array.map((n) => { if (!used.has(n)) used.set(n, used.size); return used.get(n); }), one = new BufferGeometry(); for (const [key, { array, itemSize }] of Object.entries(from.attributes)) { const row = new Float32Array(used.size * itemSize); for (const [n, m] of used) for (let k = 0; k < itemSize; k += 1) row[m * itemSize + k] = array[n * itemSize + k] + (key === "stuff" && k === 3 ? y : 0); one.setAttribute(key, new BufferAttribute(row, itemSize)); } one.setIndex(new BufferAttribute(index, 1)); one.userData.holds = []; return one.applyMatrix4(at); });
};
/** The canyon in pieces: `near`, round the city, each piece as [fine, plain]; `far`, what lies far off. */
export const rockOf = () => ({ near: netsOf("near"), far: netsOf("far").map(([one]) => one) });

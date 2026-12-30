/*! Open Historia — crates, machines and small metal parts to set about in harbours, on walls and on hulls © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made by scripts/space-age/parts/make.mjs out of the owner's models (docs/integration/space-stations/README.md), in public/space-age/parts/. In metres, y up. Ten sets, each with one picture for all of its pieces, so that whatever is set down of it is one stuff:
//
//   "crates"   stand on the ground: the middle of a piece's foot is at 0
//   "cargo"    four of them once more, sharper and in the white, grey and orange of what people bring along
//   "gear"     five machines of the first set, the same way: a generator, an engine, a pipe, a barrier, a radar
//   "neon"     stand on the ground too, and shine by themselves: a gate with a sheet of light in it, a wall as high as a chest, a low one to stand in a row, and a rack for weapons (its back at -z)
//   "power"    one thing in two pieces, the power plant and its fire: power.js puts them together
//   "guns"     a gun tower in five pieces: human/guns.js sets them on each other. Its blue lights shine
//   "robots"   the patrol robot on its tracks, knee-high
//   "metal"    sit on a wall: the middle of its back is at 0, and it stands out along z
//   "wall"     more of the same: fans, pipes, hatches, engines, a dish, a computer
//   "works"    machines that stand on the ground, white, grey and orange: a crane, a cabin, stands on legs, a generator, switches, a grating, a ladder, a mast
//
// `await partsOf(set)` once, then `shape(name)` as often as one likes (the same shape each time: don't change or empty it), or `heap` for many in one.
import * as THREE from "three";
import { atOnce } from "../ground/laidOut.js";

const FROM = `${import.meta.env?.BASE_URL || "/"}space-age/parts/`, sets = new Map(), PICTURES = ["skin", "rough", "bumps"], SHINES = new Set(["neon", "power", "guns", "robots"]);
const pictureOf = async (name) => { const map = await new THREE.TextureLoader().loadAsync(`${FROM}${name}.webp`); map.flipY = false; map.anisotropy = 4; if (name.endsWith("skin") || name.endsWith("glow")) map.colorSpace = THREE.SRGBColorSpace; return map; };
/** Every piece of a set, out of its file: Map of name to { name, size: [across, high, deep] in metres, shape }. */
export const readParts = (file) => {
  const long = new DataView(file).getUint32(0, true), { parts } = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, long))), from = 4 + long;
  return new Map(parts.map(({ name, size, reach, points, corners, at, way, spot, order }) => {
    const shape = new THREE.BufferGeometry(), whole = new Int16Array(file, from + at, points * 3), ways = new Int8Array(file, from + way, points * 4), places = Float32Array.from(whole, (v) => (v / 32767) * reach), normals = new Float32Array(points * 3), spots = Float32Array.from(new Uint16Array(file, from + spot, points * 2), (v) => v / 65535);
    for (let n = 0; n < points; n += 1) for (let k = 0; k < 3; k += 1) normals[n * 3 + k] = ways[n * 4 + k] / 127;
    shape.setAttribute("position", new THREE.BufferAttribute(places, 3)); shape.setAttribute("normal", new THREE.BufferAttribute(normals, 3)); shape.setAttribute("uv", new THREE.BufferAttribute(spots, 2)); shape.setIndex(new THREE.BufferAttribute(new Uint16Array(file, from + order, corners), 1));
    return [name, { name, size, shape }];
  }));
};
/** Many pieces in one shape: `rows` [{ part, at: [x, y, z], turn (round y), more (a quaternion instead), scale }]. */
export const heap = (rows) => atOnce(heapSteps(rows));
/** The same, a little at a time (ground/laidOut.js between). */
export function* heapSteps(rows) {
  const sum = (what) => rows.reduce((all, { part }) => all + what(part.shape), 0), points = sum((one) => one.attributes.position.count), pos = new Float32Array(points * 3), nor = new Float32Array(points * 3), uv = new Float32Array(points * 2), order = new Uint32Array(sum((one) => one.index.count)), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(); let n = 0, k = 0;
  // (Turned by q as three.js does it, but number by number: there are hundreds of thousands.)
  const turned = (from, to, scale, [ax, ay, az]) => { const { x: qx, y: qy, z: qz, w: qw } = q; for (let i = 0, m = n * 3; i < from.length; i += 3, m += 3) { const x = from[i] * scale, y = from[i + 1] * scale, z = from[i + 2] * scale, tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x); to[m] = x + qw * tx + qy * tz - qz * ty + ax; to[m + 1] = y + qw * ty + qz * tx - qx * tz + ay; to[m + 2] = z + qw * tz + qx * ty - qy * tx + az; } };
  for (const { part: { shape }, at, turn = 0, more = null, scale = 1 } of rows) {
    const { position, normal, uv: spots } = shape.attributes; if (more) q.copy(more); else q.setFromAxisAngle(up, turn);
    turned(position.array, pos, scale, at); turned(normal.array, nor, 1, [0, 0, 0]); const own = shape.index.array;
    uv.set(spots.array, n * 2); for (let i = 0; i < own.length; i += 1) order[k + i] = own[i] + n; n += position.count; k += shape.index.count; yield;
  }
  const made = new THREE.BufferGeometry(); made.setAttribute("position", new THREE.BufferAttribute(pos, 3)); made.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); made.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); made.setIndex(new THREE.BufferAttribute(order, 1)); return made;
}
/** A set, read once: { names, get(name), shape(name), stuff() } — `stuff()`: a new material with its pictures (its maker empties it, not the pictures). */
export const partsOf = (set) => {
  if (!sets.has(set)) { const made = Promise.all([fetch(`${FROM}${set}.bin`).then((answer) => { if (!answer.ok) throw new Error(`The parts: ${answer.status}`); return answer.arrayBuffer(); }), ...[...PICTURES, ...(SHINES.has(set) ? ["glow"] : [])].map((name) => pictureOf(`${set}-${name}`))]).then(([file, map, rough, bumps, glow = null]) => { const all = readParts(file); return { names: [...all.keys()], get: (name) => all.get(name), shape: (name) => all.get(name)?.shape, stuff: () => new THREE.MeshStandardMaterial({ map, roughnessMap: rough, metalnessMap: rough, normalMap: bumps, roughness: 1, metalness: 0.7, ...(glow ? { emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: set === "robots" ? 0.4 : 2 } : {}) }) }; }); made.catch(() => sets.delete(set)); sets.set(set, made); }
  return sets.get(set);
};

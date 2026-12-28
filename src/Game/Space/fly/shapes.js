/*! Open Historia — hulls, wings and small blocks for the ships you fly yourself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every ship points along -z, with y up and x to its right, as a camera does: then "ahead" is the same for both. Faces are flat and edges sharp, so that
// the plates of works/real/kit.js read as metal.
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// A closed body through rings of points, all with the same number of them. Whichever way round the rings were given, its faces look outwards: its volume is
// worked out, and a body that is inside out is turned.
export const solid = (rings) => {
  const out = [], tri = (...all) => { for (const v of all) out.push(v[0], v[1], v[2]); }, many = rings[0].length;
  for (let n = 0; n < rings.length - 1; n += 1) for (let k = 0; k < many; k += 1) { const a = rings[n][k], b = rings[n][(k + 1) % many], c = rings[n + 1][k], d = rings[n + 1][(k + 1) % many]; tri(a, b, c); tri(b, d, c); }
  const first = rings[0], last = rings.at(-1);
  for (let k = 1; k < many - 1; k += 1) { tri(first[0], first[k + 1], first[k]); tri(last[0], last[k], last[k + 1]); }
  let volume = 0;
  for (let n = 0; n < out.length; n += 9) volume += out[n] * (out[n + 4] * out[n + 8] - out[n + 5] * out[n + 7]) - out[n + 1] * (out[n + 3] * out[n + 8] - out[n + 5] * out[n + 6]) + out[n + 2] * (out[n + 3] * out[n + 7] - out[n + 4] * out[n + 6]);
  if (volume < 0) for (let n = 0; n < out.length; n += 9) for (let k = 0; k < 3; k += 1) [out[n + 3 + k], out[n + 6 + k]] = [out[n + 6 + k], out[n + 3 + k]];
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(out), 3)); g.computeVertexNormals(); return g;
};

// A hull out of eight-sided frames, nose first. Of each: `z`; `w` half its width; `top` and `low`, how high and how deep; `flat` and `keel`, how much of the
// width is flat above and below; `side`, half the height of its upright side; `x`, `y`: where its middle is.
export const hullOf = (frames) => solid(frames.map(({ z, w, top, low = -top, flat = 0.5, keel = flat, side = 0.02, x = 0, y = 0 }) => [[w, -side], [w, side], [w * flat, top], [-w * flat, top], [-w, side], [-w, -side], [-w * keel, low], [w * keel, low]].map(([a, b]) => [x + a, y + b, z])));

// A wing or a fin through stations from its root to its tip: `at` [x, y], `front` and `back` (z), `thick`. `up`: which way it is thick, [x, y].
export const wingOf = (stations, up = [0, 1]) => solid(stations.map(({ at: [x, y], front, back, thick }) => { const long = back - front; return [[front, 0], [front + long * 0.18, 1], [back - long * 0.25, 1], [back, 0.15], [back, -0.15], [back - long * 0.25, -1], [front + long * 0.18, -1]].map(([z, t]) => [x + up[0] * t * thick / 2, y + up[1] * t * thick / 2, z]); }));
export const mirrored = (shape) => { const g = shape.clone(); g.scale(-1, 1, 1); const p = g.attributes.position; for (let n = 0; n < p.count; n += 3) { const b = V().fromBufferAttribute(p, n + 1), c = V().fromBufferAttribute(p, n + 2); p.setXYZ(n + 1, c.x, c.y, c.z); p.setXYZ(n + 2, b.x, b.y, b.z); } g.computeVertexNormals(); return g; };

export const box = (x, y, z, w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
// A tube along z from `front` to `back`.
export const tube = (x, y, front, back, r, end = r, sides = 14) => { const g = new THREE.CylinderGeometry(end, r, back - front, sides); g.rotateX(Math.PI / 2); g.translate(x, y, (front + back) / 2); return g; };
// An engine's mouth: a ring that opens backwards, hollow, with its throat at `z`.
export const nozzle = (x, y, z, r, long) => { const g = new THREE.LatheGeometry([[r * 0.62, 0], [r * 0.8, 0], [r * 0.95, long * 0.25], [r * 1.04, long * 0.7], [r, long], [r * 0.9, long], [r * 0.8, long * 0.5], [r * 0.62, long * 0.12]].map(([a, b]) => new THREE.Vector2(a, b)), 24); g.rotateX(Math.PI / 2); g.translate(x, y, z); return g; };

// Blocks, hatches and pipes scattered over the faces of a body, the larger the face the more of them: rows for `many` of kit.js. `where(p, n)`: whether one
// may stand at that point of a face that looks that way.
export const studs = (shape, dice, count, size, where = () => true) => {
  const p = shape.attributes.position, faces = [], a = V(), b = V(), c = V(); let all = 0;
  for (let n = 0; n < p.count; n += 3) { a.fromBufferAttribute(p, n); b.fromBufferAttribute(p, n + 1); c.fromBufferAttribute(p, n + 2); const way = b.clone().sub(a).cross(c.clone().sub(a)), wide = way.length(); if (wide < 1e-7) continue; all += wide; faces.push({ a: a.clone(), b: b.clone(), c: c.clone(), way: way.divideScalar(wide), upTo: all }); }
  const rows = [];
  for (let n = 0, tries = 0; n < count && tries < count * 8; tries += 1) {
    const pick = dice() * all, face = faces.find((one) => one.upTo >= pick) || faces.at(-1); let u = dice(), v = dice(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const at = face.a.clone().addScaledVector(face.b.clone().sub(face.a), u).addScaledVector(face.c.clone().sub(face.a), v); if (!where(at, face.way)) continue;
    // (They lie along the ship.)
    const along = V(0, 0, 1).addScaledVector(face.way, -face.way.z); if (along.lengthSq() < 0.05) along.set(1, 0, 0).addScaledVector(face.way, -face.way.x); along.normalize();
    const side = face.way.clone().cross(along), turn = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, face.way, along)), big = size * (0.35 + 1.6 * dice() ** 3), high = big * (0.15 + 0.4 * dice());
    rows.push({ at: at.addScaledVector(face.way, high * 0.3).toArray(), turn: [turn.x, turn.y, turn.z], size: [big, high, big * (0.8 + 2.4 * dice())] }); n += 1;
  }
  return rows;
};

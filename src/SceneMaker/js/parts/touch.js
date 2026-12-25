// What of somebody is under a line into the room, as they stand now, with whatever they wear: what is on top wins.
//   touch(person, ray) -> null, or { kind, far, point, ... }
//     hair: { slot: "hair", v }   cloth: { slot, part: "main" | "trim" | "hard", q, limbs }   skin: { slot: "skin", q, limbs }   (q: that point at rest; limbs: see strips.js)
//     eyes: nothing more   small (glasses, jewellery, a hat, a belt ...): { hex, and for what can have another colour: wear, paint }   extra, piece: { id } of look.extras or look.pieces.on
import { Ray, Vector3 } from "three"; import { limbsOf } from "../people/strips.js";
const A = new Vector3(), B = new Vector3(), C = new Vector3(), AT = new Vector3(), H = new Vector3(), bary = new Vector3();

// Every point of a mesh where it is in the room. Bends are the plain ones, which is near enough to press on.
const placed = (o, person, w) => {
  const g = o.geometry.attributes, P = g.position, n = P.count, W = new Float32Array(n * 3); if (!o.isSkinnedMesh) { for (let i = 0; i < n; i++) A.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).toArray(W, i * 3); return W; }
  const p = P.array, I = g.skinIndex.array, S = g.skinWeight.array, k = S.BYTES_PER_ELEMENT === 1 ? 1 / 255 : 1, m = o.skeleton.boneMatrices, lap = w?.lap?.value, L = lap && g.lapv?.array, fall = w?.hair && w.mat?.userData.u?.fall?.value, ha = fall && g.ha?.array;
  for (let i = 0; i < n; i++) {
    let x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (L) { const t = lap.y + (lap.x - lap.y) * L[i * 4 + 3]; x += L[i * 4] * t; y += L[i * 4 + 1] * t; z += L[i * 4 + 2] * t; }
    for (let c = 0; c < 4; c++) { const s = S[i * 4 + c] * k; if (!s) continue; const b = I[i * 4 + c] * 16; W[i * 3] += s * (m[b] * x + m[b + 4] * y + m[b + 8] * z + m[b + 12]); W[i * 3 + 1] += s * (m[b + 1] * x + m[b + 5] * y + m[b + 9] * z + m[b + 13]); W[i * 3 + 2] += s * (m[b + 2] * x + m[b + 6] * y + m[b + 10] * z + m[b + 14]); }
    if (ha) { const s = ha[i * 4] / 255; W[i * 3] += fall.x * s; W[i * 3 + 1] += fall.y * s; W[i * 3 + 2] += fall.z * s; }
  } return W;
};
const shown = (o, root) => { for (let x = o; x && x !== root.parent; x = x.parent) if (!x.visible) return false; return true; };
// Between the strands there is nothing to press on.
const strand = (person, g, t) => { const im = person.lib?.strips?.image, d = im?.data, U = g.uv; if (!d || !U) return true; const [i, j, k] = t, at = (c) => U.array[i * 2 + c] * bary.x + U.array[j * 2 + c] * bary.y + U.array[k * 2 + c] * bary.z, s = im.width, x = Math.min(s - 1, Math.max(0, Math.floor(at(0) * s))), y = Math.min(s - 1, Math.max(0, Math.floor(at(1) * s))); return d[(y * s + x) * 4] > 80; };

export const touch = (person, line) => {
  const ray = line.ray ?? new Ray(line.origin, line.direction), { root } = person; if (!root.visible) return null; root.updateWorldMatrix(true, true);
  let near = 9; for (const b of Object.values(person.bones)) { near = Math.min(near, ray.distanceToPoint(A.setFromMatrixPosition(b.matrixWorld))); if (near < .5) break; }
  const more = person.extras || []; person.skeleton.update();   // (a line that goes nowhere near them can still meet a wing or a tail)
  const worn = new Map(Object.entries(person.worn).map(([slot, w]) => [w.mesh.geometry, [slot, w]])), done = new Set(); let best = null;
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry || o === person.lashes || done.has(o.geometry) && worn.has(o.geometry) || o.material?.opacity < .15 || !shown(o, root)) return; const g = o.geometry.attributes, [slot, w] = worn.get(o.geometry) || [], extra = o.userData.extra, piece = o.userData.piece;
    const kind = piece ? "piece" : extra ? "extra" : w ? (w.hair ? "hair" : w.metal ? "small" : "cloth") : o === person.eyeL || o === person.eyeR ? "eyes" : more.includes(o) || o.userData.small ? "small" : o.material === person.skin || o.material === person.bodySkin ? "skin" : null;
    if (!kind || (kind === "small" && o.material.transparent && o.material.opacity < .5) || near > .5 && !extra && !piece) return; done.add(o.geometry); if (piece && o.isSkinnedMesh) o.skeleton.update();
    const W = placed(o, person, w), I = o.geometry.index?.array, n = I ? I.length : g.position.count, back = kind === "skin", ease = kind === "cloth" ? .005 : kind === "hair" ? .002 : 0, cut = w?.mat.userData.u?.cutY?.value ?? -9;
    for (let f = 0; f < n; f += 3) {
      const t = I ? [I[f], I[f + 1], I[f + 2]] : [f, f + 1, f + 2]; A.fromArray(W, t[0] * 3); B.fromArray(W, t[1] * 3); C.fromArray(W, t[2] * 3); if (!ray.intersectTriangle(A, B, C, back, AT)) continue; const far = AT.distanceTo(ray.origin) - ease; if (best && far >= best.far) continue;
      if (!TRI(AT, A, B, C)) continue; if (kind === "hair" && !strand(person, g, t)) continue; const v = t[bary.x > bary.y ? (bary.x > bary.z ? 0 : 2) : bary.y > bary.z ? 1 : 2], q = [0, 1, 2].map((c) => g.position.array[t[0] * 3 + c] * bary.x + g.position.array[t[1] * 3 + c] * bary.y + g.position.array[t[2] * 3 + c] * bary.z); if (q[1] < cut) continue;
      best = { kind, far, point: AT.toArray(), v, o, ...(kind === "small" ? { hex: `#${o.material.color.getHexString()}`, ...(o.userData.small && { wear: o.userData.small, paint: o.userData.paint }) } : kind === "cloth" ? { slot, q, part: { 1: "trim", 2: "hard" }[g.part?.array[v]] || "main" } : kind === "skin" ? { slot: "skin", q } : kind === "hair" ? { slot: "hair" } : kind === "extra" ? { id: extra } : kind === "piece" ? { id: piece } : {}) };
    }
  });
  if (!best) return null; const { o, ...hit } = best; if (hit.q) { const g = o.geometry.attributes, whole = hit.kind === "cloth" && hit.slot !== "shoes" && (hit.slot !== "bottom" || /skirt/.test(person.worn[hit.slot].key)), v4 = (a) => a.array.subarray(hit.v * 4, hit.v * 4 + 4); hit.limbs = Array.from(limbsOf(person.figure.data.meta.bones, v4(g.skinIndex), v4(g.skinWeight), whole), (x) => x / 255); }
  return hit;
};
// Where in a face a point is: three shares that come to one, in `bary`.
const e0 = new Vector3(), e1 = new Vector3();
function TRI(p, a, b, c) { e0.subVectors(b, a); e1.subVectors(c, a); H.subVectors(p, a); const d00 = e0.dot(e0), d01 = e0.dot(e1), d11 = e1.dot(e1), d20 = H.dot(e0), d21 = H.dot(e1), k = d00 * d11 - d01 * d01; if (Math.abs(k) < 1e-18) return false; const v = (d11 * d20 - d01 * d21) / k, w = (d00 * d21 - d01 * d20) / k; bary.set(1 - v - w, v, w); return true; }

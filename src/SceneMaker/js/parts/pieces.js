// PIECES: a part of anybody's body taken off, and put on anywhere, on either of them, as many as he likes ("should be able to pull off body parts like ears,
// and stick them on, this goes for a whole body").
//   const pieces = createPieces({ him, her });   pieces.set("her", { off, on })   pieces.update()   pieces.at("her", ray) -> { mesh, v }   pieces.dispose()
//   off: ["arm.L", …]   on: [{ id, part, of: "him" | "her", to: { mesh: "body" | "head", v }, size, turn, lean, tip, still, colour, sculpt }]
// What is put on is a copy of the real thing, skin and all, closed with a round end, and does what the real one does (a third arm hugs too), unless `still`.
// `to` is a point of the wearer's own skin, so it stays where it was put however the body is changed. A limb can stand on another that was put on (`to.on`, `m`, `p`).
import { keptOf } from "../../../runtime/rules/numbers.js";
import * as THREE from "three";
import { PeopleSkeleton } from "../people/skeleton.js"; import { onLimb, soundTo } from "./parts.js"; import { endFor, keepEnds, skinBy } from "./on-part.js"; import { LimbClay } from "../people/clay.js"; import { headMaterial } from "../people/heads.js"; import { mendSculpt } from "../people/sculpt.js";

const FINGERS = (q) => [1, 2, 3, 4, 5].flatMap((f) => [1, 2, 3].map((j) => `finger${f}-${j}.${q}`)), side = (names) => (q) => names.map((n) => `${n}.${q}`);
// key, label, whether there is one on each side, the bone it hangs by, the bones it takes.
export const PIECES = [
  { key: "ear", label: "Ear", pair: true }, { key: "eye", label: "Eye", pair: true }, { key: "nose", label: "Nose" }, { key: "mouth", label: "Mouth" },
  { key: "hand", label: "Hand", pair: true, root: "wrist", bones: (q) => [`wrist.${q}`, ...FINGERS(q)] },
  { key: "arm", label: "Arm", pair: true, root: "upperarm01", bones: (q) => [...side(["upperarm01", "upperarm02", "lowerarm01", "lowerarm02", "wrist"])(q), ...FINGERS(q)] },
  { key: "foot", label: "Foot", pair: true, root: "foot", bones: side(["foot", "toe"]) },
  { key: "leg", label: "Lower leg", pair: true, root: "lowerleg01", bones: side(["lowerleg01", "lowerleg02", "foot", "toe"]) },
  { key: "head", label: "Head", root: "neck03", bones: () => ["neck03", "head"] },
];
export const PIECE_SLIDERS = [["size", "Size", .1, 10, 1], ["turn", "Turn", -180, 180, 0], ["lean", "Lean", -90, 90, 0], ["tip", "Tip", -90, 90, 0]].map(([key, label, min, max, start]) => ({ key, label, min, max, default: start }));
const num = (v, lo, hi, or) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or), split = (part) => { const [key, q = ""] = String(part || "").split("."), p = PIECES.find((x) => x.key === key); return p && (p.pair ? q === "L" || q === "R" : !q) ? { p, q } : null; };
export const mendPieces = (r) => {
  const off = [...new Set((Array.isArray(r?.off) ? r.off : []).filter(split))], on = (Array.isArray(r?.on) ? r.on : []).filter((o) => split(o?.part) && Number.isInteger(o?.to?.v) && o.to.v >= 0).slice(0, keptOf("m-moved"))
    .map((o) => ({ id: String(o.id || Math.random().toString(36).slice(2, 9)).slice(0, 20), part: o.part, of: o.of === "him" ? "him" : "her", to: soundTo(o.to), ...Object.fromEntries(PIECE_SLIDERS.map((s) => [s.key, num(o[s.key], s.min, s.max, s.default)])), ...(o.still ? { still: true } : {}), ...(/^#[0-9a-f]{6}$/i.test(o.colour || "") ? { colour: o.colour } : {}), ...(o.sculpt && mendSculpt(o.sculpt) ? { sculpt: mendSculpt(o.sculpt) } : {}) }));
  return { off, on };
};

const attr = (a, n, norm = false) => new THREE.BufferAttribute(a, n, norm), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rad = Math.PI / 180;
// How much of each point of the two skins (or of a garment) belongs to a part, 0..1: by the bones that hold it, or, on the face, by the pack's own marks.
const byBones = (g, names, has) => { const n = g.attributes.position.count, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, k = W.BYTES_PER_ELEMENT === 1 ? 255 : 1, f = new Float32Array(n); for (let v = 0; v < n; v += 1) { let sum = 0; for (let c = 0; c < 4; c += 1) if (has.has(names[I[v * 4 + c]])) sum += W[v * 4 + c]; f[v] = sum / k; } return f; };
const spreadOut = (f, I, P, times) => { // marks made soft, so that a cut through them runs smooth; points in one place count as one
  const key = new Map(), one = new Int32Array(f.length); for (let v = 0; v < f.length; v += 1) { const k = place3(P, v); if (!key.has(k)) key.set(k, v); one[v] = key.get(k); }
  let a = f; for (let t = 0; t < times; t += 1) { const sum = new Float32Array(f.length), n = new Float32Array(f.length); for (let i = 0; i < I.length; i += 1) { const x = one[I[i]], y = one[I[i % 3 === 2 ? i - 2 : i + 1]]; sum[x] += a[y]; n[x] += 1; sum[y] += a[x]; n[y] += 1; } a = a.map((v, i) => { const x = one[i]; return n[x] ? .5 * a[x] + .5 * sum[x] / n[x] : v; }); }
  return a;
};
const boneAt = (person, g, v) => { const I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array; let c = 0; for (let k = 1; k < 4; k += 1) if (W[v * 4 + k] > W[v * 4 + c]) c = k; return person.figure.data.meta.bones[I[v * 4 + c]]; };
const place3 = (P, v) => `${Math.round(P[v * 3] * 2e4)},${Math.round(P[v * 3 + 1] * 2e4)},${Math.round(P[v * 3 + 2] * 2e4)}`;
const bonesOf = (person, { p, q }) => { const { bones: names, parents } = person.figure.data.meta, has = new Set(p.bones?.(q) || []); if (has.size) names.forEach((n, i) => { let at = i; while (at >= 0 && at !== undefined) { if (has.has(names[at])) { has.add(n); break; } at = parents[at]; } }); return has; };
// A head comes off straight across the middle of its neck.
const aboveNeck = (person, P) => { const r = person.rest, c = V(...(r.neck02 ?? r.head).head), n = V(...r.head.head).sub(V(...(r.neck02 ?? r.neck01).head)).normalize(), f = new Float32Array(P.length / 3); for (let v = 0; v < f.length; v += 1) f[v] = Math.min(1, Math.max(0, .5 + ((P[v * 3] - c.x) * n.x + (P[v * 3 + 1] - c.y) * n.y + (P[v * 3 + 2] - c.z) * n.z) / .03)); return f; };
const fields = (person, s) => {
  const names = person.figure.data.meta.bones, out = {}, has = bonesOf(person, s);
  for (const mesh of ["body", "head"]) {
    const g = person[mesh].geometry, n = g.attributes.position.count; if (s.p.key === "head") { out[mesh] = aboveNeck(person, g.attributes.position.array); continue; } if (has.size) { out[mesh] = byBones(g, names, has); continue; }
    const at = person.figure.data.meta.regions?.indexOf(s.q ? `${s.p.key}.${s.q}` : s.p.key) ?? -1, R = person.figure.data[mesh === "head" ? "headR" : "bodyR"], f = new Float32Array(n);
    if (at >= 0 && R) { for (let v = 0; v < n; v += 1) f[v] = R[v] === at ? 1 : 0; out[mesh] = spreadOut(f, wholeOf(person, mesh), g.attributes.position.array, 2); } else out[mesh] = f;
  }
  return out;
};
const wholeOf = (person, mesh) => (mesh === "head" ? person.wholeHead ?? person.head.geometry.index.array : person.figure.data.bodyI);
export const hasPiece = (person, part) => { const s = split(part); if (!s) return false; if (s.p.bones) return bonesOf(person, s).size > 0; return (person.figure.data.meta.regions?.indexOf(s.q ? `${s.p.key}.${s.q}` : s.p.key) ?? -1) >= 0; };

// Some faces of a mesh, cut clean through where the part begins. Points are the mesh's own, or lie on one of its edges; `rim` is the cut's own line.
const carve = (g, faces, f, inside, whole) => {
  const pts = [], ix = [], known = new Map(), rim = [], P = g.attributes.position.array, val = (v) => (inside ? f[v] - .5 : .5 - f[v]);
  const own = (v) => { let i = known.get(v); if (i === undefined) { known.set(v, i = pts.length); pts.push([v, v, 0]); } return i; };
  const mid = (a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b), k = lo * 1e6 + hi + .5; let i = known.get(k); if (i === undefined) { known.set(k, i = pts.length); pts.push([lo, hi, val(lo) / (val(lo) - val(hi))]); } return i; };
  for (let i = 0; i < faces.length; i += 3) {
    const t = [faces[i], faces[i + 1], faces[i + 2]], on = t.map((v) => val(v) > 0), n = on[0] + on[1] + on[2]; if (!n) continue; if (n === 3) { if (whole) ix.push(own(t[0]), own(t[1]), own(t[2])); continue; }
    const at = n === 1 ? on.indexOf(true) : (on.indexOf(false) + 1) % 3, a = t[at], b = t[(at + 1) % 3], c = t[(at + 2) % 3];
    if (n === 1) { const x = mid(a, b), y = mid(a, c); ix.push(own(a), x, y); rim.push([x, y]); } else { const x = mid(b, c), y = mid(a, c); ix.push(own(a), own(b), x, own(a), x, y); rim.push([x, y]); }
  }
  const pos = new Float32Array(pts.length * 3); pts.forEach(([a, b, t], i) => { for (let c = 0; c < 3; c += 1) pos[i * 3 + c] = P[a * 3 + c] * (1 - t) + P[b * 3 + c] * t; });
  return { g, pts, ix, rim, pos };
};
// The lines of a cut made into closed rings, over both skins at once (a cut may cross from one to the other).
const ringsOf = (cuts) => {
  const next = new Map(), out = []; cuts.forEach((c, m) => { for (const [a, b] of c.rim) { const x = place3(c.pos, a), y = place3(c.pos, b); if (x !== y) next.set(x, { to: y, m, v: a }); } });
  while (next.size) { const [from] = next.keys(), ring = []; let k = from; while (next.has(k)) { const e = next.get(k); next.delete(k); ring.push(e); k = e.to; } if (ring.length > 5) out.push(ring); }
  return out;
};
// A round end over a ring: `rows` of points from the rim to a middle that stands out by `out` of the ring's own width.
const capOf = (ring, cuts, out = .42, rows = 5) => {
  const at = (e) => V().fromArray(cuts[e.m].pos, e.v * 3), R = ring.map(at), mid = V(), n = V(), a = V(), b = V(), m = R.length; for (const p of R) mid.add(p); mid.divideScalar(m);
  R.forEach((p, i) => { a.copy(p).sub(mid); b.copy(R[(i + 1) % m]).sub(mid); n.add(a.cross(b)); }); n.normalize().negate();   // (away from the faces that are left)
  const wide = R.reduce((s, p) => s + p.distanceTo(mid), 0) / m, pos = [], from = [], ix = [];
  let S = R; for (let r = 0; r <= rows; r += 1) { const t = r / rows, k = Math.cos(t * Math.PI / 2), up = Math.sin(t * Math.PI / 2) * wide * out; if (r) for (let e = 0; e < 14; e += 1) S = S.map((p, i) => V().copy(p).multiplyScalar(2).add(S[(i + 1) % m]).add(S[(i + m - 1) % m]).multiplyScalar(.25)); S.forEach((p, i) => { a.copy(p).sub(mid); const h = a.dot(n); a.addScaledVector(n, -h).multiplyScalar(k).add(mid).addScaledVector(n, h * k * k + up); pos.push(a.x, a.y, a.z); from.push(ring[i]); }); }
  for (let r = 0; r < rows; r += 1) for (let i = 0; i < m; i += 1) { const j = (i + 1) % m, x = r * m + i, y = r * m + j; ix.push(x, x + m, y, y, x + m, y + m); }
  return { pos, from, ix, mid, n, wide };
};
// A shape out of carved faces, with whatever each point of the mesh has (its picture, its bones, its looks), and the round ends that are given to it.
const shape = (cut, caps = [], cuts = [cut], morph = false) => {
  const g = new THREE.BufferGeometry(), base = cut.pts.length, pts = cut.pts.map((p) => [cut.g, ...p]), ix = [...cut.ix], pos = [...cut.pos]; for (const c of caps) { const at = pts.length; for (const e of c.from) { const [a, b, t] = cuts[e.m].pts[e.v]; pts.push([cuts[e.m].g, a, b, t]); } for (const x of c.pos) pos.push(x); for (const i of c.ix) ix.push(i + at); }
  const n = pts.length; g.setAttribute("position", attr(new Float32Array(pos), 3));
  for (const [name, A] of Object.entries(cut.g.attributes)) { if (name === "position" || name === "skinIndex" || name === "skinWeight") continue; const k = A.itemSize, arr = new A.array.constructor(n * k); pts.forEach(([s, a, b, t], i) => { const S = s.attributes[name]?.array; if (S) for (let c = 0; c < k; c += 1) arr[i * k + c] = S[a * k + c] * (1 - t) + S[b * k + c] * t; }); g.setAttribute(name, attr(arr, k, A.normalized)); }
  const SI = cut.g.attributes.skinIndex.array, SW = cut.g.attributes.skinWeight.array, I = new SI.constructor(n * 4), W = new SW.constructor(n * 4), top = SW.BYTES_PER_ELEMENT === 1 ? 255 : 1;
  pts.forEach(([s, a, b, t], i) => { const si = s.attributes.skinIndex.array, sw = s.attributes.skinWeight.array; if (!t) { for (let c = 0; c < 4; c += 1) { I[i * 4 + c] = si[a * 4 + c]; W[i * 4 + c] = sw[a * 4 + c]; } return; } const sum = new Map(); for (let c = 0; c < 4; c += 1) { const x = sw[a * 4 + c] * (1 - t), y = sw[b * 4 + c] * t; if (x) sum.set(si[a * 4 + c], (sum.get(si[a * 4 + c]) || 0) + x); if (y) sum.set(si[b * 4 + c], (sum.get(si[b * 4 + c]) || 0) + y); }
    const best = [...sum].sort((x, y) => y[1] - x[1]).slice(0, 4), all = best.reduce((x, y) => x + y[1], 0) || 1; let left = top; best.forEach(([bone, w], c) => { const v = top === 255 ? Math.round(w / all * 255) : w / all; I[i * 4 + c] = bone; W[i * 4 + c] = v; left -= v; }); W[i * 4] += left; });
  g.setAttribute("skinIndex", attr(I, 4)); g.setAttribute("skinWeight", attr(W, 4, top === 255)); g.setIndex(ix);
  const N = g.attributes.normal; if (N && n > base) { const soft = new THREE.BufferGeometry(); soft.setAttribute("position", g.attributes.position); soft.setIndex(ix.slice(cut.ix.length)); soft.computeVertexNormals(); const S = soft.attributes.normal.array, one = N.array.constructor === Float32Array ? 1 : 32767; for (let i = base * 3; i < n * 3; i += 1) N.array[i] = S[i] * one; }
  if (morph) for (const key of ["position", "normal"]) { const M = cut.g.morphAttributes[key]; if (!M) continue; g.morphTargetsRelative = cut.g.morphTargetsRelative; g.morphAttributes[key] = M.map((A) => { const arr = new Float32Array(n * 3); for (let i = 0; i < base; i += 1) { const [, a, b, t] = pts[i]; for (let c = 0; c < 3; c += 1) arr[i * 3 + c] = A.array[a * 3 + c] * (1 - t) + A.array[b * 3 + c] * t; } return attr(arr, 3); }); }
  return g;
};

export const createPieces = (people) => {
  const state = { him: { off: [], on: [] }, her: { off: [], on: [] } }, shown = { him: [], her: [] }, stumps = { him: [], her: [] }; let built = { him: "", her: "" }; const nudged = { him: 0, her: 0 }; const stamp = () => `${people.him.version}/${people.her.version}`;
  const clear = (list) => { for (const x of list.splice(0)) { x.group?.removeFromParent(); for (const m of x.meshes) { m.removeFromParent(); if (!m.userData.shared) m.geometry.dispose(); } x.skeleton?.dispose(); for (const m of x.mats || []) m.dispose(); } };
  const skinned = (person, g, mat, like, skeleton = person.skeleton, on = person.root) => { const m = new THREE.SkinnedMesh(g, mat); m.bind(skeleton, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = like.castShadow; m.receiveShadow = like.receiveShadow; m.renderOrder = like.renderOrder; if (like.customDepthMaterial) m.customDepthMaterial = like.customDepthMaterial; on.add(m); return m; };
  const takeOff = (who) => {
    const person = people[who], parts = state[who].off.map(split).filter(Boolean), names = person.figure.data.meta.bones; clear(stumps[who]); person.wholeHead ??= person.head.geometry.index.array; if (!parts.length) { if (person.off) person.takeOff(null); return; }
    const f = { body: new Float32Array(person.body.geometry.attributes.position.count), head: new Float32Array(person.head.geometry.attributes.position.count) }, bones = new Set(), eyes = new Set();
    for (const s of parts) { const m = fields(person, s); for (const mesh of ["body", "head"]) m[mesh].forEach((x, i) => { if (x > f[mesh][i]) f[mesh][i] = x; }); for (const b of bonesOf(person, s)) bones.add(b); if (s.p.key === "eye") eyes.add(s.q); }
    const gone = (F) => Uint8Array.from(F, (x) => (x > .5 ? 1 : 0)); person.takeOff({ body: gone(f.body), head: gone(f.head), bones, eyes });
    // The faces a cut goes through, and a round end over each place something came from; a sleeve or a leg of cloth ends as cleanly.
    const cuts = ["body", "head"].map((m) => carve(person[m].geometry, wholeOf(person, m), f[m], false, false)), caps = ringsOf(cuts).map((r) => capOf(r, cuts, .30)), meshes = []; keepEnds(person, caps, (e) => { const [a, b, t] = cuts[e.m].pts[e.v]; return boneAt(person, cuts[e.m].g, t > .5 ? b : a); });
    cuts.forEach((c, i) => { const mine = i === 0 ? caps : []; if (c.ix.length || mine.length) meshes.push(skinned(person, shape(c, mine, cuts), person.body.material, person.body)); });
    if (bones.size) for (const [slot, w] of Object.entries(person.worn)) { if (w.hair || slot === "under" || !w.mesh.visible) continue; const g = w.mesh.geometry, c = carve(g, w.cutFrom ?? w.whole ?? g.index.array, byBones(g, names, bones), false, false); if (c.ix.length) meshes.push(skinned(person, shape(c), w.mat, w.mesh)); }
    stumps[who].push({ meshes });
  };
  const putOn = (who) => {
    const wearer = people[who]; clear(shown[who]);
    for (const r of state[who].on) {
      const from = people[r.of], s = split(r.part); if (!hasPiece(from, r.part)) continue; const f = fields(from, s), { bones: names, parents } = from.figure.data.meta, group = new THREE.Group(), meshes = [], mats = [], has = bonesOf(from, s);
      const hang = s.p.bones ? (s.q ? `${s.p.root}.${s.q}` : s.p.root) : "head", list = has.size ? names.filter((n) => has.has(n)) : ["head"], bones = list.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }), at = new Map(list.map((n, i) => [n, i])), base = from.rest[hang].head, big = (h) => [0, 1, 2].map((c) => base[c] + (h[c] - base[c]) * r.size), heads = list.map((n) => big(from.rest[n].head));   // (its size goes into its shape, never into a bone: joints bend by turns alone)
      list.forEach((n, i) => { const up = names[parents[names.indexOf(n)]], j = n === hang ? undefined : at.get(up), o = heads[j ?? at.get(hang)]; (j === undefined ? group : bones[j]).add(bones[i]); bones[i].position.set(...heads[i].map((v, c) => v - o[c])); });
      const skeleton = new PeopleSkeleton(bones, heads.map((h) => new THREE.Matrix4().makeTranslation(-h[0], -h[1], -h[2]))), his = s.p.key === "head" ? from.whole : null, own = r.sculpt && !his ? LimbClay.skin(from, r.sculpt) : null, skinOf = (m) => { const g = from[m].geometry; if (!own) return g; const V = from[m].V, over = (A) => { const o = new Float32Array(V.length * 3); for (let i = 0; i < V.length; i += 1) for (let c = 0; c < 3; c += 1) o[i * 3 + c] = A[V[i] * 3 + c]; return attr(o, 3); }; return { attributes: { ...g.attributes, position: over(own.pos), normal: over(own.nor) }, morphAttributes: g.morphAttributes, morphTargetsRelative: g.morphTargetsRelative }; },
        cuts = his ? [{ g: from.body.geometry, pts: [], ix: [], rim: [], pos: new Float32Array(0) }, carve(his.mesh.geometry, his.mesh.geometry.index.array, aboveNeck(from, his.mesh.geometry.attributes.position.array), true, true)] : ["body", "head"].map((m) => carve(skinOf(m), wholeOf(from, m), f[m], true, true)),   // (one of his whole heads is all of it, neck and all)
         caps = ringsOf(cuts).map((ring) => capOf(ring, cuts, .42)), wide = [...caps].sort((a, b) => b.wide - a.wide)[0];
      const mine = (g) => { const P = g.attributes.position.array, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array; for (let i = 0; i < P.length; i += 1) P[i] = base[i % 3] + (P[i] - base[i % 3]) * r.size; for (const A of g.morphAttributes.position || []) for (let i = 0; i < A.array.length; i += 1) A.array[i] *= r.size; for (let i = 0; i < I.length; i += 1) I[i] = (W[i] ? at.get(names[I[i]]) : undefined) ?? at.get(hang); return g; };
      const put = (g, mat, like, own = false) => { const m = skinned(wearer, mine(g), own ? (mats.push(mat = mat.clone()), mat) : mat, like, skeleton); m.userData.piece = r.id; meshes.push(m); return m; };
      cuts.forEach((c, i) => { const ends = i === (cuts[0].ix.length ? 0 : 1) ? caps : []; if (!c.ix.length && !ends.length) return; if (his) { const u = his.mesh.material.userData.u, mat = headMaterial(his.got, { ...u, cut: { value: new THREE.Vector2(-9, .01) }, unit: { value: u.unit.value * r.size } }); mats.push(mat); put(shape(c, ends, cuts), mat, his.mesh); return; } const face = i === 1 && s.p.key === "head", like = face ? from.head : from.body, m = put(shape(c, ends, cuts, face), like.material, like); m.userData.cut = { mesh: i ? "head" : "body", pts: c.pts }; if (face) m.userData.face = from.head; });
      if (s.p.key === "head") { // a head has its eyes, its lashes and its hair
        for (const [m, mat] of [...(his ? [] : [[from.lashes, from.lash]]), [from.worn.hair?.mesh, from.worn.hair?.mat]]) if (m) { const g = m.geometry, all = new Float32Array(g.attributes.position.count).fill(1), c = carve(g, g.index.array, all, true, true), S = own?.off, tie = m === from.lashes ? null : from.worn.hair.tie; if (S) c.pts.forEach(([v], i) => { for (let e = 0; e < 3; e += 1) if (!tie) c.pos[i * 3 + e] += S[from.lashes.V[v] * 3 + e]; else for (let j = tie.start[v]; j < tie.start[v + 1]; j += 1) c.pos[i * 3 + e] += S[tie.ix[j] * 3 + e] * tie.we[j]; }); const x = put(shape(c, [], undefined, m === from.lashes), mat, m); if (m === from.lashes) x.userData.face = from.lashes; }
        for (const eye of his ? [] : [from.eyeL, from.eyeR]) { const e = new THREE.Mesh(eye.geometry, eye.material); e.userData.shared = true; e.userData.piece = r.id; e.userData.eye = eye; e.scale.copy(eye.scale).multiplyScalar(r.size); e.position.copy(eye.position).multiplyScalar(r.size); bones[at.get("head")].add(e); meshes.push(e); }
      }
      group.userData.pivot = wide ? V(...big(wide.mid.toArray())) : V(...heads[at.get(hang)]); group.userData.away = wide ? wide.n.clone().negate() : V(0, 1, 0); shown[who].push({ r, group, meshes, mats, skeleton, bones, heads, list, from, base, root: hang, off: own?.off || null, hang: V(...heads[at.get(hang)]) });
    }
    place(who); wearer.grown = shown[who].slice();   // (what is worn on them is put on again: parts.js)
  };
  // Where each stands: on its point of the skin, its own far end away from the body, then turned and leaned as he set it.
  const X = V(), Y = V(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion();
  // (One that stands on another, however far down the line, can't be what that one stands on.)
  const under = (who, id, on) => { for (let at = on, n = 0; at && n < 20; n += 1) { if (at === id) return true; at = shown[who].find((x) => x.r.id === at)?.r.to.on; } return false; };
  const inside = (hold, group) => { for (let at = hold; at; at = at.parent) if (at === group) return true; return false; };
  // What it stands on: { hold, p (from where that is), n (which way out) }.
  const footing = (who, x) => {
    const wearer = people[who], { to } = x.r; x.seat?.free(); x.seat = null;
    if (to.on && !under(who, x.r.id, to.on)) { const l = onLimb(wearer, to); if (l) return { hold: l.hold, p: l.at.map((c, i) => c + l.out[i] * .006), n: Y.fromArray(l.out) }; }
    if (to.ex) { const seat = wearer.onPart?.(to); if (seat && !inside(seat.hold, x.group)) { x.seat = seat; return { hold: seat.hold, p: [0, 0, 0], n: Y.fromArray(seat.out) }; } seat?.free(); }
    const g = wearer[to.mesh].geometry, v = Math.min(to.v, g.attributes.position.count - 1), at = X.fromArray(g.attributes.position.array, v * 3).toArray(), end = wearer.off ? (to.c && endFor(wearer, to.c, true)) || (wearer.off[to.mesh][v] && endFor(wearer, at)) : null;
    if (end) return { hold: wearer.bones[end.bone], p: end.at.map((c, i) => c + end.out[i] * .006), n: Y.fromArray(end.out) };
    const bone = boneAt(wearer, g, v), rest = wearer.rest[bone].head; return { hold: wearer.bones[bone], p: at.map((c, i) => c - rest[i]), n: Y.fromArray(g.attributes.normal.array, v * 3).normalize() };
  };
  const place = (who) => { const wearer = people[who]; wearer.grown = shown[who]; for (const x of shown[who]) { const { hold, p, n } = footing(who, x), { pivot, away } = x.group.userData;
    q0.setFromUnitVectors(away, n); q1.setFromAxisAngle(n, x.r.turn * rad); q0.premultiply(q1); const side = V(0, 1, 0).cross(n); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize(); q0.premultiply(q1.setFromAxisAngle(side, x.r.lean * rad)).premultiply(q1.setFromAxisAngle(V().crossVectors(n, side), x.r.tip * rad));
    x.group.quaternion.copy(q0); const back = V().copy(pivot).sub(x.hang).applyQuaternion(q0); x.group.position.set(p[0] - back.x - n.x * .004, p[1] - back.y - n.y * .004, p[2] - back.z - n.z * .004); hold.add(x.group); } };
  for (const who of ["him", "her"]) people[who].partsMoved = () => { if (shown[who].some((x) => x.r.to.ex)) place(who); };   // (the parts that some of them stand on were made anew)
  const follow = () => { for (const who of ["him", "her"]) for (const x of shown[who]) if (!x.r.still) x.list.forEach((n, i) => { if (x.bones[i].parent !== x.group) x.bones[i].quaternion.copy(x.from.bones[n].quaternion); });
    for (const who of ["him", "her"]) for (const x of shown[who]) for (const m of x.meshes) { const f = m.userData.face; if (f && m.morphTargetInfluences) f.morphTargetInfluences.forEach((v, i) => { m.morphTargetInfluences[i] = x.r.still ? 0 : v; }); if (m.userData.eye) m.quaternion.copy(m.userData.eye.quaternion); } };
  const build = (who) => { takeOff(who); putOn(who); built[who] = stamp(); people[who].standAgain?.(); follow(); };
  return {
    has: (who, part) => hasPiece(people[who], part) && !(people[who].whole && !split(part).p.bones),   // (the ears, eyes, nose and mouth of a whole head are one with it)
    // Where a part goes first, before he presses where he wants it.
    start(who, part) {
      const s = split(part), r = people[who].rest, k = s?.q === "R" ? "R" : "L", sh = r[`upperarm01.${k}`].head, h = r.head.head; if (!s) return null;
      const [mesh, x, y, z] = !s.p.bones ? ["head", 0, h[1] + .13, h[2] + .2] : s.p.key === "arm" ? ["body", sh[0], sh[1] - .16, sh[2] - .02] : s.p.key === "leg" || s.p.key === "foot" ? ["body", sh[0] * .4, r.spine03.head[1], sh[2] - .3] : ["body", sh[0] * .62, sh[1] + .06, sh[2]];
      const g = people[who][mesh].geometry, P = g.attributes.position.array; let v = 0, near = 9; for (let i = 0; i < P.length / 3; i += 1) { const d = Math.hypot(P[i * 3] - x, P[i * 3 + 1] - y, P[i * 3 + 2] - z); if (d < near && (mesh === "head" || /spine|clavicle/.test(boneAt(people[who], g, i)))) { near = d; v = i; } } return { mesh, v };
    },
    set(who, r) { state[who] = mendPieces(r); build(who); }, get: (who) => state[who],
    // After the bones are set; true while anything is on.
    update() { for (const who of ["him", "her"]) if (shown[who].length && nudged[who] !== (people[who].nudged || 0) && built[who] === stamp()) { nudged[who] = people[who].nudged; place(who); }   // (the skin is being shaped under them)
      for (const who of ["him", "her"]) if ((state[who].on.length || state[who].off.length) && built[who] !== stamp()) build(who); follow(); return shown.him.length + shown.her.length > 0; },
    // Each of those put on somebody, to be shaped by hand: [clay], each with its `limb.r`.
    clays: (who) => shown[who].filter((x) => x.meshes.some((m) => m.userData.cut)).map((x) => x.clay ||= new LimbClay(x, x.off)),
    // One of them put somewhere else, while a hand still holds it.
    move(who, id, to) { const x = shown[who].find((s) => s.r.id === id); if (!x) return; x.r.to = soundTo(to); place(who); },
    // The point of somebody's skin under a line into the room, as they stand now: { mesh, v } or null. What was taken off isn't there; the round end left in its
    // place is. `skip`: ids of limbs to look past.
    at(who, ray, skip = null) {
      const person = people[who], a = V(), b = V(), c = V(), hit = V(), m = new THREE.Matrix4(), sk = person.skeleton; person.root.updateMatrixWorld(true); const mats = sk.bones.map((x, i) => new THREE.Matrix4().multiplyMatrices(x.matrixWorld, sk.boneInverses[i]).elements); let best = null, near = 1e9;
      for (const mesh of ["body", "head"]) { const g = person[mesh].geometry, P = g.attributes.position.array, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, n = P.length / 3, Q = new Float32Array(n * 3), k = W.BYTES_PER_ELEMENT === 1 ? 255 : 1;
        for (let v = 0; v < n; v += 1) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; for (let e = 0; e < 4; e += 1) { const w = W[v * 4 + e] / k; if (!w) continue; const t = mats[I[v * 4 + e]]; Q[v * 3] += w * (t[0] * x + t[4] * y + t[8] * z + t[12]); Q[v * 3 + 1] += w * (t[1] * x + t[5] * y + t[9] * z + t[13]); Q[v * 3 + 2] += w * (t[2] * x + t[6] * y + t[10] * z + t[14]); } }
        const ix = wholeOf(person, mesh), gone = person.off?.[mesh]; for (let i = 0; i < ix.length; i += 3) { if (gone && gone[ix[i]] && gone[ix[i + 1]] && gone[ix[i + 2]]) continue; a.fromArray(Q, ix[i] * 3); b.fromArray(Q, ix[i + 1] * 3); c.fromArray(Q, ix[i + 2] * 3); if (!ray.intersectTriangle(a, b, c, true, hit)) continue; const d = hit.distanceTo(ray.origin); if (d < near) { near = d; const [da, db, dc] = [a, b, c].map((q, k) => hit.distanceTo(q) + (gone?.[ix[i + k]] ? 9 : 0)); const v = da < db && da < dc ? ix[i] : db < dc ? ix[i + 1] : ix[i + 2]; best = { mesh, v, x: P[v * 3], point: hit.toArray()}; } } }
      // The round ends, which aren't part of the skin.
      for (const e of person.off?.ends || []) { const at = e.bones.map((b, i) => hit.fromArray(e.at, i * 3).applyMatrix4(m.fromArray(mats[sk.bones.indexOf(person.bones[b])])).toArray()); for (let i = 0; i < e.ix.length; i += 3) { a.fromArray(at[e.ix[i]]); b.fromArray(at[e.ix[i + 1]]); c.fromArray(at[e.ix[i + 2]]); if (!ray.intersectTriangle(a, b, c, true, hit)) continue; const d = hit.distanceTo(ray.origin); if (d >= near) continue; near = d; const da = hit.distanceTo(a), db = hit.distanceTo(b), dc = hit.distanceTo(c), p = [...e.at.slice((da < db && da < dc ? e.ix[i] : db < dc ? e.ix[i + 1] : e.ix[i + 2]) * 3).slice(0, 3)]; best = { ...skinBy(person, p), c: p, x: p[0], point: hit.toArray() }; } }
      // And whatever was put on, which can carry something itself.
      for (const s of shown[who]) { if (skip?.has(s.r.id)) continue; s.group.updateWorldMatrix(true, true); s.meshes.forEach((mesh, m) => { const g = mesh.geometry; if (!g.attributes.skinIndex || mesh.userData.face?.geometry === person.lashes?.geometry || !g.index || m > 1) return; const P = g.attributes.position.array, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, ix = g.index.array, n = P.length / 3, top = W.BYTES_PER_ELEMENT === 1 ? 255 : 1, Q = new Float32Array(n * 3), T = s.bones.map((x, i) => new THREE.Matrix4().multiplyMatrices(x.matrixWorld, s.skeleton.boneInverses[i]).elements);
        for (let v = 0; v < n; v += 1) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; for (let e = 0; e < 4; e += 1) { const w = W[v * 4 + e] / top; if (!w) continue; const t = T[I[v * 4 + e]]; Q[v * 3] += w * (t[0] * x + t[4] * y + t[8] * z + t[12]); Q[v * 3 + 1] += w * (t[1] * x + t[5] * y + t[9] * z + t[13]); Q[v * 3 + 2] += w * (t[2] * x + t[6] * y + t[10] * z + t[14]); } }
        for (let i = 0; i < ix.length; i += 3) { a.fromArray(Q, ix[i] * 3); b.fromArray(Q, ix[i + 1] * 3); c.fromArray(Q, ix[i + 2] * 3); if (!ray.intersectTriangle(a, b, c, true, hit)) continue; const d = hit.distanceTo(ray.origin); if (d >= near) continue; near = d; const da = hit.distanceTo(a), db = hit.distanceTo(b), dc = hit.distanceTo(c); best = { mesh: s.r.to.mesh, v: s.r.to.v, on: s.r.id, m, p: da < db && da < dc ? ix[i] : db < dc ? ix[i + 1] : ix[i + 2], x: 1, point: hit.toArray() }; } }); }
      if (best) best.far = near; return best;
    },
    dispose() { for (const w of ["him", "her"]) { people[w].partsMoved = undefined; clear(shown[w]); clear(stumps[w]); if (people[w].off) people[w].takeOff(null); } },
  };
};

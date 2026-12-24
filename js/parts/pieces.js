// PIECES: a part of anybody's body taken off, and put on anywhere, on either of them, as many as he likes ("should be able to pull off body parts like ears,
// and stick them on, this goes for a whole body").
//   const pieces = createPieces({ him, her });   pieces.set("her", { off, on })   pieces.update()   pieces.at("her", ray) -> { mesh, v }   pieces.dispose()
//   off: ["arm.L", …]   on: [{ id, part, of: "him" | "her", to: { mesh: "body" | "head", v }, size, turn, lean, tip, still, colour }]
// What is put on is a copy of the real thing, skin and all, closed with a round end, and does what the real one does (a third arm hugs too), unless `still`.
// `to` is a point of the wearer's own skin, so it stays where it was put however the body is changed. No part here is a private one, and none can be made.
import * as THREE from "three";
import { PeopleSkeleton } from "../people/skeleton.js";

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
export const PIECE_SLIDERS = [["size", "Size", .2, 3, 1], ["turn", "Turn", -180, 180, 0], ["lean", "Lean", -90, 90, 0], ["tip", "Tip", -90, 90, 0]].map(([key, label, min, max, start]) => ({ key, label, min, max, default: start }));
export const PIECES_MOST = 12;
const num = (v, lo, hi, or) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or), split = (part) => { const [key, q = ""] = String(part || "").split("."), p = PIECES.find((x) => x.key === key); return p && (p.pair ? q === "L" || q === "R" : !q) ? { p, q } : null; };
export const mendPieces = (r) => {
  const off = [...new Set((Array.isArray(r?.off) ? r.off : []).filter(split))], on = (Array.isArray(r?.on) ? r.on : []).filter((o) => split(o?.part) && Number.isInteger(o?.to?.v) && o.to.v >= 0).slice(0, PIECES_MOST)
    .map((o) => ({ id: String(o.id || Math.random().toString(36).slice(2, 9)).slice(0, 20), part: o.part, of: o.of === "him" ? "him" : "her", to: { mesh: o.to.mesh === "head" ? "head" : "body", v: o.to.v }, ...Object.fromEntries(PIECE_SLIDERS.map((s) => [s.key, num(o[s.key], s.min, s.max, s.default)])), ...(o.still ? { still: true } : {}), ...(/^#[0-9a-f]{6}$/i.test(o.colour || "") ? { colour: o.colour } : {}) }));
  return { off, on };
};

const attr = (a, n, norm = false) => new THREE.BufferAttribute(a, n, norm), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rad = Math.PI / 180;
const NAMES = ["position", "normal", "uv", "part", "scalpy", "beardy", "skinIndex", "skinWeight"];

// Which points of the two skins a part has: by the bones that hold it, or, on the face, by the pack's own marks (`region`) where it has them.
const marks = (person, { p, q }) => {
  const names = person.figure.data.meta.bones, out = {};
  for (const mesh of ["body", "head"]) {
    const g = person[mesh].geometry, n = g.attributes.position.count, gone = new Uint8Array(n);
    if (p.bones) { const has = new Set(p.bones(q)), I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, k = W.BYTES_PER_ELEMENT === 1 ? 255 : 1; for (let v = 0; v < n; v += 1) { let sum = 0; for (let c = 0; c < 4; c += 1) if (has.has(names[I[v * 4 + c]])) sum += W[v * 4 + c]; gone[v] = sum / k > .5 ? 1 : 0; } }
    else { const at = person.figure.data.meta.regions?.indexOf(q ? `${p.key}.${q}` : p.key) ?? -1, R = person.figure.data[mesh === "head" ? "headR" : "bodyR"]; if (at >= 0 && R) for (let v = 0; v < n; v += 1) gone[v] = R[v] === at ? 1 : 0; }
    out[mesh] = gone;
  }
  return out;
};
export const hasPiece = (person, part) => { const s = split(part); if (!s) return false; const m = marks(person, s); return m.body.includes(1) || m.head.includes(1); };

// The rim where some faces of a mesh stop: closed rings of its points, in order. Points in the same place count as one (a seam in the picture isn't a hole).
const rings = (I, P) => {
  const key = new Map(), one = (v) => { const k = `${Math.round(P[v * 3] * 2e4)},${Math.round(P[v * 3 + 1] * 2e4)},${Math.round(P[v * 3 + 2] * 2e4)}`; if (!key.has(k)) key.set(k, v); return key.get(k); }, edge = new Map();
  for (let i = 0; i < I.length; i += 3) for (let c = 0; c < 3; c += 1) { const a = one(I[i + c]), b = one(I[i + (c + 1) % 3]); if (a === b) continue; const back = `${b}|${a}`; if (edge.has(back)) edge.delete(back); else edge.set(`${a}|${b}`, [a, b]); }
  const next = new Map(); for (const [a, b] of edge.values()) next.set(a, b); const out = [];
  while (next.size) { const [from] = next.keys(), ring = []; let v = from; while (next.has(v)) { const to = next.get(v); next.delete(v); ring.push(v); v = to; } if (ring.length > 5) out.push(ring); }
  return out;
};
// A round end over a ring: `rows` of points from the rim to a middle that stands out by `out` of the ring's own width. Each new point is a mix of the rim's.
const capOf = (ring, P, out = .42, rows = 4) => {
  const mid = V(), n = V(), a = V(), b = V(); for (const v of ring) mid.add(a.fromArray(P, v * 3)); mid.divideScalar(ring.length);
  ring.forEach((v, i) => { a.fromArray(P, v * 3).sub(mid); b.fromArray(P, ring[(i + 1) % ring.length] * 3).sub(mid); n.add(a.cross(b)); }); n.normalize().negate();   // (away from the faces that are left)
  const wide = ring.reduce((s, v) => s + a.fromArray(P, v * 3).distanceTo(mid), 0) / ring.length, pos = [], from = [], ix = [], m = ring.length;
  for (let r = 0; r <= rows; r += 1) { const t = r / rows, k = Math.cos(t * Math.PI / 2), up = Math.sin(t * Math.PI / 2) * wide * out; for (let i = 0; i < m; i += 1) { a.fromArray(P, ring[i] * 3).sub(mid).multiplyScalar(k).add(mid).addScaledVector(n, up); pos.push(a.x, a.y, a.z); from.push(ring[i]); } }
  for (let r = 0; r < rows; r += 1) for (let i = 0; i < m; i += 1) { const j = (i + 1) % m, x = r * m + i, y = r * m + j; ix.push(x, x + m, y, y, x + m, y + m); }
  return { pos, from, ix, mid, n, wide };
};

// One mesh's faces (some of them) with round ends, as numbers: what is copied, and what closes the place it came from.
const gather = (mesh, faces, closed) => {
  const g = mesh.geometry, P = g.attributes.position.array, to = new Map(), src = [], ix = []; for (const v of faces) { if (!to.has(v)) { to.set(v, src.length); src.push(v); } ix.push(to.get(v)); }
  const caps = closed ? rings(faces, P).map((r) => capOf(r, P)) : [], extra = caps.flatMap((c) => c.from), all = [...src, ...extra], n = all.length, out = new THREE.BufferGeometry();
  for (const name of NAMES) { const a = g.attributes[name]; if (!a) continue; const k = a.itemSize, arr = new a.array.constructor(n * k); for (let i = 0; i < n; i += 1) for (let c = 0; c < k; c += 1) arr[i * k + c] = a.array[all[i] * k + c]; out.setAttribute(name, attr(arr, k, a.normalized)); }
  const pos = out.attributes.position.array; let at = src.length; for (const c of caps) { pos.set(c.pos, at * 3); for (const i of c.ix) ix.push(i + at); at += c.from.length; }
  out.setIndex(ix); if (caps.length) { const soft = new THREE.BufferGeometry(); soft.setAttribute("position", attr(pos, 3)); soft.setIndex(ix); soft.computeVertexNormals(); const N = out.attributes.normal.array, S = soft.attributes.normal.array; for (let i = src.length * 3; i < N.length; i += 1) N[i] = S[i]; soft.dispose(); }
  return { geometry: out, caps };
};
const facesOf = (mesh, whole, gone, inside) => { const out = []; for (let i = 0; i < whole.length; i += 3) { const all = gone[whole[i]] && gone[whole[i + 1]] && gone[whole[i + 2]]; if (Boolean(all) === inside) out.push(whole[i], whole[i + 1], whole[i + 2]); } return out; };

export const createPieces = (people) => {
  const state = { him: { off: [], on: [] }, her: { off: [], on: [] } }, shown = { him: [], her: [] }, stumps = { him: [], her: [] }; let versions = { him: -1, her: -1 };
  const wholeOf = (person, mesh) => (mesh === "head" ? person.wholeHead ?? person.head.geometry.index.array : person.figure.data.bodyI), clear = (list) => { for (const x of list.splice(0)) { x.group?.removeFromParent(); for (const m of x.meshes) { m.removeFromParent(); m.geometry.dispose(); } x.skeleton?.dispose(); for (const m of x.mats || []) m.dispose(); } };
  const takeOff = (who) => {
    const person = people[who], parts = state[who].off.map(split).filter(Boolean); clear(stumps[who]); person.wholeHead ??= person.head.geometry.index.array; if (!parts.length) { if (person.off) person.takeOff(null); return; }
    const body = new Uint8Array(person.body.geometry.attributes.position.count), head = new Uint8Array(person.head.geometry.attributes.position.count), bones = new Set(), eyes = new Set();
    for (const s of parts) { const m = marks(person, s); m.body.forEach((x, i) => { if (x) body[i] = 1; }); m.head.forEach((x, i) => { if (x) head[i] = 1; }); for (const b of s.p.bones?.(s.q) || []) bones.add(b); if (s.p.key === "eye") eyes.add(s.q); }
    person.takeOff({ body, head, bones, eyes });
    // Only the round ends, over what is left.
    for (const [name, gone] of [["body", body], ["head", head]]) { if (!gone.includes(1)) continue; const left = facesOf(person[name], wholeOf(person, name), gone, false), P = person[name].geometry.attributes.position.array, meshes = []; const before = new Set(rings(wholeOf(person, name), P).map((r) => [...r].sort((a, b) => a - b)[0]));
      for (const ring of rings(left, P)) { const neck = person.rest.neck02?.head || person.rest.head.head, high = ring.reduce((t, v) => t + P[v * 3 + 1], 0) / ring.length; if (before.has([...ring].sort((a, b) => a - b)[0]) && !(bones.has("head") && Math.abs(high - neck[1]) < .10)) continue; const c = capOf(ring, P, .30), g = new THREE.BufferGeometry(), src = person[name].geometry; for (const nm of NAMES) { const a = src.attributes[nm]; if (!a || nm === "position") continue; const k = a.itemSize, arr = new a.array.constructor(c.from.length * k); c.from.forEach((v, i) => { for (let e = 0; e < k; e += 1) arr[i * k + e] = a.array[v * k + e]; }); g.setAttribute(nm, attr(arr, k, a.normalized)); } g.setAttribute("position", attr(new Float32Array(c.pos), 3)); g.setIndex(c.ix); const N = g.attributes.normal; g.computeVertexNormals(); void N;
        const m = new THREE.SkinnedMesh(g, person[name].material); m.bind(person.skeleton, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; person.root.add(m); meshes.push(m); }
      stumps[who].push({ meshes }); }
  };
  const putOn = (who) => {
    const wearer = people[who]; clear(shown[who]);
    for (const r of state[who].on) {
      const from = people[r.of], s = split(r.part), m = marks(from, s), names = from.figure.data.meta.bones, parents = from.figure.data.meta.parents, group = new THREE.Group(), meshes = [], mats = []; if (!m.body.includes(1) && !m.head.includes(1)) continue;
      const hang = s.p.bones ? (s.q ? `${s.p.root}.${s.q}` : s.p.root) : "head", list = s.p.bones ? s.p.bones(s.q) : ["head"], bones = list.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }), at = new Map(list.map((n, i) => [n, i])), base = from.rest[hang].head, big = (h) => h.map((v, c) => base[c] + (v - base[c]) * r.size), heads = list.map((n) => big(from.rest[n].head));   // (its size goes into its shape, never into a bone: joints bend by turns alone)
      list.forEach((n, i) => { const up = names[parents[names.indexOf(n)]], j = at.get(up); if (j === undefined) { group.add(bones[i]); bones[i].position.set(...heads[i].map((v, c) => v - heads[at.get(hang)][c])); } else { bones[j].add(bones[i]); bones[i].position.set(...heads[i].map((v, c) => v - heads[j][c])); } });
      const skeleton = new PeopleSkeleton(bones, heads.map((h) => new THREE.Matrix4().makeTranslation(-h[0], -h[1], -h[2]))); let mid = null, out = null;
      for (const name of ["body", "head"]) { if (!m[name].includes(1)) continue; const faces = facesOf(from[name], wholeOf(from, name), m[name], true), { geometry, caps } = gather(from[name], faces, true), P = geometry.attributes.position.array, I = geometry.attributes.skinIndex.array, W = geometry.attributes.skinWeight.array; for (let i = 0; i < P.length; i += 1) P[i] = base[i % 3] + (P[i] - base[i % 3]) * r.size;
        for (let i = 0; i < I.length; i += 1) { const j = at.get(names[I[i]]); I[i] = j ?? at.get(hang); if (!W[i]) I[i] = at.get(hang); }
        const skin = r.colour ? from[name].material.clone() : from[name].material, mesh = new THREE.SkinnedMesh(geometry, skin); mesh.bind(skeleton, new THREE.Matrix4()); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = from[name].customDepthMaterial; wearer.root.add(mesh); meshes.push(mesh); if (r.colour) mats.push(skin); const c = caps.sort((a, b) => b.wide - a.wide)[0]; if (c && !mid) { mid = V(...big(c.mid.toArray())); out = c.n.clone(); } }
      group.userData.pivot = mid || V(...heads[at.get(hang)]); group.userData.away = out ? out.negate() : V(0, 1, 0); shown[who].push({ r, group, meshes, mats, skeleton, bones, list, from, hang: V(...heads[at.get(hang)]) });
    }
    place(who);
  };
  // Where each stands: on its point of the skin, its own far end away from the body, then turned and leaned as he set it.
  const X = V(), Y = V(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion();
  const place = (who) => { const wearer = people[who]; for (const x of shown[who]) { const g = wearer[x.r.to.mesh].geometry, v = Math.min(x.r.to.v, g.attributes.position.count - 1), I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array; let best = 0; for (let c = 1; c < 4; c += 1) if (W[v * 4 + c] > W[v * 4 + best]) best = c;
    const bone = wearer.figure.data.meta.bones[I[v * 4 + best]], p = X.fromArray(g.attributes.position.array, v * 3).toArray(), n = Y.fromArray(g.attributes.normal.array, v * 3).normalize(), hold = wearer.bones[bone], rest = wearer.rest[bone].head, { pivot, away } = x.group.userData;
    q0.setFromUnitVectors(away, n); q1.setFromAxisAngle(n, x.r.turn * rad); q0.premultiply(q1); const side = V(0, 1, 0).cross(n); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize(); q0.premultiply(q1.setFromAxisAngle(side, x.r.lean * rad)).premultiply(q1.setFromAxisAngle(V().crossVectors(n, side), x.r.tip * rad));
    x.group.quaternion.copy(q0); const back = V().copy(pivot).sub(x.hang).applyQuaternion(q0); x.group.position.set(p[0] - rest[0] - back.x - n.x * .004, p[1] - rest[1] - back.y - n.y * .004, p[2] - rest[2] - back.z - n.z * .004); hold.add(x.group); } };
  const follow = () => { for (const who of ["him", "her"]) for (const x of shown[who]) if (!x.r.still) x.list.forEach((n, i) => { if (x.bones[i].parent !== x.group) x.bones[i].quaternion.copy(x.from.bones[n].quaternion); }); };
  const build = (who) => { takeOff(who); putOn(who); versions[who] = people[who].version; follow(); };
  const lone = new Uint8Array(0); void lone;
  return {
    set(who, r) { state[who] = mendPieces(r); build(who); }, get: (who) => state[who],
    // After the bones are set; true while anything is on.
    update() { for (const who of ["him", "her"]) if ((state[who].on.length || state[who].off.length) && versions[who] !== people[who].version) build(who); follow(); return shown.him.length + shown.her.length > 0; },
    // The point of somebody's skin under a line into the room, as they stand now: { mesh, v } or null.
    at(who, ray) {
      const person = people[who], a = V(), b = V(), c = V(), hit = V(), m = new THREE.Matrix4(), sk = person.skeleton; person.root.updateMatrixWorld(true); const mats = sk.bones.map((x, i) => new THREE.Matrix4().multiplyMatrices(x.matrixWorld, sk.boneInverses[i]).elements); let best = null, near = 1e9; void m;
      for (const mesh of ["body", "head"]) { const g = person[mesh].geometry, P = g.attributes.position.array, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, n = P.length / 3, Q = new Float32Array(n * 3), k = W.BYTES_PER_ELEMENT === 1 ? 255 : 1;
        for (let v = 0; v < n; v += 1) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; for (let e = 0; e < 4; e += 1) { const w = W[v * 4 + e] / k; if (!w) continue; const t = mats[I[v * 4 + e]]; Q[v * 3] += w * (t[0] * x + t[4] * y + t[8] * z + t[12]); Q[v * 3 + 1] += w * (t[1] * x + t[5] * y + t[9] * z + t[13]); Q[v * 3 + 2] += w * (t[2] * x + t[6] * y + t[10] * z + t[14]); } }
        const ix = wholeOf(person, mesh); for (let i = 0; i < ix.length; i += 3) { a.fromArray(Q, ix[i] * 3); b.fromArray(Q, ix[i + 1] * 3); c.fromArray(Q, ix[i + 2] * 3); if (!ray.intersectTriangle(a, b, c, true, hit)) continue; const d = hit.distanceTo(ray.origin); if (d < near) { near = d; const da = hit.distanceTo(a), db = hit.distanceTo(b), dc = hit.distanceTo(c); best = { mesh, v: da < db && da < dc ? ix[i] : db < dc ? ix[i + 1] : ix[i + 2], point: hit.toArray() }; } } }
      return best;
    },
    dispose() { for (const w of ["him", "her"]) { clear(shown[w]); clear(stumps[w]); if (people[w].off) people[w].takeOff(null); } },
  };
};

// Where a part stands when it isn't on plain skin: on another part, or on the round end that is left where something was taken off.
//   on another part   to: { mesh, v, ex: that one's id, s: its side, m: which of its meshes, f: the triangle, n: how many it had, w: [b, c], a: [x, y, z], b: 1 where it stands on the far
//                          side of something flat, a wing's or an ear's }
//   on a round end    to: { mesh, v, c: [x, y, z] }   (a point of the body at rest)
// `mesh` and `v` are the nearest skin under it, for when that part is gone or what was taken off is back.
import * as THREE from "three";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), FAR = 9, three = (l) => Array.isArray(l) && l.length > 2 && l.slice(0, 3).every((v) => Number.isFinite(v) && Math.abs(v) <= FAR), round4 = (v) => Math.round(v * 1e5) / 1e5, whole = (v) => Number.isInteger(v) && v >= 0;
/** The part of `to` that says so, made sound; nothing of it where it is broken. */
export const soundOn = (t) => {
  if (typeof t.ex === "string" && t.ex && whole(t.f) && whole(t.n) && three(t.a) && Array.isArray(t.w) && t.w.length > 1 && t.w.slice(0, 2).every(Number.isFinite)) { const b = Math.min(1, Math.max(0, t.w[0])), c = Math.min(1 - b, Math.max(0, t.w[1])); return { ex: t.ex.slice(0, 20), s: t.s === 1 || t.s === -1 ? t.s : 0, m: t.m === 1 ? 1 : 0, f: t.f, n: t.n, w: [round4(b), round4(c)], a: t.a.slice(0, 3).map(round4), ...(t.b === 1 ? { b: 1 } : {}) }; }
  return three(t.c) ? { c: t.c.slice(0, 3).map(round4) } : {};
};

const facesOf = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3, corners = (g, f) => [0, 1, 2].map((k) => (g.index ? g.index.array[f * 3 + k] : f * 3 + k)), blend = (A, { tri, w }) => { const o = V(); tri.forEach((i, k) => { o.x += A.getX(i) * w[k]; o.y += A.getY(i) * w[k]; o.z += A.getZ(i) * w[k]; }); return o; };
/** What is kept of a place that was hit: the triangle and where in it, and whether it was hit from behind (`look`: the way the line went). */
export const keptOn = (mesh, face, point, look = null) => {
  const g = mesh.geometry, p = mesh.worldToLocal(point.clone()), tri = corners(g, face), T = tri.map((i) => V().fromBufferAttribute(g.attributes.position, i)), b = THREE.Triangle.getBarycoord(p, ...T, V()) || V(1, 0, 0); let back = false;
  if (look) { const flat = THREE.Triangle.getNormal(...T, V()); if (flat.dot(look.clone().transformDirection(mesh.matrixWorld.clone().invert())) > 0) flat.negate(); back = blend(g.attributes.normal, { tri, w: b.toArray() }).dot(flat) < 0; }
  return { f: face, n: facesOf(g), w: [b.y, b.z], a: p.toArray(), ...(back ? { b: 1 } : {}) };
};
const nearest = (g, p, out = null) => {
  const P = g.attributes.position, t = new THREE.Triangle(), q = V(), n = V(), b = V(); let best = null, near = 1e9;
  for (let f = 0; f < facesOf(g); f += 1) { const tri = corners(g, f); t.a.fromBufferAttribute(P, tri[0]); t.b.fromBufferAttribute(P, tri[1]); t.c.fromBufferAttribute(P, tri[2]); if (out && t.getNormal(n).dot(out) < .05) continue; t.closestPointToPoint(p, q); const d = q.distanceToSquared(p); if (d >= near || !t.getBarycoord(q, b)) continue; near = d; best = { tri, w: b.toArray() }; }
  return best || (out ? nearest(g, p) : { tri: corners(g, 0), w: [1, 0, 0] });
};
// The same place on the other side of a tube that swings: its rings are numbered the same way all along it.
const across = (g, at) => { const A = g.attributes.along, { rows, sides } = g.userData; let t = 0, v = 0; at.tri.forEach((i, k) => { t += A.getX(i) * at.w[k]; v += A.getY(i) * at.w[k]; }); v = (((.5 - v) % 1) + 1) % 1; const r = Math.min(rows - 1, Math.floor(t * rows)), s = Math.min(sides - 1, Math.floor(v * sides)), x = t * rows - r, y = v * sides - s, a = r * (sides + 1) + s, b = a + sides + 1; return x + y <= 1 ? { tri: [a, a + 1, b], w: [1 - x - y, y, x] } : { tri: [a + 1, b + 1, b], w: [1 - x, x + y - 1, 1 - y] }; };
const under = (p, to) => p.mesh[to.m] || p.mesh[0], wing = (p) => p.r.kind === "bat" || p.r.kind === "feather";
/** Whether a place on a part that there is one of lies on the person's left half of it. */
export const leftOn = (p, to) => to.a[wing(p) ? 2 : 0] >= 0;
/** A seat on a part: { hold, out, body }, a place that goes with it, upright as the body is at rest. `turned`: the same place on its other side. */
export const seatOn = (p, to, turned = false) => {
  const mesh = under(p, to), g = mesh.geometry, tri = to.n === facesOf(g) && to.f < to.n ? corners(g, to.f) : null; let at = tri ? { tri, w: [1 - to.w[0] - to.w[1], ...to.w] } : nearest(g, V(turned && p.swing ? -to.a[0] : to.a[0], to.a[1], to.a[2]));
  const own = p.side && (p.r.kind === "drawn" || mesh.scale.x < 0 || mesh.scale.z < 0);   // (its two are the same shape, or one is the other in a mirror)
  if (turned && !own) { if (p.swing) { if (tri) at = across(g, at); } else { const c = wing(p) ? "z" : "x", q = blend(g.attributes.position, at), n = blend(g.attributes.normal, at); q[c] *= -1; n[c] *= -1; at = nearest(g, q, n); } }
  const hold = new THREE.Group(), sign = mesh.scale, size = p.hinge.scale.x || 1; hold.scale.setScalar(1 / size); p.hinge.add(hold); const first = new THREE.Quaternion(), now = new THREE.Quaternion(), M = new THREE.Matrix4();
  // (what swings has no turn of its own: the seat turns as the tube does where it is)
  const way = (q) => { const P = g.attributes.position, ring = g.userData.sides + 1, i = at.tri[0], d = V().fromBufferAttribute(P, i + ring < P.count ? i + ring : i).sub(V().fromBufferAttribute(P, i + ring < P.count ? i : i - ring)), n = blend(g.attributes.normal, at).normalize(); d.addScaledVector(n, -d.dot(n)); if (d.lengthSq() < 1e-12) return q; d.normalize(); return q.setFromRotationMatrix(M.makeBasis(d, V().crossVectors(n, d), n)); };
  const set = () => { hold.position.copy(blend(g.attributes.position, at)).multiply(sign); if (p.swing) hold.quaternion.copy(way(now)).multiply(first); };
  if (p.swing) way(first).invert(); else hold.quaternion.copy(p.home).invert(); set(); const out = blend(g.attributes.normal, at).multiply(sign).normalize(); if (to.b && !p.swing) out.negate(); if (!p.swing) out.applyQuaternion(p.home); if (!(out.lengthSq() > .5)) out.set(0, 1, 0);
  const seat = { hold, out: out.toArray(), set, body: p.body && V(...p.body).add(hold.position.clone().multiplyScalar(size).applyQuaternion(p.swing ? new THREE.Quaternion() : p.home)).toArray(), free() { hold.removeFromParent(); p.seats = p.seats?.filter((s) => s !== seat); } }; (p.seats ||= []).push(seat); return seat;
};

/** The round ends of what was taken off somebody (pieces.js), for what stands there: kept with `person.off`. */
export const keepEnds = (person, caps, boneOf) => { person.off.ends = caps.map((c) => ({ mid: c.mid.toArray(), n: c.n.toArray(), at: Float32Array.from(c.pos), bones: c.from.map(boneOf), ix: c.ix, wide: c.wide })); };
const outOf = (e, i) => V(e.at[i * 3], e.at[i * 3 + 1], e.at[i * 3 + 2]).sub(V(...e.mid)).addScaledVector(V(...e.n), e.wide * .8).normalize();
/** A round end as skin for what is set deep in it (real.js skinNear, which asks every third corner). */
export const endSkin = (e) => e.skin ||= { pos: Float32Array.from(e.bones.flatMap((_, i) => [0, 1, 2].flatMap(() => [...e.at.slice(i * 3, i * 3 + 3)]))), nor: Float32Array.from(e.bones.flatMap((_, i) => { const o = outOf(e, i).toArray(); return [...o, ...o, ...o]; })) };
/** The place on a round end for something that stood, or would stand, where nothing is now; `exact`: that very point of it, or null where no end is near. */
export const endFor = (person, point, exact = false) => {
  const ends = person.off?.ends; if (!ends?.length) return null; const p = V(...point), far = (e) => p.distanceTo(V(...e.mid)) - e.wide, e = ends.reduce((a, b) => (far(b) < far(a) ? b : a)), n = V(...e.n), q = V(); let best = 0, near = 1e9;
  for (let i = 0; i < e.bones.length; i += 1) { q.set(e.at[i * 3], e.at[i * 3 + 1], e.at[i * 3 + 2]).sub(p); const up = exact ? 0 : q.dot(n), d = q.lengthSq() - .96 * up * up; if (d < near) { near = d; best = i; } }   // (what was out to one side stays to that side)
  if (exact && near > .0016) return null; const at = V(e.at[best * 3], e.at[best * 3 + 1], e.at[best * 3 + 2]), bone = e.bones[best], h = person.rest[bone].head, out = outOf(e, best);
  return { bone, right: at.x < -1e-4, at: [0, 1, 2].map((c) => at.getComponent(c) - h[c] - out.getComponent(c) * .006), out: out.toArray(), low: false, end: e };
};
/** The nearest corner of the bare skin to a point of the body at rest: { mesh, v }. */
export const skinBy = (person, point) => { let best = { mesh: "body", v: 0 }, near = 1e9; if (point) for (const mesh of ["body", "head"]) { const P = person[mesh]?.geometry?.attributes.position.array, gone = person.off?.[mesh]; if (P) for (let v = 0; v < P.length / 3; v += 1) { if (gone?.[v]) continue; const d = (P[v * 3] - point[0]) ** 2 + (P[v * 3 + 1] - point[1]) ** 2 + (P[v * 3 + 2] - point[2]) ** 2; if (d < near) { near = d; best = { mesh, v }; } } } return best; };
/** What can't carry `id`: itself and whatever stands on it, however far up, among the parts (`extras`) and limbs (`on`) of one person. */
export const restingOn = (id, extras = [], on = []) => { const all = [...extras, ...on], out = new Set([id]); for (let more = true; more;) { more = false; for (const r of all) if (!out.has(r.id) && (out.has(r.to?.ex) || out.has(r.to?.on))) { out.add(r.id); more = true; } } return out; };

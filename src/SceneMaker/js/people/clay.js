// Somebody's skin as it can be got hold of: where every point of it is in the room now, what a line into the room meets, and moving some of it (sculpt.js), with
// everything that is worn over it following at once. One for each person, made when it is first asked for (person.clay).
//   clay.hit(ray) -> { point, far, from: [a, b, c], out } or null      clay.under(hit, size) -> { ids, w }
//   clay.touch(brush, took, how) / clay.put(took, D) / clay.pull(took, start, by)   -> true while nothing was stopped at FAR
//   clay.corner(hit) -> { mesh: "body" | "head", v }, the nearest corner that is drawn, which is what everything that stands on them is kept by
import { normals } from "./figure.js"; import { BRUSHES, FAR, bothSides, facing, finder, knit, lists, under, unpackSculpt } from "./sculpt.js";

/** His body isn't there where his underwear always is. The trunks stand in for it, so that he can be shaped there as anywhere else. */
export const patchOf = (data, worn, tie, bones) => {
  const near = finder(data.pos), P = worn.pos, m = P.length / 3, bare = new Uint8Array(m); for (let i = 0; i < m; i += 1) { let any = false; near(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], .022, () => { any = true; }); if (!any) bare[i] = 1; }
  const at = new Map(), pts = [], tri = [], own = (i) => { let k = at.get(i); if (k === undefined) { at.set(i, k = pts.length); pts.push(i); } return k; };
  for (let t = 0; t < worn.I.length; t += 3) { const c = [0, 1, 2].map((k) => worn.V[worn.I[t + k]]); if (c.some((i) => bare[i])) tri.push(...c.map(own)); }
  if (!pts.length) return null; const take = (A, k) => { const o = new A.constructor(pts.length * k); pts.forEach((i, j) => { for (let c = 0; c < k; c += 1) o[j * k + c] = A[i * k + c]; }); return o; };
  return { pts, tri, pos: Float32Array.from(take(P, 3)), si: take(bones.I, 4), sw: take(bones.W, 4), tie, of: worn };
};
const join = (T, a, b) => { const o = new T(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
/** His body at rest with that patch after it, as far as cloth asks when it is tied to it (Tie, figure.js). */
export const withPatch = (figure, patch) => {
  const { data } = figure, own = normals(patch.pos, Uint32Array.from(patch.tri), new Float32Array(patch.pos.length));
  return { data: { pos: join(Float32Array, data.pos, patch.pos), joints: data.joints, meta: data.meta }, restNor: join(Float32Array, figure.restNor ??= normals(data.pos, figure.tri, new Float32Array(data.pos.length)), own), tri: figure.tri };
};

export class Clay {
  constructor(person) {
    const f = person.figure, d = f.data, patch = person.patch; this.person = person; this.n = f.n; this.patch = patch;
    const g = d.clay ??= (() => { const pos = patch ? join(Float32Array, d.pos, patch.pos) : Float32Array.from(d.pos), tri = patch ? join(Uint32Array, f.tri, patch.tri.map((i) => i + f.n)) : f.tri, corners = (V) => { const l = []; V.forEach((p, c) => l.push(p, c)); return lists(f.n, l); }; return { net: knit(pos, tri, f.n), si: patch ? join(Uint8Array, d.si, patch.si) : d.si, sw: patch ? join(Uint8Array, d.sw, patch.sw) : d.sw, corners: { head: corners(d.headV), body: corners(d.bodyV), lashes: corners(d.lashV) } }; })();
    Object.assign(this, g); this.all = this.net.n; this.pos = new Float32Array(this.all * 3); this.nor = new Float32Array(this.all * 3); this.room = new Float32Array(this.all * 3); this.now = null; this.M = null; this.tri = this.net.tri; this.size = 1;
  }
  get off() { return this.person.figure.sculpt; }
  /** The skin at rest, as the person's body has it now. */
  _rest() {
    const f = this.person.figure, now = `${this.person.version}`; if (this.now === now && this.had === f.sculpt) return false; this.now = now; this.had = f.sculpt; this.pos.set(f.pos); this.nor.set(f.nor);
    if (this.patch) { const { pts, tie, of, pos } = this.patch, n = this.n, plain = f.sculpt ? f.move.map((v, i) => v - f.sculpt[i]) : f.move, to = new Float32Array(of.pos.length), ids = []; tie.move({ move: plain }, of.pos, to); pts.forEach((i, k) => { for (let c = 0; c < 3; c += 1) this.pos[(n + k) * 3 + c] = to[i * 3 + c] + (f.sculpt ? f.sculpt[(n + k) * 3 + c] : 0); ids.push(n + k); }); void pos; facing(this.net, this.pos, ids, this.nor); }
    return true;
  }
  /** And where that is in the room, as they stand: bent just as the picture bends it (skeleton.js). */
  look() {
    const { bones, boneInverses } = this._bones(), fresh = this._rest(), m = new Float64Array(bones.length * 20); let moved = fresh || !this.M;
    bones.forEach((b, i) => {
      const a = b.matrixWorld.elements, c = boneInverses[i].elements, o = i * 20; for (let x = 0; x < 4; x += 1) for (let y = 0; y < 3; y += 1) m[o + x * 3 + y] = a[y] * c[x * 4] + a[y + 4] * c[x * 4 + 1] + a[y + 8] * c[x * 4 + 2] + a[y + 12] * c[x * 4 + 3];
      const [r00, r10, r20, r01, r11, r21, r02, r12, r22, tx, ty, tz] = m.subarray(o, o + 12), t = r00 + r11 + r22; let x, y, z, w; if (t > 0) { const s = .5 / Math.sqrt(t + 1); w = .25 / s; x = (r21 - r12) * s; y = (r02 - r20) * s; z = (r10 - r01) * s; } else if (r00 > r11 && r00 > r22) { const s = 2 * Math.sqrt(1 + r00 - r11 - r22); w = (r21 - r12) / s; x = .25 * s; y = (r01 + r10) / s; z = (r02 + r20) / s; } else if (r11 > r22) { const s = 2 * Math.sqrt(1 + r11 - r00 - r22); w = (r02 - r20) / s; x = (r01 + r10) / s; y = .25 * s; z = (r12 + r21) / s; } else { const s = 2 * Math.sqrt(1 + r22 - r00 - r11); w = (r10 - r01) / s; x = (r02 + r20) / s; y = (r12 + r21) / s; z = .25 * s; }
      m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = w; m[o + 16] = .5 * (w * tx + ty * z - tz * y); m[o + 17] = .5 * (w * ty + tz * x - tx * z); m[o + 18] = .5 * (w * tz + tx * y - ty * x); m[o + 19] = -.5 * (tx * x + ty * y + tz * z);
    });
    if (!moved) for (let i = 0; i < m.length; i += 1) if (Math.abs(m[i] - this.M[i]) > 1e-6) { moved = true; break; } if (!moved) return this; this.M = m; for (let i = 0; i < this.all; i += 1) this._place(i); return this;
  }
  _bones() { this.person.root.updateMatrixWorld(true); return this.person.skeleton; }
  /** How one point is turned and moved: fills `this.B` (three by three, then where nothing goes). */
  _bend(i) {
    const { M, si, sw } = this, B = (this.B ||= new Float64Array(12)); B.fill(0); let x = 0, y = 0, z = 0, w = 0, a = 0, b = 0, c = 0, d = 0; const o0 = si[i * 4] * 20; for (let e = 0; e < 4; e += 1) { const v = sw[i * 4 + e] / 255; if (!v) continue; const o = si[i * 4 + e] * 20, s = M[o + 12] * M[o0 + 12] + M[o + 13] * M[o0 + 13] + M[o + 14] * M[o0 + 14] + M[o + 15] * M[o0 + 15] < 0 ? -v : v; for (let k = 0; k < 12; k += 1) B[k] += M[o + k] * v * .28; x += M[o + 12] * s; y += M[o + 13] * s; z += M[o + 14] * s; w += M[o + 15] * s; a += M[o + 16] * s; b += M[o + 17] * s; c += M[o + 18] * s; d += M[o + 19] * s; }
    const l = 1 / (Math.hypot(x, y, z, w) || 1); x *= l; y *= l; z *= l; w *= l; a *= l; b *= l; c *= l; d *= l; const k = .72;
    B[0] += k * (1 - 2 * (y * y + z * z)); B[1] += k * 2 * (x * y + w * z); B[2] += k * 2 * (x * z - w * y); B[3] += k * 2 * (x * y - w * z); B[4] += k * (1 - 2 * (x * x + z * z)); B[5] += k * 2 * (y * z + w * x); B[6] += k * 2 * (x * z + w * y); B[7] += k * 2 * (y * z - w * x); B[8] += k * (1 - 2 * (x * x + y * y));
    B[9] += k * 2 * (w * a - d * x + y * c - z * b); B[10] += k * 2 * (w * b - d * y + z * a - x * c); B[11] += k * 2 * (w * c - d * z + x * b - y * a); return B;
  }
  _place(i) { const B = this._bend(i), { pos, room } = this, x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; room[i * 3] = B[0] * x + B[3] * y + B[6] * z + B[9]; room[i * 3 + 1] = B[1] * x + B[4] * y + B[7] * z + B[10]; room[i * 3 + 2] = B[2] * x + B[5] * y + B[8] * z + B[11]; }
  /** Which way a point of it faces in the room. */
  out(i) { const B = this._bend(i), [x, y, z] = this.nor.subarray(i * 3, i * 3 + 3), v = [0, 1, 2].map((c) => B[c] * x + B[c + 3] * y + B[c + 6] * z), l = Math.hypot(...v) || 1; return v.map((q) => q / l); }
  /** The parts that were taken off are not there to be pressed. */
  _gone() { const { off, figure } = this.person; if (!off) return null; const g = new Uint8Array(this.all), d = figure.data; for (const [k, V] of [["body", d.bodyV], ["head", d.headV]]) if (off[k]) V.forEach((p, c) => { if (off[k][c]) g[p] = 1; }); return g; }
  hit({ origin: o, direction: d }) {
    this.look(); const { room: P, tri } = this, gone = this._gone(); let far = 1e9, best = -1;
    for (let t = 0; t < tri.length; t += 3) {   // (only what faces him)
      const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3, ex = P[b] - P[a], ey = P[b + 1] - P[a + 1], ez = P[b + 2] - P[a + 2], fx = P[c] - P[a], fy = P[c + 1] - P[a + 1], fz = P[c + 2] - P[a + 2], px = d.y * fz - d.z * fy, py = d.z * fx - d.x * fz, pz = d.x * fy - d.y * fx, det = ex * px + ey * py + ez * pz; if (det < 1e-12) continue;
      const sx = o.x - P[a], sy = o.y - P[a + 1], sz = o.z - P[a + 2], u = sx * px + sy * py + sz * pz; if (u < 0 || u > det) continue; const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, v = d.x * qx + d.y * qy + d.z * qz; if (v < 0 || u + v > det) continue; const s = (fx * qx + fy * qy + fz * qz) / det; if (s > 1e-3 && s < far && !(gone && gone[tri[t]])) { far = s; best = t; }
    }
    if (best < 0) return null; const from = [tri[best], tri[best + 1], tri[best + 2]], n = [0, 0, 0]; for (const i of from) this.out(i).forEach((v, c) => { n[c] += v; }); const l = Math.hypot(...n) || 1; return { far, from, point: [o.x + d.x * far, o.y + d.y * far, o.z + d.z * far], out: n.map((v) => v / l) };
  }
  under(hit, size) { return under(this.net, this.room, hit.point, hit.from, size); }
  corner({ from, point }) {
    const P = this.room, near = (l) => l.reduce((a, b) => (dist(b) < dist(a) ? b : a)), dist = (i) => Math.hypot(P[i * 3] - point[0], P[i * 3 + 1] - point[1], P[i * 3 + 2] - point[2]); let own = from.filter((i) => i < this.n && !this.net.ride[i]); if (!own.length) { let best = 0, far = 9; for (let i = 0; i < this.n; i += 1) { const q = dist(i); if (q < far && !this.net.ride[i]) { far = q; best = i; } } own = [best]; }
    const i = near(own); for (const mesh of ["body", "head"]) { const { start, of } = this.corners[mesh]; if (start[i + 1] > start[i]) return { mesh, v: of[start[i]] }; } return { mesh: "body", v: 0 };
  }
  /** One touch of a brush. */
  touch(key, took, { both, ...how }) { this._rest(); let D = BRUSHES[key](this.net, this.pos, this.nor, took, how), ids = took.ids; if (both) ({ ids, D } = bothSides(this.net, took, D)); return this._move(ids, D); }
  /** Pulled by hand: from where they were (`start`, a copy of `off`, or null) by a step in the room, which each point takes in its own way round. */
  pull(took, start, by, much, both) {
    let { ids } = took, D = new Float32Array(ids.length * 3); ids.forEach((i, k) => { const [a, b, c, d, e, f, g, h, j] = this._bend(i), w = took.w[k] * much, A = e * j - f * h, B = f * g - d * j, C = d * h - e * g, det = a * A + b * B + c * C || 1, [x, y, z] = by; D[k * 3] = w * (A * x + B * y + C * z) / det; D[k * 3 + 1] = w * ((c * h - b * j) * x + (a * j - c * g) * y + (b * g - a * h) * z) / det; D[k * 3 + 2] = w * ((b * f - c * e) * x + (c * d - a * f) * y + (a * e - b * d) * z) / det; });
    if (both) ({ ids, D } = bothSides(this.net, took, D)); const { off } = this; ids.forEach((i, k) => { for (let c = 0; c < 3; c += 1) D[k * 3 + c] += ((start ? start[i * 3 + c] : 0) - (off ? off[i * 3 + c] : 0)) * this.size; }); return this._move(ids, D);
  }
  /** As it was before (`start`), for a stroke that is let go of half way. */
  put(start) { const { off, all } = this; if (!off) return; const ids = [], D = []; for (let i = 0; i < all; i += 1) { const d = [0, 1, 2].map((c) => (start ? start[i * 3 + c] : 0) - off[i * 3 + c]); if (d.some(Boolean)) { ids.push(i); D.push(...d.map((v) => v * this.size)); } } if (ids.length) this._move(ids, D, true); }
  _move(ids, D, plain = false) {
    const { pos, nor, net, all, size } = this, off = this._mine(); let free = true; const mark = new Uint8Array(all), ring = [], add = (i, x, y, z) => { const d = [x, y, z]; for (let c = 0; c < 3; c += 1) { const o = i * 3 + c, was = off[o]; let v = was + d[c] / size; if (!Number.isFinite(v)) v = was; if (Math.abs(v) > FAR) { v = Math.sign(v) * FAR; free = false; } off[o] = v; const by = off[o] - was; pos[o] += by * size; this._moved(i, o, by); } };
    ids.forEach((i, k) => { mark[i] = 1; add(i, D[k * 3], D[k * 3 + 1], D[k * 3 + 2]); }); const moved = [...ids]; if (!plain) for (const r of net.riders) { if (!r.on.some((i) => mark[i] === 1)) continue; const to = [0, 0, 0]; r.on.forEach((i, k) => { for (let c = 0; c < 3; c += 1) to[c] += off[i * 3 + c] * r.w[k]; }); add(r.i, ...to.map((v, c) => (v - off[r.i * 3 + c]) * size)); mark[r.i] = 2; moved.push(r.i); }
    for (const i of moved) mark[i] = 3; for (const i of moved) { ring.push(i); for (let j = net.near.start[i]; j < net.near.start[i + 1]; j += 1) { const o = net.near.of[j]; if (!mark[o]) { mark[o] = 1; ring.push(o); } } }
    facing(net, pos, ring, nor); if (this.M) for (const i of moved) this._place(i); this._draw(moved, ring); return free;
  }
  _mine() { return this.had = this.person.figure.sculpt ||= new Float32Array(this.all * 3); }
  _moved(i, o, by) { if (i < this.n) { const f = this.person.figure; f.move[o] += by; f.pos[o] += by; } }
  _draw(moved, ring) { const { person, nor, n } = this, f = person.figure; for (const i of ring) if (i < n) for (let c = i * 3; c < i * 3 + 3; c += 1) f.nor[c] = nor[c]; person.shaped(moved, ring, this.corners); }
}

/** A limb that was put on somebody (pieces.js): the same skin as the one it is a copy of, with what was done to this copy alone on top (`off`, kept as the sculpt of its record). */
export class LimbClay extends Clay {
  constructor(limb, off) {
    const { from } = limb; super(from); this.limb = limb; this.mine = off; this.size = limb.r.size; const names = from.figure.data.meta.bones, at = new Map(limb.list.map((n, i) => [n, i])), hang = Math.max(0, limb.list.indexOf(limb.root)), to = names.map((n) => at.get(n) ?? hang); this.si = Uint8Array.from(this.si, (i) => to[i]);
    const has = this.has = new Uint8Array(this.all), V = { body: from.figure.data.bodyV, head: from.figure.data.headV }; this.cuts = limb.meshes.filter((m) => m.userData.cut).map((m) => ({ g: m.geometry, V: V[m.userData.cut.mesh], pts: m.userData.cut.pts })); for (const { V: v, pts } of this.cuts) for (const [a, b] of pts) has[v[a]] = has[v[b]] = 1; const tri = []; for (let t = 0; t < this.net.tri.length; t += 3) { const c = [0, 1, 2].map((k) => this.net.tri[t + k]); if (c.every((i) => has[i])) tri.push(...c); } this.tri = tri;
  }
  get off() { return this.mine; }
  _rest() { const real = this.person.clay; real._rest(); const now = `${this.person.version}/${this.person.nudged || 0}`; if (this.now === now) return false; this.now = now; const { size, mine: S } = this, { base } = this.limb; for (let i = 0; i < this.pos.length; i += 1) this.pos[i] = base[i % 3] + (real.pos[i] + (S ? S[i] : 0) - base[i % 3]) * size; if (S) facing(this.net, this.pos, Array.from({ length: this.all }, (_, i) => i), this.nor); else this.nor.set(real.nor); return true; }
  _bones() { this.limb.group.updateWorldMatrix(true, true); return this.limb.skeleton; }
  _gone() { return null; }
  _mine() { return this.mine ||= new Float32Array(this.all * 3); }
  _moved() {}
  _draw() { const { pos, nor } = this; for (const { g, V, pts } of this.cuts) { const P = g.attributes.position, N = g.attributes.normal; pts.forEach(([a, b, t], i) => { for (let c = 0; c < 3; c += 1) { const x = V[a] * 3 + c, y = V[b] * 3 + c; P.array[i * 3 + c] = pos[x] * (1 - t) + pos[y] * t; N.array[i * 3 + c] = nor[x] * (1 - t) + nor[y] * t; } }); P.needsUpdate = N.needsUpdate = true; } }
  _move(ids, D, plain) { if (plain) return super._move(ids, D, plain); const keep = [], E = []; ids.forEach((i, k) => { if (this.has[i]) { keep.push(i); E.push(D[k * 3], D[k * 3 + 1], D[k * 3 + 2]); } }); return super._move(keep, E); }   // (the other hand of whoever it is a copy of is not part of it)
  /** The skin it is cut from, with what was done to it: what pieces.js makes it of. */
  static skin(from, text) {
    const all = from.clay.all, off = unpackSculpt(text, from.figure.n, all); if (!off) return null; const f = from.figure, pos = Float32Array.from(f.pos, (v, i) => v + off[i]), nor = f.nor.slice(), net = from.clay.net, wide = new Float32Array(all * 3); from.clay._rest(); wide.set(from.clay.pos); wide.set(pos); const N = new Float32Array(all * 3); N.set(nor); facing(net, wide, Array.from({ length: all }, (_, i) => i), N); return { off, pos: wide, nor: N };
  }
}

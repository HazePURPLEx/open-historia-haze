// One person's body: the sliders moved into one shape, once, whenever they change. Then plain skinning.
import { shapesOf } from "./names.js";

/** Smooth outward direction at every point, from the triangles round it. */
export const normals = (pos, tri, out, more) => {
  out.fill(0); gather(pos, tri, out, null);
  if (more) { const bare = new Uint8Array(out.length / 3); for (let i = 0; i < bare.length; i++) bare[i] = out[i * 3] || out[i * 3 + 1] || out[i * 3 + 2] ? 0 : 1; gather(pos, more, out, bare); }
  for (let i = 0; i < out.length; i += 3) { const l = Math.hypot(out[i], out[i + 1], out[i + 2]); if (l > 1e-20) { out[i] /= l; out[i + 1] /= l; out[i + 2] /= l; } else { out[i] = out[i + 1] = 0; out[i + 2] = 1; } }
  return out;
};
/** Adds up the directions of the triangles round each point; with `only`, just for the points marked in it. */
const gather = (pos, tri, out, only) => {
  for (let i = 0; i < tri.length; i += 3) {
    const a = tri[i] * 3, b = tri[i + 1] * 3, c = tri[i + 2] * 3;
    const ax = pos[a], ay = pos[a + 1], az = pos[a + 2], ux = pos[b] - ax, uy = pos[b + 1] - ay, uz = pos[b + 2] - az, vx = pos[c] - ax, vy = pos[c + 1] - ay, vz = pos[c + 2] - az;
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    if (!only || only[tri[i]]) { out[a] += x; out[a + 1] += y; out[a + 2] += z; }
    if (!only || only[tri[i + 1]]) { out[b] += x; out[b + 1] += y; out[b + 2] += z; }
    if (!only || only[tri[i + 2]]) { out[c] += x; out[c + 1] += y; out[c + 2] += z; }
  }
};
/** Triangles over drawn corners -> triangles over points. */
export const onPoints = (tri, V) => { const o = new Uint32Array(tri.length); for (let i = 0; i < o.length; i++) o[i] = V[tri[i]]; return o; };
/** Values at points -> values at drawn corners. */
export const spread = (from, V, k, to) => { for (let i = 0; i < V.length; i++) for (let c = 0, a = i * k, b = V[i] * k; c < k; c++) to[a + c] = from[b + c]; return to; };

export class Figure {
  constructor(data) {
    this.data = data; const m = this.meta = data.meta;
    this.n = data.pos.length / 3;
    this.pos = new Float32Array(data.pos); this.move = new Float32Array(data.pos.length); this.nor = new Float32Array(data.pos.length);
    const parts = [onPoints(data.headI, data.headV), onPoints(data.bodyI, data.bodyV), onPoints(data.lashI, data.lashV)];
    this.tri = new Uint32Array(parts.reduce((a, t) => a + t.length, 0)); parts.reduce((at, t) => (this.tri.set(t, at), at + t.length), 0);
    this.joints = new Float32Array(data.joints); this.k = new Float32Array(m.ends.length);
    this.shapes = shapesOf(m.who); this.radii = m.radii.slice(); this.girth = {};
    this.set({});
  }
  /** Points that are never drawn (under the underwear) have no triangles; which way is out there comes with the file. */
  guided(nor) { const { guide, guideN } = this.data; if (guide) for (let i = 0; i < guide.length; i++) for (let c = 0; c < 3; c++) nor[guide[i] * 3 + c] = guideN[i * 3 + c] / 127; return nor; }
  /** The feet in shoes with a heel: turned by `angle` about the ankle, the toes left flat (tools/scene-maker-clothes/shoes.py does the very same sum). [points, how far each goes] */
  heeled(angle) {
    if (!angle) return null; if (this.heels?.angle === angle) return this.heels; const P = this.data.pos, B = this.meta.bones, J = this.data.joints, at = (n) => B.indexOf(n) * 6, a = at("foot.L"), b = at("toe.L"), ay = J[a + 1], az = J[a + 2], by = J[b + 1] - ay, bz = J[b + 2] - az, c = Math.cos(angle), s = Math.sin(angle), dy = c * by - s * bz - by, dz = s * by + c * bz - bz, soft = (v) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); }, ids = [], go = [];
    for (let i = 0; i < this.n; i++) { const y = P[i * 3 + 1] - ay, z = P[i * 3 + 2] - az, w = 1 - soft((y + .005) / .05); if (w <= 0) continue; const t = soft((z - bz + .022) / .044); ids.push(i); go.push(w * ((1 - t) * (c * y - s * z - y) + t * dy), w * ((1 - t) * (s * y + c * z - z) + t * dz)); }
    return this.heels = { angle, ids, go };
  }
  /** k: how far each end of each slider is pulled. Height is last: found so that the crown is just as high as asked. */
  set(shape) {
    const { data, meta, k, move, n } = this, want = {};
    for (const s of this.shapes) { const v = Math.min(s.max, Math.max(s.min, shape[s.key] ?? s.default)); want[s.key] = v; }
    move.fill(0);
    const add = (e, c) => {
      const d = data[`m${e}d`], ix = data[`m${e}i`], q = c * 1e-4;
      if (ix) for (let i = 0, j = 0; i < ix.length; i++, j += 3) { const p = ix[i] * 3; move[p] += d[j] * q; move[p + 1] += d[j + 1] * q; move[p + 2] += d[j + 2] * q; }
      else for (let i = 0; i < move.length; i++) move[i] += d[i] * q;
    };
    const height = this.shapes.find((s) => s.key === "height");
    meta.ends.forEach((e, i) => { k[i] = 0; if (e.k === "height") return; const c = e.always ? 1 : e.face ? Number(e.face === this.face) : Math.max(0, (want[e.k] - (e.from || 0)) * e.s / (e.per || 1)); if (c) add(i, k[i] = c); });
    const tall = (a) => a[meta.crown * 3 + 1] - a[meta.sole * 3 + 1];
    const miss = want.height / 100 - (tall(data.pos) + tall(move)), e = meta.ends.findIndex((x) => x.k === "height" && x.s === (miss < 0 ? -1 : 1));
    const d = data[`m${e}d`], per = (d[meta.crown * 3 + 1] - d[meta.sole * 3 + 1]) * 1e-4;
    if (Math.abs(miss) > 5e-4) add(e, k[e] = miss / per);
    const drop = (this.lift || 0) - (data.pos[meta.sole * 3 + 1] + move[meta.sole * 3 + 1]);
    for (let i = 0; i < n; i++) move[i * 3 + 1] += drop;
    if (this.sculpt) for (let i = 0; i < move.length; i++) move[i] += this.sculpt[i];   // (shaped by hand: sculpt.js. How tall they are, and their bones, are the body's own)
    for (let i = 0; i < move.length; i++) this.pos[i] = data.pos[i] + move[i];
    const up = this.heeled(this.heel); if (up) up.ids.forEach((i, k) => { this.pos[i * 3 + 1] += up.go[k * 2]; this.pos[i * 3 + 2] += up.go[k * 2 + 1]; });
    this.drop = drop; this.height = want.height / 100;
    // bones
    const J = this.joints, je = data.jointEnds, nj = J.length; J.set(data.joints);
    for (let i = 0; i < k.length; i++) if (k[i]) for (let j = 0, o = i * nj; j < nj; j++) J[j] += je[o + j] * k[i];
    for (let j = 1; j < nj; j += 3) J[j] += drop;
    const mix = (base, ends) => { let v = base; for (let i = 0; i < k.length; i++) if (k[i]) v += ends(i) * k[i]; return v; };
    const hs = this.height / meta.height, dense = (i) => meta.ends[i].k === "height";
    this.radii = meta.radii.map((r, b) => mix(r, (i) => dense(i) ? 0 : meta.radiiEnds[i][b]) * hs);
    this.girth = Object.fromEntries(Object.entries(meta.girth).map(([b, g], bi) => [b, g.map((r, c) => mix(r, (i) => dense(i) ? 0 : meta.girthEnds[i][bi][c]) * hs)]));
    this.shape = shape; const h = J.subarray(meta.bones.indexOf("head") * 6, meta.bones.indexOf("head") * 6 + 3);
    const at = (l) => l.at.map((v, c) => mix(v, (i) => l.ends[i][c]) + (c === 1 ? drop : 0) - h[c]);
    this.mouth = Object.fromEntries(Object.entries(meta.land).map(([n, l]) => [n, at(l)]));
    this.eyes = { left: at(meta.eyes.left), right: at(meta.eyes.right) };
    this.eyeSize = { left: mix(meta.eyes.left.r, (i) => meta.eyes.left.ends[i][3]), right: mix(meta.eyes.right.r, (i) => meta.eyes.right.ends[i][3]) };
    normals(this.pos, this.tri, this.nor); this.guided(this.nor);
    this.want = want; this.own = { mouth: this.mouth, eyes: this.eyes, eyeSize: this.eyeSize, head: h.slice() }; this.ride();
  }
  /** The eyes, and the places of the face that things are put on or that meet somebody, go with the skin round them where that was shaped by hand. */
  ride() {
    const { sculpt: S, pos, n } = this, { mouth, eyes, eyeSize, head } = this.own; if (!S) return; const by = (at, r) => { const [x, y, z] = [0, 1, 2].map((c) => at[c] + head[c]), l = []; let far = 0; for (let i = 0; i < n; i++) { const d = (pos[i * 3] - S[i * 3] - x) ** 2 + (pos[i * 3 + 1] - S[i * 3 + 1] - y) ** 2 + (pos[i * 3 + 2] - S[i * 3 + 2] - z) ** 2; if (d < r * r) l.push([i, d]); else far = 1; } void far; if (!l.length) return null; let sx = 0, sy = 0, sz = 0, w = 0, was = 0, now = 0; for (const [i, d] of l) { const k = 1 / (d + 1e-5); sx += S[i * 3] * k; sy += S[i * 3 + 1] * k; sz += S[i * 3 + 2] * k; w += k; } sx /= w; sy /= w; sz /= w; for (const [i, d] of l) { was += Math.sqrt(d); now += Math.hypot(pos[i * 3] - x - sx, pos[i * 3 + 1] - y - sy, pos[i * 3 + 2] - z - sz); } return { to: [at[0] + sx, at[1] + sy, at[2] + sz], size: was ? now / was : 1 }; };
    this.mouth = Object.fromEntries(Object.entries(mouth).map(([k, at]) => [k, by(at, .02)?.to ?? at])); const e = { left: by(eyes.left, .021), right: by(eyes.right, .021) };
    this.eyes = { left: e.left?.to ?? eyes.left, right: e.right?.to ?? eyes.right }; this.eyeSize = { left: eyeSize.left * (e.left?.size ?? 1), right: eyeSize.right * (e.right?.size ?? 1) };
  }
}

// How far off the legs a skirt lies on somebody sitting, in metres; and which points of a mesh are next to each.
const LAP = .005;
const sides3 = (tri, n) => { const many = new Uint32Array(n + 1), l = []; for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) { l.push(tri[t + e], tri[t + (e + 1) % 3]); many[tri[t + e] + 1]++; } for (let i = 0; i < n; i++) many[i + 1] += many[i]; const to = new Uint32Array(l.length / 2), at = many.slice(); for (let i = 0; i < l.length; i += 2) to[at[l[i]]++] = l[i + 1]; return { start: many, to }; };

/** Ties a garment (or hair) to the body: every point follows the body points near it that face the same way, softly, so cloth spans hollows. */
export class Tie {
  constructor(figure, pos, nor, { reach = .035, facing = .15, keep = 14 } = {}) {
    const B = figure.data.pos, BN = figure.restNor ??= figure.guided(normals(B, figure.tri, new Float32Array(B.length))), n = pos.length / 3, m = B.length / 3, cell = .03;
    // Cloth follows points about a centimetre apart, all over: where the skin is drawn much finer (hands, wrists, feet), only some of them count, or each thread would go its own way.
    const far = figure.data.guide ? 1.1e-4 : 0, grid = figure.grid ??= (() => { const g = new Map(), near = (i) => { const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2]; for (let a = -.012; a < .02; a += .012) for (let b = -.012; b < .02; b += .012) for (let c = -.012; c < .02; c += .012) for (const j of g.get(key(x + a, y + b, z + c)) ?? []) if ((B[j * 3] - x) ** 2 + (B[j * 3 + 1] - y) ** 2 + (B[j * 3 + 2] - z) ** 2 < far && BN[j * 3] * BN[i * 3] + BN[j * 3 + 1] * BN[i * 3 + 1] + BN[j * 3 + 2] * BN[i * 3 + 2] > .2) return true; return false; };
      for (let i = 0; i < m; i++) { if (figure.skip?.[i] || (far && near(i))) continue; const k = key(B[i * 3], B[i * 3 + 1], B[i * 3 + 2]); (g.get(k) ?? g.set(k, []).get(k)).push(i); } return g; })();
    function key(x, y, z) { return (Math.floor(x / cell) + 100) * 1e6 + (Math.floor(y / cell) + 100) * 1e3 + Math.floor(z / cell) + 100; }
    this.start = new Uint32Array(n + 1); const ix = [], we = [], cand = [];
    /** Fills `cand` with the body points round a place: how far, which, how squarely they face it. Gives the nearest distance, and the nearest of any facing. */
    const round = (i, R, min) => {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], fx = Math.floor(x / cell) + 100, fy = Math.floor(y / cell) + 100, fz = Math.floor(z / cell) + 100; let best = 9, any = 9;
      cand.length = 0;
      for (let a = fx - R; a <= fx + R; a++) for (let b = fy - R; b <= fy + R; b++) for (let c = fz - R; c <= fz + R; c++) {
        const l = grid.get(a * 1e6 + b * 1e3 + c); if (!l) continue;
        for (const j of l) {
          const d = Math.hypot(B[j * 3] - x, B[j * 3 + 1] - y, B[j * 3 + 2] - z); if (d > R * cell) continue; if (d < any) any = d;
          const f = nor[i * 3] * BN[j * 3] + nor[i * 3 + 1] * BN[j * 3 + 1] + nor[i * 3 + 2] * BN[j * 3 + 2]; if (f < min) continue;
          cand.push([d, j, Math.max(.02, f - min), 0]); if (d < best) best = d;
        }
      }
      return [best, any];
    };
    for (let i = 0; i < n; i++) {
      let sum = 0, best = 9, any = 9;
      for (let R = 2; R <= 14 && !cand.length || R === 2; R += 3) [best, any] = round(i, R, facing);
      // a turned-in hem faces the other way: it follows the skin beside it, never a hand that happens to face it from afar
      if (!cand.length || best > any + .04) for (let R = Math.max(2, Math.ceil(any / cell)); R <= 14; R += 3) { [best] = round(i, R, -2); if (cand.length) break; }
      const s = reach + best * .5;
      for (const q of cand) { const t = (q[0] - best) / s; q[3] = t < 1 ? (1 - t * t) ** 2 * q[2] : 0; }
      cand.sort((p, q) => q[3] - p[3]); if (cand.length > keep) cand.length = keep;
      const low = cand.length === keep ? cand[keep - 1][3] * .98 : 0, a = ix.length;
      for (const q of cand) { const w = q[3] - low; if (w > 0) { ix.push(q[1]); we.push(w); sum += w; } }
      if (!sum) { ix.push(cand[0]?.[1] ?? 0); we.push(1); sum = 1; }
      for (let j = a; j < ix.length; j++) we[j] /= sum;
      this.start[i + 1] = ix.length; cand.length = 0;
    }
    this.ix = Uint16Array.from(ix); this.we = Float32Array.from(we); this.n = n;
  }
  /** Where the points go for the body's shape now. */
  move(figure, from, to) {
    const { start, ix, we } = this, d = figure.move;
    for (let i = 0; i < this.n; i++) {
      let x = 0, y = 0, z = 0;
      for (let j = start[i]; j < start[i + 1]; j++) { const p = ix[j] * 3, w = we[j]; x += d[p] * w; y += d[p + 1] * w; z += d[p + 2] * w; }
      const o = i * 3; to[o] = from[o] + x; to[o + 1] = from[o + 1] + y; to[o + 2] = from[o + 2] + z;
    }
  }
  /** The same, evened out along the cloth: over a bust or a belly that has grown it is drawn straight, and does not wrinkle where the skin under it moved less. It never
      comes nearer to the skin than it was. */
  ease(from, to, out, tri, times = 22) {
    const n = this.n, D = new Float32Array(n * 3), S = new Float32Array(n * 3), many = this.many ??= (() => { const m = new Uint16Array(n); for (const p of tri) m[p] += 2; return m; })(); let any = 0;
    for (let i = 0; i < D.length; i++) any = Math.max(any, Math.abs(D[i] = to[i] - from[i])); if (any < 1e-4) return;
    let A = Float32Array.from(D), B = S;
    for (let k = 0; k < times; k++) {
      B.fill(0); for (let t = 0; t < tri.length; t += 3) { const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3; for (let e = 0; e < 3; e++) { const x = A[a + e], y = A[b + e], z = A[c + e]; B[a + e] += y + z; B[b + e] += x + z; B[c + e] += x + y; } }
      for (let i = 0; i < n; i++) for (let e = 0, o = i * 3; e < 3; e++, o++) B[o] = many[i] ? A[o] * .4 + B[o] / many[i] * .6 : A[o];
      [A, B] = [B, A];
    }
    // how much further out it has to be to stay clear: spread wide and evened out too, so that it makes no ridge
    let s = new Float32Array(n), q = new Float32Array(n); for (let i = 0; i < n; i++) { const o = i * 3; s[i] = Math.max(0, (D[o] - A[o]) * out[o] + (D[o + 1] - A[o + 1]) * out[o + 1] + (D[o + 2] - A[o + 2]) * out[o + 2]); }
    for (let k = 0; k < 4; k++) { q.set(s); for (let t = 0; t < tri.length; t += 3) { const a = tri[t], b = tri[t + 1], c = tri[t + 2], m = Math.max(s[a], s[b], s[c]); if (m > q[a]) q[a] = m; if (m > q[b]) q[b] = m; if (m > q[c]) q[c] = m; } [s, q] = [q, s]; }
    for (let k = 0; k < 8; k++) { q.fill(0); for (let t = 0; t < tri.length; t += 3) { const a = tri[t], b = tri[t + 1], c = tri[t + 2]; q[a] += s[b] + s[c]; q[b] += s[a] + s[c]; q[c] += s[a] + s[b]; } for (let i = 0; i < n; i++) q[i] = many[i] ? s[i] * .4 + q[i] / many[i] * .6 : s[i]; [s, q] = [q, s]; }
    for (let i = 0; i < n; i++) for (let e = 0, o = i * 3; e < 3; e++, o++) to[o] = from[o] + A[o] + out[o] * s[i];
  }
  /** For a skirt: from each point of its front to where it would lie on the legs, and which leg (0 right, 1 left). */
  lap(figure, pos, nor, from, tri, mid, lift = 0) {
    const B = figure.pos, N = figure.nor, out = new Float32Array(this.n * 4);
    for (let i = 0; i < this.n; i++) {
      let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0;
      for (let j = this.start[i]; j < this.start[i + 1]; j++) { const p = this.ix[j] * 3, w = this.we[j]; x += B[p] * w; y += B[p + 1] * w; z += B[p + 2] * w; a += N[p] * w; b += N[p + 1] * w; c += N[p + 2] * w; }
      const o = i * 3, len = Math.hypot(a, b, c) || 1, off = ((pos[o] - x) * a + (pos[o + 1] - y) * b + (pos[o + 2] - z) * c) / len, l = (.018 + .34 * Math.max(0, off)) / len, g = Math.min(1, Math.max(0, ((pos[o + 2] - mid) / (Math.hypot(pos[o], pos[o + 2] - mid) || 1) + .35) / .6)) * Math.min(1, Math.max(0, (from - pos[o + 1]) / .12));
      if (lift) { const k = lift * g / len; out[i * 4] = a * k; out[i * 4 + 1] = b * k; out[i * 4 + 2] = c * k; out[i * 4 + 3] = Math.min(1, Math.max(0, pos[o] / .16 + .5)); continue; }   // (a top is only moved in or out, all its layers alike)
      out[i * 4] = (x + a * l - pos[o]) * g; out[i * 4 + 1] = (y + b * l - pos[o + 1]) * g * .3; out[i * 4 + 2] = (z + c * l - pos[o + 2]) * g; out[i * 4 + 3] = Math.min(1, Math.max(0, pos[o] / .16 + .5));
    }
    // evened out over the cloth, and the pleats let down flat, so that it lies whole over the lap
    const sum = new Float32Array(this.n * 3), many = new Uint16Array(this.n), even = (A, w, m, times) => {
      for (let k = 0; k < times; k++) {
        sum.fill(0); many.fill(0);
        for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) { const p = tri[t + e], q = tri[t + (e + 1) % 3]; for (let c = 0; c < 3; c++) sum[p * 3 + c] += A[q * w + c]; many[p]++; }
        for (let i = 0; i < this.n; i++) if (many[i]) for (let c = 0; c < 3; c++) A[i * w + c] = A[i * w + c] * (1 - m) + sum[i * 3 + c] / many[i] * m;
      }
    };
    if (lift) { even(out, 4, .6, 6); return out; } const flat = Float32Array.from(pos); even(flat, 3, .6, 16); even(out, 4, .6, 20);
    for (let i = 0; i < this.n; i++) { const o = i * 3, g = Math.min(1, Math.max(0, (from - pos[o + 1]) / .12)); out[i * 4] += (flat[o] - pos[o]) * g; out[i * 4 + 2] += (flat[o + 2] - pos[o + 2]) * g; }
    return out;
  }
  /** For a skirt, a dress or a long coat on somebody sitting: from each point to where it lies over the lap, or under it, and which leg (0 right, 1 left). Cloth goes straight
      over from the one thigh to the other and never down between them: at every height it lies on the tightest round shape that holds both legs. `knee`: how high that is, where a bent knee stands out. `under`: other clothes it lies over. */
  onLap(figure, pos, from, tri, mid, knee, under = null) {
    const n = this.n, out = new Float32Array(n * 4), H = .02, A = 48, ROWS = Math.ceil((from + .06) / H) + 1, far = new Float32Array(ROWS * A).fill(-9), co = [], si = [], step = 2 * Math.PI / A; for (let a = 0; a < A; a++) { co.push(Math.cos(a * step)); si.push(Math.sin(a * step)); }
    const hold = (P, wide) => { for (let i = 0; i < P.length; i += 3) { const y = P[i + 1], x = P[i], z = P[i + 2] - mid; if (y > from + .06 || y < 0 || Math.abs(x) > wide) continue; const r = Math.min(ROWS - 1, Math.floor(y / H)) * A; for (let a = 0; a < A; a++) { const d = x * si[a] + z * co[a]; if (d > far[r + a]) far[r + a] = d; } } };
    hold(figure.pos, .30); if (under) hold(under, .30);   // (at rest the hands are wider out than this)
    for (let a = 0; a < A; a++) { const row = new Float32Array(ROWS); for (let r = 0; r < ROWS; r++) { let m = -9; for (let q = Math.max(0, r - 1); q <= Math.min(ROWS - 1, r + 1); q++) m = Math.max(m, far[q * A + a]); row[r] = m; } for (let r = 0, k = Math.min(ROWS - 1, Math.floor((knee + .02) / H)); r < ROWS; r++) far[r * A + a] = r < k && co[a] > 0 ? Math.max(row[r], row[k]) : row[r]; }   // (and in front straight down from the knees)
    const flat = Float32Array.from(pos), { start, to: J } = this.beside3 ??= sides3(tri, n), even = (P, w, m, times) => { const sum = new Float32Array(n * 3); for (let k = 0; k < times; k++) { for (let i = 0; i < n; i++) { const c = start[i + 1] - start[i]; let x = 0, y = 0, z = 0; for (let j = start[i]; j < start[i + 1]; j++) { const q = J[j] * w; x += P[q]; y += P[q + 1]; z += P[q + 2]; } sum[i * 3] = c ? x / c : P[i * w]; sum[i * 3 + 1] = c ? y / c : P[i * w + 1]; sum[i * 3 + 2] = c ? z / c : P[i * w + 2]; } for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) P[i * w + e] += (sum[i * 3 + e] - P[i * w + e]) * m; } };
    even(flat, 3, .6, 16);
    for (let i = 0; i < n; i++) {
      const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2] - mid, r0 = Math.hypot(x, z) || 1e-3, ahead = Math.min(1, Math.max(0, (z / r0 + .35) / .6)), g = (ahead + (1 - ahead) * .85 * Math.min(1, Math.max(0, (y - knee + .06) / .12))) * Math.min(1, Math.max(0, (from - y) / .12)); out[i * 4 + 3] = Math.min(1, Math.max(0, x / .16 + .5)); if (g <= 0) continue;
      const u = x / r0, v = z / r0, f = Math.min(ROWS - 1.001, Math.max(0, y / H - .5)), q = Math.floor(f), t = f - q; let r = 9; for (let a = 0; a < A; a++) { const c = u * si[a] + v * co[a]; if (c < .15) continue; const h = far[q * A + a] * (1 - t) + far[(q + 1) * A + a] * t; if (h > -8) r = Math.min(r, h / c); }
      if (r > 8) continue; const fold = r0 - Math.hypot(flat[o], flat[o + 2] - mid), at = r + (under ? .018 : LAP) + .010 * ahead * Math.exp(-(((y - knee - .02) / .07) ** 2)), free = .10 + .50 * Math.min(1, Math.max(0, (knee + .02 - y) / .14)), to = Math.min(r0, at + .25 * fold + free * Math.max(0, r0 - at));   // (from the knees down it hangs, as wide as it is cut)
      // in front it goes straight back on to the legs, and hardly inwards: its threads follow the one leg or the other by where they were, and must not pass each other
      const s = Math.min(1, Math.max(0, (v - .3) / .4)), X = x * (.12 * to / r0 + .88), k = under ? 0 : s * s * (3 - 2 * s); let Z = 9; if (k) for (let a = 0; a < A; a++) { if (co[a] < .2) continue; const h = far[q * A + a] * (1 - t) + far[(q + 1) * A + a] * t; if (h > -8) Z = Math.min(Z, (h - X * si[a]) / co[a]); } Z = Math.max(v * to * .55, Math.min(z, Z + to - r));
      out[i * 4] = ((X - x) * k + u * (to - r0) * (1 - k)) * g; out[i * 4 + 2] = ((Z - z) * k + v * (to - r0) * (1 - k)) * g;
    }
    return out;
  }
  /** The bones each point follows: those of its body points, put right by `rule`, then evened out along the cloth itself (`tri`), so that threads side by side go
      the same way and nothing tears. The four strongest are kept. */
  bones(figure, rule, tri = null, times = 14) {
    const { si, sw } = figure.data, nb = figure.meta.bones.length, n = this.n, I = new Uint8Array(n * 4), W = new Uint8Array(n * 4); let all = new Float32Array(n * nb);
    for (let i = 0; i < n; i++) {
      const sum = all.subarray(i * nb, (i + 1) * nb);
      for (let j = this.start[i]; j < this.start[i + 1]; j++) for (let k = 0, p = this.ix[j] * 4; k < 4; k++) sum[si[p + k]] += sw[p + k] * this.we[j];
      rule?.(i, sum);
    }
    if (tri) {
      const many = new Uint16Array(n), on = Array.from({ length: nb }, (_, b) => { for (let i = b; i < all.length; i += nb) if (all[i]) return b; return -1; }).filter((b) => b >= 0); for (let t = 0; t < tri.length; t++) many[tri[t]] += 2;
      let next = new Float32Array(n * nb); const arms = on.filter((b) => /arm|shoulder|clavicle|wrist/.test(figure.meta.bones[b]));   // (most of it where a sleeve meets the trunk; a hem stays with the legs it lies on)
      for (let k = 0; k < times; k++) {
        next.fill(0);
        for (let t = 0; t < tri.length; t += 3) { const a = tri[t] * nb, b = tri[t + 1] * nb, c = tri[t + 2] * nb; for (const q of on) { const x = all[a + q], y = all[b + q], z = all[c + q]; if (x || y || z) { next[a + q] += y + z; next[b + q] += x + z; next[c + q] += x + y; } } }
        for (let i = 0; i < n; i++) { let much = k < 3 ? 1 : 0; if (!much) for (const q of arms) much += all[i * nb + q] / 255 * 8; if (!(much > .02)) { for (const q of on) next[i * nb + q] = all[i * nb + q]; continue; } for (const q of on) { const o = i * nb + q; next[o] = many[i] ? all[o] * .4 + next[o] / many[i] * .6 : all[o]; } }
        [all, next] = [next, all];
      }
    }
    for (let i = 0; i < n; i++) {
      const sum = all.subarray(i * nb, (i + 1) * nb); let left = 255; const top = [];
      for (let k = 0; k < 4; k++) { let b = 0; for (let q = 1; q < nb; q++) if (sum[q] > sum[b]) b = q; top.push([b, sum[b]]); sum[b] = -1; }
      const t = top.reduce((a, q) => a + Math.max(0, q[1]), 0) || 1;
      top.forEach(([b, v], k) => { const w = k ? Math.round(Math.max(0, v) / t * 255) : 0; I[i * 4 + k] = b; W[i * 4 + k] = w; left -= w; }); W[i * 4] = left;
    }
    return { I, W };
  }
  /** The strip folded under each hem goes wherever the cloth in front of it goes: `d.behind` has [its point, three points of that cloth], `d.behindW` how much of each. */
  static behind(d, bones) {
    const B = d.behind, w = d.behindW; if (!B) return bones; const { I, W } = bones;
    for (let i = 0, m = w.length / 3; i < m; i++) {
      const sum = new Map(), p = B[i * 4]; for (let c = 0; c < 3; c++) { const q = B[i * 4 + 1 + c], k = w[i * 3 + c]; if (k) for (let e = 0; e < 4; e++) { const v = W[q * 4 + e] * k; if (v) sum.set(I[q * 4 + e], (sum.get(I[q * 4 + e]) || 0) + v); } }
      const top = [...sum].sort((x, y) => y[1] - x[1]).slice(0, 4), all = top.reduce((a, q) => a + q[1], 0) || 1; let left = 255; for (let e = 0; e < 4; e++) { const v = e && top[e] ? Math.round(top[e][1] / all * 255) : 0; I[p * 4 + e] = top[e]?.[0] ?? 0; W[p * 4 + e] = v; left -= v; } W[p * 4] = left;
    }
    return bones;
  }
  /** The same for any numbers, `k` for each point; `rest`: how those were to begin with, so that each keeps its own way off. */
  static follow(d, a, k, rest = null) {
    const B = d.behind, w = d.behindW; if (!B) return;
    for (let i = 0, m = w.length / 3; i < m; i++) { const p = B[i * 4] * k, t = w[i * 3] + w[i * 3 + 1] + w[i * 3 + 2]; for (let e = 0; e < k; e++) { let v = rest ? rest[p + e] : 0; for (let c = 0; c < 3; c++) { const q = B[i * 4 + 1 + c] * k + e; v += (a[q] - (rest ? rest[q] : 0)) * w[i * 3 + c] / t; } a[p + e] = v; } }
  }
}

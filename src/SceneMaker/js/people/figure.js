// One person's body: the sliders moved into one shape, once, whenever they change. Then plain skinning.
import { atOnce } from "./steps.js";
import { shapesOf } from "./names.js"; import { nape, slimmer } from "./nape.js"; import { BUILD, grow, taller } from "./build.js";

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
    const a = tri[i] * 3, b = tri[i + 1] * 3, c = tri[i + 2] * 3; if (only && !only[tri[i]] && !only[tri[i + 1]] && !only[tri[i + 2]]) continue;
    const ax = pos[a], ay = pos[a + 1], az = pos[a + 2], ux = pos[b] - ax, uy = pos[b + 1] - ay, uz = pos[b + 2] - az, vx = pos[c] - ax, vy = pos[c + 1] - ay, vz = pos[c + 2] - az;
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    if (!only || only[tri[i]]) { out[a] += x; out[a + 1] += y; out[a + 2] += z; }
    if (!only || only[tri[i + 1]]) { out[b] += x; out[b + 1] += y; out[b + 2] += z; }
    if (!only || only[tri[i + 2]]) { out[c] += x; out[c + 1] += y; out[c + 2] += z; }
  }
};
/** Who is beside whom on a cloth, listed point by point, so that evening something out over it need not go through its triangles each time. `all`: both others of each triangle,
    each neighbour once with how often it comes (`w`); otherwise only the next one round each triangle. Made once for each cloth. */
const besideOf = (tri, n, all) => {
  const start = new Uint32Array(n + 1), many = new Uint16Array(n); for (let t = 0; t < tri.length; t++) many[tri[t]] += all ? 2 : 1; for (let i = 0; i < n; i++) start[i + 1] = start[i] + many[i];
  const to = new Uint32Array(start[n]), w = new Float32Array(start[n]), at = start.slice(0, n), end = start.slice(0, n), put = (p, q) => { if (all) for (let j = start[p]; j < at[p]; j++) if (to[j] === q) { w[j] += 1; return; } to[at[p]] = q; w[at[p]++] = 1; };
  for (let t = 0; t < tri.length; t += 3) { const a = tri[t], b = tri[t + 1], c = tri[t + 2]; put(a, b); if (all) put(a, c); put(b, c); if (all) put(b, a); put(c, a); if (all) put(c, b); }
  let k = 0; for (let i = 0; i < n; i++) { const from = start[i], stop = at[i]; start[i] = k; for (let j = from; j < stop; j++, k++) { to[k] = to[j]; w[k] = w[j]; } end[i] = k; } start[n] = k; return { start, to: to.slice(0, k), w: w.slice(0, k), many };
};
/** Which way is out, evened over the cloth about each point. */
const evenOut = (out, { start, to, w, many }, n) => {
  let A = Float32Array.from(out), B = new Float32Array(n * 3);
  for (let k = 0; k < 12; k++) { for (let i = 0; i < n; i++) for (let e = 0, m = many[i]; e < 3; e++) { let v = 0; for (let j = start[i]; j < start[i + 1]; j++) v += A[to[j] * 3 + e] * w[j]; B[i * 3 + e] = m ? A[i * 3 + e] * .4 + v / m * .6 : A[i * 3 + e]; } [A, B] = [B, A]; }
  for (let i = 0; i < n * 3; i += 3) { const l = Math.max(.35, Math.hypot(A[i], A[i + 1], A[i + 2])); A[i] /= l; A[i + 1] /= l; A[i + 2] /= l; } return A;
};
/** What is sewn on to a garment: its belt, lapels, pockets, buttons, zip. Each is a piece of its own that lies on the cloth all over (a strap or a cord, that goes off by itself, is not).
    For every point of one, the points of the cloth it is sewn to: { at, start, to, w }, or null. */
const sewnOn = (pos, tri, n) => {
  const up = Uint32Array.from({ length: n }, (_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let t = 0; t < tri.length; t += 3) { const a = top(tri[t]); up[top(tri[t + 1])] = a; up[top(tri[t + 2])] = a; }
  const pieces = new Map(); for (let i = 0; i < n; i++) { const r = top(i); (pieces.get(r) ?? pieces.set(r, []).get(r)).push(i); } if (pieces.size < 2) return null;
  const [cloth, ...rest] = [...pieces.values()].sort((a, b) => b.length - a.length), R = .05, key = (a, b, c) => a * 1e6 + b * 1e3 + c, box = (i, c) => Math.floor(pos[i * 3 + c] / R) + 100, grid = new Map(); for (const i of cloth) { const k = key(box(i, 0), box(i, 1), box(i, 2)); (grid.get(k) ?? grid.set(k, []).get(k)).push(i); }
  const at = [], start = [0], to = [], w = [];
  for (const piece of rest) {
    if (piece.length < 3) continue; const mine = [[], [], []]; let on = true;
    for (const i of piece) {
      const near = [], X = box(i, 0), Y = box(i, 1), Z = box(i, 2); let best = R; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const j of grid.get(key(X + a, Y + b, Z + c)) ?? []) { const d = Math.hypot(pos[j * 3] - pos[i * 3], pos[j * 3 + 1] - pos[i * 3 + 1], pos[j * 3 + 2] - pos[i * 3 + 2]); near.push([d, j]); if (d < best) best = d; }
      if (best >= R) { on = false; break; } const wide = best + .015, got = near.filter(([d]) => d < wide).map(([d, j]) => [(1 - (d / wide) ** 2) ** 2, j]), sum = got.reduce((s, [v]) => s + v, 0); for (const [v, j] of got) { mine[1].push(j); mine[2].push(v / sum); } mine[0].push(got.length);
    }
    if (!on) continue; piece.forEach((i, k) => { at.push(i); start.push(start[start.length - 1] + mine[0][k]); }); for (const j of mine[1]) to.push(j); for (const v of mine[2]) w.push(v);
  }
  return at.length ? { at, start, to: Uint32Array.from(to), w: Float32Array.from(w) } : null;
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
    return this.heels = { angle, ids, go, ball: [dy, dz] };
  }
  /** The slope from neck to shoulder, worked out once on the body as it is with every slider in the middle. */
  #nape() { const { data, meta } = this, pos = Float32Array.from(data.pos), root = data.joints.slice(meta.bones.indexOf("neck01") * 6, meta.bones.indexOf("neck01") * 6 + 3); meta.ends.forEach((e, i) => { if (!e.always) return; const ix = data[`m${i}i`], d = data[`m${i}d`]; for (let j = 0; j < (ix ? ix.length : pos.length / 3); j++) for (let c = 0; c < 3; c++) pos[(ix ? ix[j] : j) * 3 + c] += d[j * 3 + c] * 1e-4; for (let c = 0; c < 3; c++) root[c] += data.jointEnds[i * data.joints.length + meta.bones.indexOf("neck01") * 6 + c]; }); return nape(meta.who, pos, normals(pos, this.tri, new Float32Array(pos.length)), root); }
  /** k: how far each end of each slider is pulled. Height is last: found so that the crown is just as high as asked. */
  set(shape) {
    const { data, meta, k, move, n } = this, want = {};
    for (const s of this.shapes) { const v = Math.min(s.max, Math.max(s.min, shape[s.key] ?? s.default)); want[s.key] = v; }
    // Weight and Muscle both well down make a thin man: his shoulders and arms go with them, which those two by themselves leave as broad as they were
    const thin = meta.who === "him" ? Math.max(0, -want.weight) * Math.max(0, -want.muscle) : 0, pull = (key) => (thin && (key === "shoulders" || key === "arms") ? Math.max(-1.5, want[key] - thin * (key === "arms" ? .9 : 1.1)) : want[key]);
    move.fill(0);
    const add = (e, c) => {
      const d = data[`m${e}d`], ix = data[`m${e}i`], q = c * 1e-4;
      if (ix) for (let i = 0, j = 0; i < ix.length; i++, j += 3) { const p = ix[i] * 3; move[p] += d[j] * q; move[p + 1] += d[j + 1] * q; move[p + 2] += d[j + 2] * q; }
      else for (let i = 0; i < move.length; i++) move[i] += d[i] * q;
    };
    const height = this.shapes.find((s) => s.key === "height");
    meta.ends.forEach((e, i) => { k[i] = 0; if (e.k === "height") return; const c = e.always ? 1 : e.face ? Number(e.face === this.face) : Math.max(0, (pull(e.k) - (e.from || 0)) * e.s / (e.per || 1)); if (c) add(i, k[i] = c); });
    const tall = (a) => a[meta.crown * 3 + 1] - a[meta.sole * 3 + 1];
    if (this.jaw) { const e = meta.ends.findIndex((x) => x.k === "neck" && x.s < 0), c = e < 0 ? 0 : Math.min(slimmer(data, move, k, this.jaw), 1.7 - k[e]); if (c > 0) { add(e, c); k[e] += c; } }   // (a neck for the head that is worn: nape.js)
    // (their head grows after this, build.js, and their crown goes up with it: that much is left for it here)
    const nj = data.joints.length, at_ = ["head", "neck01"].map((n) => meta.bones.indexOf(n) * 6 + 1), crown = meta.crown * 3 + 1, high = at_.map((o) => k.reduce((y, c, i) => y + c * data.jointEnds[i * nj + o], data.joints[o]));
    const miss = want.height / 100 - (tall(data.pos) + tall(move)) - taller(meta.who, data.pos[crown] + move[crown], ...high), e = meta.ends.findIndex((x) => x.k === "height" && x.s === (miss < 0 ? -1 : 1));
    const d = data[`m${e}d`], per = (d[crown] - d[meta.sole * 3 + 1]) * 1e-4;
    if (Math.abs(miss) > 5e-4) add(e, k[e] = miss / (per + taller(meta.who, d[crown] * 1e-4, ...at_.map((o) => data.jointEnds[e * nj + o]))));
    const inner = tall(data.pos) + tall(move);
    const drop = (this.lift || 0) - (data.pos[meta.sole * 3 + 1] + move[meta.sole * 3 + 1]);
    for (let i = 0; i < n; i++) move[i * 3 + 1] += drop;
    const { ids, go } = data.nape ??= this.#nape(); for (let i = 0; i < ids.length; i++) for (let c = 0; c < 3; c++) move[ids[i] * 3 + c] += go[i * 3 + c];   // (the slope from the neck to the shoulders: nape.js)
    this.drop = drop; this.height = want.height / 100; this.inner = inner; this.grown = BUILD[meta.who].head;   // (inner: how tall they would be with the head they came with, which is what its size goes by)
    // bones
    const J = this.joints, je = data.jointEnds; J.set(data.joints);
    for (let i = 0; i < k.length; i++) if (k[i]) for (let j = 0, o = i * nj; j < nj; j++) J[j] += je[o + j] * k[i];
    for (let j = 1; j < nj; j += 3) J[j] += drop;
    // the head, arms and hands of a grown person (build.js); then what was shaped by hand, as it was shaped
    const head = meta.bones.indexOf("head") * 6, was = J.slice(head, head + 3); for (let i = 0; i < move.length; i++) this.pos[i] = data.pos[i] + move[i]; grow(data, this.pos, J);
    if (this.sculpt) for (let i = 0; i < move.length; i++) this.pos[i] += this.sculpt[i];   // (sculpt.js. How tall they are, and their bones, are the body's own)
    for (let i = 0; i < move.length; i++) move[i] = this.pos[i] - data.pos[i];
    const up = this.heeled(this.heel); if (up) up.ids.forEach((i, k) => { this.pos[i * 3 + 1] += up.go[k * 2]; this.pos[i * 3 + 2] += up.go[k * 2 + 1]; });
    if (up && this.bends) for (const q of ["L", "R"]) for (const o of [meta.bones.indexOf(`foot.${q}`) * 6 + 3, meta.bones.indexOf(`toe.${q}`) * 6, meta.bones.indexOf(`toe.${q}`) * 6 + 3]) { J[o + 1] += up.ball[0]; J[o + 2] += up.ball[1]; }   // (and the ball of the foot, for shoes that bend there; others are stiff, and turn about where it is in a flat shoe)
    const mix = (base, ends) => { let v = base; for (let i = 0; i < k.length; i++) if (k[i]) v += ends(i) * k[i]; return v; };
    const hs = inner / meta.height, by = BUILD[meta.who], large = meta.bones.map((b) => (b === "head" ? by.head : /^(wrist|finger)/.test(b) ? by.hand : 1)), dense = (i) => meta.ends[i].k === "height";
    this.radii = meta.radii.map((r, b) => mix(r, (i) => dense(i) ? 0 : meta.radiiEnds[i][b]) * hs * large[b]);
    this.girth = Object.fromEntries(Object.entries(meta.girth).map(([b, g], bi) => [b, g.map((r, c) => mix(r, (i) => dense(i) ? 0 : meta.girthEnds[i][bi][c]) * hs * large[meta.bones.indexOf(b)])]));
    this.shape = shape; const h = J.subarray(meta.bones.indexOf("head") * 6, meta.bones.indexOf("head") * 6 + 3);
    const at = (l) => l.at.map((v, c) => mix(v, (i) => l.ends[i][c]) + (c === 1 ? drop : 0) - was[c]).map((v) => v * by.head);   // (from where the head begins, as large as it has grown)
    this.mouth = Object.fromEntries(Object.entries(meta.land).map(([n, l]) => [n, at(l)]));
    this.eyes = { left: at(meta.eyes.left), right: at(meta.eyes.right) };
    this.eyeSize = { left: mix(meta.eyes.left.r, (i) => meta.eyes.left.ends[i][3]) * by.head, right: mix(meta.eyes.right.r, (i) => meta.eyes.right.ends[i][3]) * by.head };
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
const LAP = .005, SAG = .030;
// How far somebody on a sofa has their legs lifted; and how much of a loose top's length goes forward on the lap (the rest of it lies in the bend); and how far over the legs it lies there.
const SEAT = 74 / 57.29578, EASE = .62, LIE = .002, STOUT = .138; export const DIP = { her: .06, him: .21 };   // (DIP: how far a loose hem sinks between the thighs, four times its depth in metres. His are further apart: spanned straight across, one saw his bare belly under it from in front. STOUT: how high his thighs may stand over the joint before it hangs deeper)
/** How far their legs are lifted on a seat as high as a sofa: the longer the shins, the further. hip, knee: those joints as they stand. */
export const seatOf = (hip, knee) => Math.acos(Math.min(.37, Math.max(.05, (.61 - knee[1]) / Math.hypot(knee[0] - hip[0], knee[1] - hip[1], knee[2] - hip[2]))));
const sides3 = (tri, n) => { const many = new Uint32Array(n + 1), l = []; for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) { l.push(tri[t + e], tri[t + (e + 1) % 3]); many[tri[t + e] + 1]++; } for (let i = 0; i < n; i++) many[i + 1] += many[i]; const to = new Uint32Array(l.length / 2), at = many.slice(); for (let i = 0; i < l.length; i += 2) to[at[l[i]]++] = l[i + 1]; return { start: many, to }; };

/** The body's points a garment can be tied to, found once for each body, and which way its skin faces there (`figure.restNor`). Cloth follows points about a centimetre apart, all over: where the skin is drawn much finer (hands, wrists, feet), only some of them count, or each thread would go its own way. */
const CELL = .03, key = (x, y, z) => (Math.floor(x / CELL) + 100) * 1e6 + (Math.floor(y / CELL) + 100) * 1e3 + Math.floor(z / CELL) + 100;
export const groundOf = (figure) => {
  const B = figure.data.pos, BN = figure.restNor ??= figure.data.restNor ??= figure.guided(normals(B, figure.tri, new Float32Array(B.length))); figure.grid ??= figure.data.grid; if (figure.grid) return figure.grid;
  const m = B.length / 3, cell = CELL, far = figure.data.guide ? 1.1e-4 : 0, g = new Map(), near = (i) => { const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2]; for (let a = -.012; a < .02; a += .012) for (let b = -.012; b < .02; b += .012) for (let c = -.012; c < .02; c += .012) for (const j of g.get(key(x + a, y + b, z + c)) ?? []) if ((B[j * 3] - x) ** 2 + (B[j * 3 + 1] - y) ** 2 + (B[j * 3 + 2] - z) ** 2 < far && BN[j * 3] * BN[i * 3] + BN[j * 3 + 1] * BN[i * 3 + 1] + BN[j * 3 + 2] * BN[i * 3 + 2] > .2) return true; return false; };
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], at = (v) => Math.floor(v / cell) + 100; for (let i = 0; i < m; i++) { if (figure.skip?.[i] || (far && near(i))) continue; const k = key(B[i * 3], B[i * 3 + 1], B[i * 3 + 2]); (g.get(k) ?? g.set(k, []).get(k)).push(i); for (let c = 0; c < 3; c++) { const v = at(B[i * 3 + c]); if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } }
  // the same, box by box in one row: where each box's points begin, which they are, and where they are and face
  const [X, Y, Z] = lo.map((v, c) => hi[c] - v + 1), start = new Uint32Array(X * Y * Z + 1); let k = 0; const ids = [], P = []; for (let a = 0, q = 0; a < X; a++) for (let b = 0; b < Y; b++) for (let c = 0; c < Z; c++, q++) { start[q] = k; for (const j of g.get((a + lo[0]) * 1e6 + (b + lo[1]) * 1e3 + c + lo[2]) ?? []) { ids.push(j); P.push(B[j * 3], B[j * 3 + 1], B[j * 3 + 2], BN[j * 3], BN[j * 3 + 1], BN[j * 3 + 2]); k++; } } start[X * Y * Z] = k; return figure.grid = figure.data.grid = { lo, X, Y, Z, start, ids: Uint32Array.from(ids), P: Float32Array.from(P) };
};

/** Ties a garment (or hair) to the body: every point follows the body points near it that face the same way, softly, so cloth spans hollows. */
export class Tie {
  constructor(figure, pos, nor, how) { atOnce(this.finding(figure, pos, nor, how)); }
  /** One made a little at a time: next() until it is done, which gives it. */
  static *slowly(figure, pos, nor, how) { const tie = Object.create(Tie.prototype); yield* tie.finding(figure, pos, nor, how); return tie; }
  *finding(figure, pos, nor, { reach = .035, facing = .15, keep = 14 } = {}) {
    this.chest = figure.data.joints[figure.data.meta.bones.indexOf("neck01") * 6 + 1] - .13;
    const B = figure.data.pos, n = pos.length / 3, m = B.length / 3, cell = CELL;
    const near_ = groundOf(figure);
    this.start = new Uint32Array(n + 1); const { lo: LO, X: NX, Y: NY, Z: NZ, start: AT, ids: ID, P: BP } = near_, ix = [], we = [], cd = new Float64Array(m), cf = new Float64Array(m), cj = new Uint32Array(m), tw = new Float64Array(keep + 1), tj = new Uint32Array(keep + 1); let many = 0, any = 9;
    /** Finds the body points round a place (`many` of them): how far (`cd`), which (`cj`), how squarely they face it (`cf`). Gives the nearest distance; `any` is the nearest of any facing. */
    const round = (i, R, min) => {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], p = nor[i * 3], q = nor[i * 3 + 1], r = nor[i * 3 + 2], fx = Math.floor(x / cell) + 100 - LO[0], fy = Math.floor(y / cell) + 100 - LO[1], fz = Math.floor(z / cell) + 100 - LO[2], lim = R * cell, wide = lim * lim * 1.0000001; let best = 9;
      many = 0; any = 9; const c0 = Math.max(0, fz - R), c1 = Math.min(NZ - 1, fz + R); if (c0 > c1) return best;
      for (let a = Math.max(0, fx - R), a1 = Math.min(NX - 1, fx + R); a <= a1; a++) for (let b = Math.max(0, fy - R), b1 = Math.min(NY - 1, fy + R); b <= b1; b++) {
        const row = (a * NY + b) * NZ;   // (the boxes behind one another lie in one row)
        for (let k = AT[row + c0], e = AT[row + c1 + 1]; k < e; k++) {
          const o = k * 6, dx = BP[o] - x, dy = BP[o + 1] - y, dz = BP[o + 2] - z, dd = dx * dx + dy * dy + dz * dz; if (dd > wide) continue; const d = Math.sqrt(dd); if (d > lim) continue; if (d < any) any = d;
          const f = p * BP[o + 3] + q * BP[o + 4] + r * BP[o + 5]; if (f < min) continue;
          cd[many] = d; cj[many] = ID[k]; cf[many++] = Math.max(.02, f - min); if (d < best) best = d;
        }
      }
      return best;
    };
    for (let i = 0; i < n; i++) {
      if (i % 16 === 15) yield; let sum = 0, best = 9; many = 0;
      for (let R = 2; R <= 14 && !many || R === 2; R += 3) best = round(i, R, facing);
      // a turned-in hem faces the other way: it follows the skin beside it, never a hand that happens to face it from afar
      if (!many || best > any + .04) for (let R = Math.max(2, Math.ceil(any / cell)); R <= 14; R += 3) { best = round(i, R, -2); if (many) break; }
      // the `keep` that count the most, the most first
      const s = reach + best * .5; let top = 0;
      for (let k = 0; k < many; k++) { const t = (cd[k] - best) / s; if (!(t < 1)) continue; const w = (1 - t * t) ** 2 * cf[k]; if (!(w > 0) || (top === keep && w <= tw[keep - 1])) continue; let e = top < keep ? top++ : keep - 1; while (e > 0 && tw[e - 1] < w) { tw[e] = tw[e - 1]; tj[e] = tj[e - 1]; e--; } tw[e] = w; tj[e] = cj[k]; }
      const low = top === keep ? tw[keep - 1] * .98 : 0, a = ix.length;
      for (let k = 0; k < top; k++) { const w = tw[k] - low; if (w > 0) { ix.push(tj[k]); we.push(w); sum += w; } }
      if (!sum) { ix.push(many ? cj[0] : 0); we.push(1); sum = 1; }
      for (let j = a; j < ix.length; j++) we[j] /= sum;
      this.start[i + 1] = ix.length;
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
    const n = this.n, D = new Float32Array(n * 3); let any = 0;
    for (let i = 0; i < D.length; i++) any = Math.max(any, Math.abs(D[i] = to[i] - from[i])); if (any < 1e-4) return;
    const { start, to: J, w: K, many } = this.beside ??= besideOf(tri, n, true); let A = Float32Array.from(D), B = new Float32Array(n * 3);
    for (let k = 0; k < times; k++) {
      for (let i = 0, o = 0; i < n; i++, o += 3) {
        const m = many[i]; if (!m) { B[o] = A[o]; B[o + 1] = A[o + 1]; B[o + 2] = A[o + 2]; continue; } let x = 0, y = 0, z = 0;
        for (let j = start[i], e = start[i + 1]; j < e; j++) { const q = J[j] * 3, w = K[j]; x += A[q] * w; y += A[q + 1] * w; z += A[q + 2] * w; }
        const f = .6 / m; B[o] = A[o] * .4 + x * f; B[o + 1] = A[o + 1] * .4 + y * f; B[o + 2] = A[o + 2] * .4 + z * f;
      }
      [A, B] = [B, A];
    }
    // how much further out it has to be to stay clear: spread wide and evened out too, so that it makes no ridge
    let s = new Float32Array(n), q = new Float32Array(n), some = false; for (let i = 0; i < n; i++) { const o = i * 3; if ((s[i] = Math.max(0, (D[o] - A[o]) * out[o] + (D[o + 1] - A[o + 1]) * out[o + 1] + (D[o + 2] - A[o + 2]) * out[o + 2]))) some = true; }
    if (some) {
      for (let k = 0; k < 4; k++) { for (let i = 0; i < n; i++) { let m = s[i]; for (let j = start[i], e = start[i + 1]; j < e; j++) { const v = s[J[j]]; if (v > m) m = v; } q[i] = m; } [s, q] = [q, s]; }
      for (let k = 0; k < 8; k++) { for (let i = 0; i < n; i++) { const m = many[i]; if (!m) { q[i] = s[i]; continue; } let v = 0; for (let j = start[i], e = start[i + 1]; j < e; j++) v += s[J[j]] * K[j]; q[i] = s[i] * .4 + v / m * .6; } [s, q] = [q, s]; }
    }
    // (straight out from the cloth about it, and not each point its own way: at the open corner of a jacket those go three ways, and it was drawn out to a spike. At the shoulders it stays as it was: a neckline lies just so)
    const N = some ? this.outs ??= evenOut(out, this.beside, n) : out;
    for (let i = 0; i < n; i++) for (let e = 0, o = i * 3, k = Math.min(1, s[i] / .004) * Math.min(1, Math.max(0, (this.chest - from[i * 3 + 1]) / .06)); e < 3; e++, o++) to[o] = from[o] + A[o] + (out[o] + (N[o] - out[o]) * k) * s[i];
    // and what is sewn on goes with the cloth it is sewn to: by itself a belt stood off at the sides, and a lapel tore
    const on = this.sewn === undefined ? this.sewn = sewnOn(from, tri, n) : this.sewn; if (!on) return;
    for (let k = 0; k < on.at.length; k++) for (let e = 0; e < 3; e++) { let v = 0; for (let j = on.start[k]; j < on.start[k + 1]; j++) { const q = on.to[j] * 3 + e; v += (to[q] - from[q]) * on.w[j]; } to[on.at[k] * 3 + e] = from[on.at[k] * 3 + e] + v; }
  }
  /** Which way a skirt faces (`nor`, changed in place), below `high`: as it was made (`out`), and turned by what the body has grown only as far as that is even over a hand's breadth. `plain`: evened out itself too. Its hem stays. */
  calm(from, nor, out, tri, high, plain = false, times = 16) {
    const n = this.n, { start, to: J, w: K, many } = this.beside ??= besideOf(tri, n, true), soft = (v) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); }; let low = 9; for (let i = 1; i < from.length; i += 3) if (from[i] < low) low = from[i];
    const even = (A) => { let B = new Float32Array(n * 3); for (let k = 0; k < times; k++) { for (let i = 0, o = 0; i < n; i++, o += 3) { const m = many[i]; if (!m) { B[o] = A[o]; B[o + 1] = A[o + 1]; B[o + 2] = A[o + 2]; continue; } let x = 0, y = 0, z = 0; for (let j = start[i], e = start[i + 1]; j < e; j++) { const q = J[j] * 3, v = K[j]; x += A[q] * v; y += A[q + 1] * v; z += A[q + 2] * v; } const f = .7 / m; B[o] = A[o] * .3 + x * f; B[o + 1] = A[o + 1] * .3 + y * f; B[o + 2] = A[o + 2] * .3 + z * f; } [A, B] = [B, A]; } return A; };
    const D = even(Float32Array.from(nor, (v, i) => v - (plain ? 0 : out[i])));
    for (let i = 0; i < n; i++) { const o = i * 3, y = from[o + 1], m = (1 - soft((y - high + .06) / .06)) * soft((y - low - .008) / .02); if (!m) continue; const v = [0, 1, 2].map((e) => nor[o + e] + ((plain ? 0 : out[o + e]) + D[o + e] - nor[o + e]) * m), l = Math.hypot(...v); if (l > .2) for (let e = 0; e < 3; e++) nor[o + e] = v[e] / l; }
  }
  /** For a thick, stiff thing with more to it than a cloth (a hooded cape with its clasp): what lies near each other in the air goes the same way, so that it keeps its shape whatever the skin under it does. In boxes of `H` metres, evened out over some five of them. */
  static even(from, to, H = .02) {
    const n = from.length, lo = [9, 9, 9], hi = [-9, -9, -9]; let any = 0; for (let i = 0; i < n; i++) { any = Math.max(any, Math.abs(to[i] - from[i])); lo[i % 3] = Math.min(lo[i % 3], from[i]); hi[i % 3] = Math.max(hi[i % 3], from[i]); } if (any < 1e-4) return;
    const S = lo.map((v, c) => Math.ceil((hi[c] - v) / H) + 6), step = [1, S[0], S[0] * S[1]], size = S[0] * S[1] * S[2]; let G = new Float32Array(size * 4), Q = new Float32Array(size * 4);
    const at = (o, put) => { let box = 0; const u = [0, 0, 0]; for (let c = 0; c < 3; c++) { const v = (from[o + c] - lo[c]) / H + 2, k = Math.floor(v); u[c] = v - k; box += k * step[c]; } for (let e = 0; e < 8; e++) { let w = 1, b = box; for (let c = 0; c < 3; c++) if (e >> c & 1) { w *= u[c]; b += step[c]; } else w *= 1 - u[c]; if (w) put(b * 4, w); } };
    for (let o = 0; o < n; o += 3) at(o, (b, w) => { for (let c = 0; c < 3; c++) G[b + c] += (to[o + c] - from[o + c]) * w; G[b + 3] += w; });
    for (let k = 0; k < 4; k++) for (const s of step) { const d = s * 4; for (let i = 0; i < size * 4; i++) Q[i] = G[i] * 2 + (G[i - d] || 0) + (G[i + d] || 0); [G, Q] = [Q, G]; }
    for (let o = 0; o < n; o += 3) { const v = [0, 0, 0, 0]; at(o, (b, w) => { for (let c = 0; c < 4; c++) v[c] += G[b + c] * w; }); for (let c = 0; c < 3; c++) to[o + c] = from[o + c] + v[c] / v[3]; }
  }
  /** Cloth that hangs goes on down from where the body has grown under it, and not in again beneath a belly: whatever it is further out at one height, all the way round, it is
      nearly that a little lower down (`slope`: how much less for each metre, in front and behind). For somebody of the usual shape nothing moves. `high`: from where it hangs. `skip`: 1 for the points it doesn't count (sleeves). */
  static hang(from, to, mid, high, slope = [.08, .4], skip = null) {
    const A = 48, H = .015, n = from.length / 3; let low = 9, most = 0; for (let i = 0; i < n * 3; i++) most = Math.max(most, Math.abs(to[i] - from[i])); if (most < 1e-4) return; for (let i = 1; i < n * 3; i += 3) low = Math.min(low, from[i]);
    const ROWS = Math.ceil((high - low) / H) + 2; if (ROWS < 4) return; const G = new Float32Array(ROWS * A), W = new Float32Array(ROWS * A), Q = new Float32Array(ROWS * A); const at = (o) => { const x = from[o], z = from[o + 2] - mid, r = Math.hypot(x, z) || 1; return [(Math.atan2(x, z) / (2 * Math.PI) + 1) % 1 * A, (high - from[o + 1]) / H, x / r, z / r]; };
    for (let o = 0; o < n * 3; o += 3) { if (from[o + 1] > high + H || skip?.[o / 3]) continue; const [a, b, sx, sz] = at(o), d = (to[o] - from[o]) * sx + (to[o + 2] - from[o + 2]) * sz, r = Math.max(0, Math.min(ROWS - 1, Math.round(b))) * A + Math.round(a) % A; G[r] += d; Q[r] += Math.hypot(from[o], from[o + 2] - mid); W[r]++; }
    // (a place with no thread of its own is like those beside it)
    const filled = (G) => { for (let i = 0; i < ROWS * A; i++) G[i] = W[i] ? G[i] / W[i] : NaN; for (let k = 0; k < 24 && G.some(Number.isNaN); k++) { const was = G.slice(); for (let r = 0; r < ROWS; r++) for (let a = 0; a < A; a++) if (Number.isNaN(was[r * A + a])) { let v = 0, c = 0; for (const j of [r * A + (a + 1) % A, r * A + (a + A - 1) % A, r ? (r - 1) * A + a : -1, r < ROWS - 1 ? (r + 1) * A + a : -1]) if (j >= 0 && !Number.isNaN(was[j])) { v += was[j]; c++; } if (c) G[r * A + a] = v / c; } } return G.map((v) => v || 0); };
    const evened = (G, times) => { for (let k = 0; k < times; k++) { const m = G.slice(); for (let r = 0; r < ROWS; r++) for (let a = 0; a < A; a++) G[r * A + a] = (m[r * A + a] * 2 + m[r * A + (a + 1) % A] + m[r * A + (a + A - 1) % A] + m[Math.max(0, r - 1) * A + a] + m[Math.min(ROWS - 1, r + 1) * A + a]) / 6; } return G; };
    const was = evened(filled(G), 4), rest = filled(Q), now = was.slice();
    // to the sides too: from the edge of a belly it goes evenly on to the hips
    for (let r = 0; r < ROWS; r++) for (const by of [1, -1]) for (let k = 0, a = 0; k < A * 2; k++) { const b = (a + by + A) % A, less = .3 * 2 * Math.PI / A * (rest[r * A + a] || .15); now[r * A + b] = Math.max(now[r * A + b], now[r * A + a] - less); a = b; }
    for (let a = 0; a < A; a++) { const less = (slope[1] + (slope[0] - slope[1]) * Math.min(1, Math.max(0, Math.cos(a / A * 2 * Math.PI) + .5))) * H; for (let r = 1; r < ROWS; r++) now[r * A + a] = Math.max(now[r * A + a], now[(r - 1) * A + a] - less); }
    const more = evened(now.map((v, i) => (v > 0 ? v - was[i] : 0)), 6);
    const go = evened(was.map((v, i) => v + more[i]), 4);
    // where it hangs free it lies even, whatever the skin under it does
    for (let o = 0; o < n * 3; o += 3) {
      if (from[o + 1] > high || skip?.[o / 3]) continue; const [a, b, sx, sz] = at(o), r = Math.min(ROWS - 2, Math.floor(b)), v = b - r, q = Math.floor(a) % A, u = a - Math.floor(a), read = (G) => (G[r * A + q] * (1 - u) + G[r * A + (q + 1) % A] * u) * (1 - v) + (G[(r + 1) * A + q] * (1 - u) + G[(r + 1) * A + (q + 1) % A] * u) * v;
      const free = Math.min(1, read(more) / .008), d = (to[o] - from[o]) * sx + (to[o + 2] - from[o + 2]) * sz, g = Math.max(-.003, read(go) - d) * free; to[o] += sx * g; to[o + 2] += sz * g;
    }
  }
  /** For a skirt: from each point of its front to where it would lie on the legs, and which leg (0 right, 1 left). */
  lap(figure, pos, nor, from, tri, mid, lift = 0, apart = 0) {
    const B = figure.pos, N = figure.nor, out = new Float32Array(this.n * 4);
    for (let i = 0; i < this.n; i++) {
      let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0;
      for (let j = this.start[i]; j < this.start[i + 1]; j++) { const p = this.ix[j] * 3, w = this.we[j]; x += B[p] * w; y += B[p + 1] * w; z += B[p + 2] * w; a += N[p] * w; b += N[p + 1] * w; c += N[p + 2] * w; }
      const o = i * 3, len = Math.hypot(a, b, c) || 1, off = ((pos[o] - x) * a + (pos[o + 1] - y) * b + (pos[o + 2] - z) * c) / len, l = (.018 + .34 * Math.max(0, off)) / len, g = Math.min(1, Math.max(0, ((pos[o + 2] - mid) / (Math.hypot(pos[o], pos[o + 2] - mid) || 1) + .35) / .6)) * Math.min(1, Math.max(0, (from - pos[o + 1]) / .12));
      if (lift) { const k = lift * g / len * (apart ? Math.min(1, Math.max(0, (Math.abs(pos[o]) - .02) / apart)) : 1); out[i * 4] = a * k; out[i * 4 + 1] = b * k; out[i * 4 + 2] = c * k; out[i * 4 + 3] = Math.min(1, Math.max(0, pos[o] / .16 + .5)); continue; }   // (a top is only moved in or out, all its layers alike. `apart`: not in the middle, so many metres to either side, where there is no thigh for it to go behind and a jacket went in to the front of the trousers)
      out[i * 4] = (x + a * l - pos[o]) * g; out[i * 4 + 1] = (y + b * l - pos[o + 1]) * g * .3; out[i * 4 + 2] = (z + c * l - pos[o + 2]) * g; out[i * 4 + 3] = Math.min(1, Math.max(0, pos[o] / .16 + .5));
    }
    // evened out over the cloth, and the pleats let down flat, so that it lies whole over the lap
    const sum = new Float32Array(this.n * 3), { start, to: J } = this.after ??= besideOf(tri, this.n, false), even = (A, w, m, times) => {
      for (let k = 0; k < times; k++) {
        for (let i = 0, o = 0; i < this.n; i++, o += 3) { let x = 0, y = 0, z = 0; for (let j = start[i], e = start[i + 1]; j < e; j++) { const q = J[j] * w; x += A[q]; y += A[q + 1]; z += A[q + 2]; } sum[o] = x; sum[o + 1] = y; sum[o + 2] = z; }
        for (let i = 0; i < this.n; i++) { const c = start[i + 1] - start[i]; if (c) for (let e = 0; e < 3; e++) A[i * w + e] = A[i * w + e] * (1 - m) + sum[i * 3 + e] / c * m; }
      }
    };
    if (lift) { even(out, 4, .6, 6); return out; } const flat = Float32Array.from(pos); even(flat, 3, .6, 16); even(out, 4, .6, 20);
    for (let i = 0; i < this.n; i++) { const o = i * 3, g = Math.min(1, Math.max(0, (from - pos[o + 1]) / .12)); out[i * 4] += (flat[o] - pos[o]) * g; out[i * 4 + 2] += (flat[o + 2] - pos[o + 2]) * g; }
    return out;
  }
  /** For a skirt, a dress or a long coat on somebody sitting: from each point to where it lies over the lap, or under it, and which leg (0 right, 1 left). Cloth goes straight
      over from the one thigh to the other and never down between them: at every height it lies on the tightest round shape that holds both legs. `knee`: how high that is, where a bent knee stands out. `under`: other clothes it lies over; `skirt`: whether those lie over the lap in the same way (trousers don't). `lift`: how much further off the legs its front lies (`lap` in its file). */
  onLap(figure, pos, from, tri, mid, knee, under = null, split = false, skirt = under, lift = 0) {
    const n = this.n, out = new Float32Array(n * 4), H = .02, A = 48, ROWS = Math.ceil((from + .06) / H) + 1, far = new Float32Array(ROWS * A).fill(-9), co = [], si = [], step = 2 * Math.PI / A; for (let a = 0; a < A; a++) { co.push(Math.cos(a * step)); si.push(Math.sin(a * step)); }
    const C = 44, W = .015, top = new Float32Array(ROWS * C).fill(-9);   // (how far forward the legs come, place by place: 1.5 cm across, 2 cm up)
    const hold = (P, wide) => { for (let i = 0; i < P.length; i += 3) { const y = P[i + 1], x = P[i], z = P[i + 2] - mid; if (y > from + .06 || y < 0 || Math.abs(x) > wide) continue; const row = Math.min(ROWS - 1, Math.floor(y / H)), r = row * A, c = row * C + Math.max(0, Math.min(C - 1, Math.round(x / W + (C - 1) / 2))); if (z > top[c]) top[c] = z; for (let a = 0; a < A; a++) { const d = x * si[a] + z * co[a]; if (d > far[r + a]) far[r + a] = d; } } };
    hold(figure.pos, .30); if (under) hold(under, .30);   // (at rest the hands are wider out than this)
    for (let a = 0; a < A; a++) { const row = new Float32Array(ROWS); for (let r = 0; r < ROWS; r++) { let m = -9; for (let q = Math.max(0, r - 1); q <= Math.min(ROWS - 1, r + 1); q++) m = Math.max(m, far[q * A + a]); row[r] = m; } for (let r = 0, k = Math.min(ROWS - 1, Math.floor((knee + .02) / H)); r < ROWS; r++) far[r * A + a] = r < k && co[a] > 0 ? Math.max(row[r], row[k]) : row[r]; }   // (and in front straight down from the knees)
    for (let k = 0; k < 2; k++) { const was = top.slice(); for (let r = 0; r < ROWS; r++) for (let c = 0; c < C; c++) { let m = -9; for (let a = Math.max(0, r - 1); a <= Math.min(ROWS - 1, r + 1); a++) for (let b = Math.max(0, c - (k ? 0 : 1)); b <= Math.min(C - 1, c + (k ? 0 : 1)); b++) m = Math.max(m, was[a * C + b]); top[r * C + c] = m; } }
    if (split) for (let r = 0; r < ROWS; r++) for (const side of [1, -1]) for (let c = side > 0 ? C - 2 : 1; side > 0 ? c >= C / 2 : c < C / 2; c -= side) if (top[r * C + c + side] > -8) top[r * C + c] = Math.max(top[r * C + c], top[r * C + c + side] - .45 * W);   // (a coat is stiff: past the inside of a leg its open edge goes on nearly level, and not straight down where there is no leg)
    const flat = Float32Array.from(pos), { start, to: J } = this.beside3 ??= sides3(tri, n), even = (P, w, m, times) => { const sum = new Float32Array(n * 3); for (let k = 0; k < times; k++) { for (let i = 0; i < n; i++) { const c = start[i + 1] - start[i]; let x = 0, y = 0, z = 0; for (let j = start[i]; j < start[i + 1]; j++) { const q = J[j] * w; x += P[q]; y += P[q + 1]; z += P[q + 2]; } sum[i * 3] = c ? x / c : P[i * w]; sum[i * 3 + 1] = c ? y / c : P[i * w + 1]; sum[i * 3 + 2] = c ? z / c : P[i * w + 2]; } for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) P[i * w + e] += (sum[i * 3 + e] - P[i * w + e]) * m; } };
    even(flat, 3, .6, 16); const wide = skirt || split ? pos : Float32Array.from(flat), pleat = new Float32Array(n * 3); if (wide !== pos) { even(wide, 3, .6, 30); for (let i = 0; i < n; i++) if (Math.abs(pos[i * 3]) < .2 && pos[i * 3 + 2] > mid) pleat[i * 3] = Math.min(1, Math.max(0, (Math.abs(wide[i * 3 + 2] - pos[i * 3 + 2]) - .005) / .009)); even(pleat, 3, .6, 10); }   // (a deep pleat has both its sides in one place, seen from in front: laid flat, they lie beside each other)
    const smooth = (q) => { const c = Math.min(1, Math.max(0, q)); return c * c * (3 - 2 * c); }; let hem = 9; for (let i = 1; i < pos.length; i += 3) if (pos[i] < hem) hem = pos[i]; const short = split ? 1 : smooth((hem - knee + .12) / .06), below = knee - .06 - .10 * short;   // (how far down its back lies under the thighs. One that ends about the knee does so to its hem, or that hangs down between her calves in a bunch; a longer one hangs from the knees)
    for (let i = 0; i < n; i++) {
      const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2] - mid, r0 = Math.hypot(x, z) || 1e-3, ahead = Math.min(1, Math.max(0, (z / r0 + .35) / .6)), g = (ahead + (1 - ahead) * .85 * Math.min(1, Math.max(0, (y - below) / .12))) * Math.min(1, Math.max(0, (from - y) / .12)); out[i * 4 + 3] = Math.min(1, Math.max(0, x / .16 + .5)); if (g <= 0) continue;
      const u = x / r0, v = z / r0, f = Math.min(ROWS - 1.001, Math.max(0, y / H - .5)), q = Math.floor(f), t = f - q; let r = 9; for (let a = 0; a < A; a++) { const c = u * si[a] + v * co[a]; if (c < .15) continue; const h = far[q * A + a] * (1 - t) + far[(q + 1) * A + a] * t; if (h > -8) r = Math.min(r, h / c); }
      if (r > 8) continue; const fold = r0 - Math.hypot(flat[o], flat[o + 2] - mid), at = r + (under ? .018 : LAP) + lift + .010 * ahead * Math.exp(-(((y - knee - .02) / .07) ** 2)), free = .10 + .50 * Math.min(1, Math.max(0, (knee + .02 - y) / .14)), calm = skirt || split ? 1 : 1 - .8 * smooth((v - .1) / .5) * smooth((y - knee + .05) / .05), most = Math.min(r0, at + calm * (.25 * fold + free * Math.max(0, r0 - at))), to = most;   // (from the knees down it hangs, as wide as it is cut; over the lap its folds lie nearly flat, or its hem would be ragged there)
      // in front it goes straight back on to the legs, and hardly inwards: its threads follow the one leg or the other by where they were, and must not pass each other
      const s = Math.min(1, Math.max(0, (v - .3) / .4)), deep = wide === pos ? 0 : lift ? 1 : Math.max(Math.min(1, pleat[o] * 2.5), smooth((.09 - Math.abs(x)) / .04)), X = (x + (wide[o] - x) * s * deep) * (.12 * to / r0 + .88), k = skirt && !split ? 0 : s * s * (3 - 2 * s); let Z = 9; if (k) for (let a = 0; a < A; a++) { if (co[a] < .2) continue; const h = far[q * A + a] * (1 - t) + far[(q + 1) * A + a] * t; if (h > -8) Z = Math.min(Z, (h - X * si[a]) / co[a]); } if (k) { const c = Math.min(C - 1.001, Math.max(0, X / W + (C - 1) / 2)), d = Math.floor(c), e = c - d, on = (r) => top[r * C + d] * (1 - e) + top[r * C + d + 1] * e, lie = Math.max(-9, on(q) * (1 - t) + on(q + 1) * t); if (split) { const b = Math.min(ROWS - 1, Math.floor((knee + .02) / H)), near = Math.min(1, Math.max(0, 1 - Math.abs(X) / .05)); Z = (y < knee + .02 ? Math.max(lie, on(b)) : lie) + .010 + .024 * Math.min(1, Math.max(0, (y - from + .24) / .16)) - .016 * near * near; } /* (an open coat: each side lies on its own leg, and its edge falls between them) */ else Z = Math.max(lie + (under ? .004 : .002), Z - SAG * Math.min(1, Math.max(0, (y - knee) / .10)) * Math.min(1, Math.max(0, (from - .06 - y) / .16))); }   // (it sinks a little between the thighs, and lies on them where a hand would)
      Z = Math.max(v * to * .55, Math.min(z + Math.max(0, wide[o + 2] - mid - z) * deep, Z + (to - r) * (split ? .15 : 1))) + lift;   // (the bottom of a pleat comes up on to the lap too)
      out[i * 4] = ((X - x) * k + u * (to - r0) * (1 - k)) * g; out[i * 4 + 2] = ((Z - z) * k + v * (to - r0) * (1 - k)) * g;
      if (short && v < 0) { const b = Math.floor((knee + .05) / H), h = q < b ? far[b * A + A / 2] : far[q * A + A / 2] * (1 - t) + far[(q + 1) * A + A / 2] * t; if (h > -8) out[i * 4 + 2] += (-h - (under ? .032 : .010) + (under ? .03 : .12) * (z - flat[o + 2] + mid) - z - out[i * 4 + 2]) * short * smooth(-v * 2 - .4) * smooth((.32 - Math.abs(x)) / .07) * smooth((from - .10 - y) / .12); }   // (between the thighs its folds lie flat on the seat, one beside the other)
      const end = knee + (split ? .06 : .16); if ((split || under) && v < 0 && y < end) out[i * 4 + 1] += (end - y) * .97 * smooth(-v * 2 - .2) * smooth((.24 - Math.abs(x)) / .10);   // (a long coat's back ends at the edge of the seat: it would go through that, and hang between her calves)
    }
    if (split) { const lain = out.slice(); even(lain, 4, .6, 12); for (let i = 0; i < n; i++) { const o = i * 4, m = smooth((pos[i * 3 + 2] - mid) / .05) * smooth((from + .02 - pos[i * 3 + 1]) / .06) * smooth((.14 - Math.abs(pos[i * 3])) / .06); for (let e = 0; e < 3; e++) out[o + e] += (lain[o + e] - out[o + e]) * m; } }   // (the open edges run evenly down the legs: from thread to thread the depth between the thighs changes so fast that they came out jagged, with a corner folded over)
    return out;
  }
  /** For a top cut loose (`falls` in its file) on somebody sitting: from each point low on its front and sides to where it lies on what is worn beneath it, or on the skin (`on`: { pos, nor, I, W }), `gap` over it.
      The sides come in on to the hips. The front comes down over the belly, and from where it meets the legs (`hip`: the joint) it goes forward on them, so that the hem lies across the lap, whole.
      It is worked out as they sit (the legs lifted by `seat`, see seatOf) and brought back by the bones each point follows (`bones`: { I, W }; `leg`: which of them are the legs'). `hems`: the strips turned in, which are left out (Tie.follow). `lie`: how far over the legs the front lies. `dip`: see DIP. */
  rests(on, pos, nor, bones, leg, from, tri, hip, hems, lie = LIE, gap = .007, seat = SEAT, dip = DIP.her) {
    const turnedIn = new Set(hems?.filter((_, i) => i % 4 === 0)), n = this.n, out = new Float32Array(n * 4), P = on.pos, N = on.nor, [, hy, hz] = hip, soft = (v) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); }, share = (b, i) => { let v = 0; for (let k = i * 4; k < i * 4 + 4; k++) if (leg[b.I[k]]) v += b.W[k]; return v / 255; };
    // where a point beside the joint goes, by how much of it is the legs': [a, b, c, d] of (z, y), as the graphics card does it (skeleton.js)
    const turned = (w) => { const h = Math.atan2(w * Math.sin(seat / 2), 1 - w + w * Math.cos(seat / 2)) * 2, c = .72 * Math.cos(h) + .28 * (1 - w + w * Math.cos(seat)), q = .72 * Math.sin(h) + .28 * w * Math.sin(seat); return [c, -q, q, c]; };
    // the lap: how high the legs come, 1.5 cm by 1.5 cm across and forward; between the two it is spanned, a little lower
    const S = .015, X = 31, F = 34, lap = new Float32Array(X * F).fill(-9), mid = (X - 1) / 2;
    for (let j = 0; j < P.length / 3; j++) { const o = j * 3; if (P[o + 1] > hy + .14 || P[o + 1] < hy - .5) continue; const [a, b, c, d] = turned(share(on, j)), z = P[o + 2] - hz, y = P[o + 1] - hy; if (N[o + 2] * c + N[o + 1] * d < .25) continue; const f = Math.round((a * z + b * y) / S), x = Math.round(P[o] / S + mid); if (f < 0 || f >= F || x < 0 || x >= X) continue; lap[f * X + x] = Math.max(lap[f * X + x], c * z + d * y); }
    { const was = lap.slice(); for (let f = 0; f < F; f++) for (let x = 0; x < X; x++) { let m = was[f * X + x]; if (m > -1) continue; for (let a = Math.max(0, f - 1); a <= Math.min(F - 1, f + 1); a++) for (let b = Math.max(0, x - 1); b <= Math.min(X - 1, x + 1); b++) m = Math.max(m, was[a * X + b]); lap[f * X + x] = m; } }
    for (let f = 0; f < F; f++) { const row = lap.subarray(f * X, f * X + X); let l = 0, r = X - 1; for (let x = 0; x <= mid; x++) { if (row[x] > row[l]) l = x; if (row[X - 1 - x] > row[r]) r = X - 1 - x; } if (row[l] < -1 || row[r] < -1) continue; const deep = dip > .1 ? dip + 4 * Math.max(0, (row[l] + row[r]) / 2 - STOUT) : dip; for (let x = l; x <= r; x++) { const t = r > l ? (x - l) / (r - l) : 0; row[x] = Math.max(row[x], row[l] * (1 - t) + row[r] * t - deep * t * (1 - t)); } }   // (between a big man's thighs, that stand higher, it hangs that much deeper: his waistband is no higher for them)
    const legsAt = lap.slice(), evened = () => { const was = lap.slice(); for (let f = 0; f < F; f++) for (let x = 0; x < X; x++) { if (was[f * X + x] < -1) continue; let m = 0, c = 0; for (let a = Math.max(0, f - 1); a <= Math.min(F - 1, f + 1); a++) for (let b = Math.max(0, x - 1); b <= Math.min(X - 1, x + 1); b++) if (was[a * X + b] > -1) { m += was[a * X + b]; c++; } lap[f * X + x] = m / c; } }; evened(); evened(); evened();
    for (let i = 0; i < X * F; i++) lap[i] = Math.max(lap[i], legsAt[i]); evened(); for (let i = 0; i < X * F; i++) lap[i] = Math.max(lap[i], legsAt[i] - .001);   // (never lower than the legs themselves: a stout thigh is rounder than that)
    const high = (x, f) => { const u = Math.min(X - 1.001, Math.max(0, x / S + mid)), v = Math.min(F - 1.001, Math.max(0, f / S)), a = Math.floor(u), b = Math.floor(v); let m = 0, c = 0; for (const [i, j, w] of [[a, b, (1 - u + a) * (1 - v + b)], [a + 1, b, (u - a) * (1 - v + b)], [a, b + 1, (1 - u + a) * (v - b)], [a + 1, b + 1, (u - a) * (v - b)]]) if (lap[j * X + i] > -1) { m += lap[j * X + i] * w; c += w; } return c > .01 ? m / c : null; };
    // the sides: in on to what is beneath them
    const C = .03, cell = (v) => Math.floor(v / C), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, grid = new Map(); for (let j = 0; j < P.length; j += 3) { if (P[j + 1] > from + .08 || P[j + 1] < from - .4) continue; const k = key(cell(P[j]), cell(P[j + 1]), cell(P[j + 2])), l = grid.get(k); if (l) l.push(j); else grid.set(k, [j]); }
    const near = (x, y, z, o, R) => { let best = 9, at = -1; const X = cell(x), Y = cell(y), Z = cell(z); for (let a = X - R; a <= X + R; a++) for (let b = Y - R; b <= Y + R; b++) for (let c = Z - R; c <= Z + R; c++) for (const j of grid.get(key(a, b, c)) ?? []) { if (N[j] * nor[o] + N[j + 1] * nor[o + 1] + N[j + 2] * nor[o + 2] < .2) continue; const d = (P[j] - x) ** 2 + (P[j + 1] - y) ** 2 + (P[j + 2] - z) ** 2; if (d < best) { best = d; at = j; } } return at; };
    const to = new Float32Array(n * 3), g = new Float32Array(n), { start, to: J } = this.cloth ??= sides3(tri.filter((_, t) => { t -= t % 3; return !turnedIn.has(tri[t]) && !turnedIn.has(tri[t + 1]) && !turnedIn.has(tri[t + 2]); }), n), even = (times) => { const s = new Float32Array(n * 3); for (let k = 0; k < times; k++) { for (let i = 0; i < n; i++) { const c = start[i + 1] - start[i]; for (let e = 0; e < 3; e++) { let v = 0; for (let j = start[i]; j < start[i + 1]; j++) v += to[J[j] * 3 + e]; s[i * 3 + e] = c ? v / c : to[i * 3 + e]; } } for (let i = 0; i < n * 3; i++) to[i] += (s[i] - to[i]) * .6; } };
    for (let i = 0; i < n; i++) {
      const o = i * 3, z = pos[o + 2] - hz, r = Math.hypot(pos[o], z) || 1; out[i * 4 + 3] = Math.min(1, Math.max(0, pos[o] / .16 + .5)); g[i] = Math.min(1, Math.max(0, (z / r + .45) / .5)) * Math.min(1, Math.max(0, (from - pos[o + 1]) / .10)); if (!g[i]) continue;
      const j = near(pos[o], pos[o + 1], pos[o + 2], o, 3); if (j < 0) { g[i] = 0; continue; } const d = (pos[o] - P[j]) * N[j] + (pos[o + 1] - P[j + 1]) * N[j + 1] + (pos[o + 2] - P[j + 2]) * N[j + 2] - gap; if (d > 0) for (let c = 0; c < 3; c++) to[o + c] = -N[j + c] * d * g[i];
    }
    even(8);
    for (let k = 0; k < 3; k++) { for (let i = 0; i < n; i++) { if (!g[i]) continue; const o = i * 3, x = pos[o] + to[o], y = pos[o + 1] + to[o + 1], z = pos[o + 2] + to[o + 2], j = near(x, y, z, o, 1); if (j < 0) continue; const d = gap - (x - P[j]) * N[j] - (y - P[j + 1]) * N[j + 1] - (z - P[j + 2]) * N[j + 2]; if (d > 0) for (let c = 0; c < 3; c++) to[o + c] += N[j + c] * d; } if (k < 2) even(1); }
    // over a knitted band the cloth bulges, and laid out over the lap it would cover it: how much further forward it is than it may be, for what is below it (`more`), 1.5 cm across by 2 cm up, evened out so that its folds stay
    const V = 30, foot = hy - .34, front = new Float32Array(X * V), many = new Float32Array(X * V), more = new Float32Array(X * V), ahead = Float32Array.from({ length: n }, (_, i) => nor[i * 3 + 2]);
    for (let k = 0; k < 8; k++) { const was = ahead.slice(); for (let i = 0; i < n; i++) { let v = was[i], c = 1; for (let j = start[i]; j < start[i + 1]; j++) { v += was[J[j]]; c++; } ahead[i] = v / c; } }   // (which way the cloth faces as a whole: the side of a fold goes with the rest of it, or it would tear there)
    for (let i = 0; i < n; i++) { const o = i * 3, a = Math.round(pos[o] / S + mid), b = Math.round((pos[o + 1] - foot) / .02); if (turnedIn.has(i) || ahead[i] < .1 || pos[o + 2] < hz || a < 0 || a >= X || b < 0 || b >= V) continue; for (let c = Math.max(0, a - 2); c <= Math.min(X - 1, a + 2); c++) { const w = [1, .7, .3][Math.abs(c - a)]; front[b * X + c] += pos[o + 2] * w; many[b * X + c] += w; } }
    for (let c = 0; c < X; c++) { let last = -1, most = 0; for (let b = 0; b < V; b++) { const k = b * X + c; if (!many[k]) { front[k] = NaN; continue; } const z = front[k] / many[k]; front[k] = z; most = last < 0 ? z : Math.min(z, most + (foot + b * .02 < hy + .06 ? .1 : .5) * .02 * (b - last)); more[k] = z - most; last = b; } }
    const read = (grid, x, y, none) => { const u = Math.min(X - 1.001, Math.max(0, x / S + mid)), v = Math.min(V - 1.001, Math.max(0, (y - foot) / .02)), a = Math.floor(u), b = Math.floor(v), k = b * X + a; let m = 0, c = 0; for (const [q, w] of [[k, (1 - u + a) * (1 - v + b)], [k + 1, (u - a) * (1 - v + b)], [k + X, (1 - u + a) * (v - b)], [k + X + 1, (u - a) * (v - b)]]) if (many[q]) { m += grid[q] * w; c += w; } return c > .01 ? m / c : none; };
    // the front
    const bend = (t) => .012 * Math.log1p(Math.exp(Math.min(40, t / .012)));   // (a soft edge where it turns from the belly on to the legs)
    for (let i = 0; i < n; i++) {
      const o = i * 3, z = pos[o + 2] - hz, y = pos[o + 1] - hy, k = soft(z / .06) * soft((2.14 * hip[0] - Math.abs(pos[o])) / .05) * soft((.24 - y) / .04) * soft((ahead[i] - .05) / .35); if (!k) continue; const edge = high(pos[o], z); if (edge === null) continue;
      const u = edge + lie - y, whole = read(front, pos[o], pos[o + 1], pos[o + 2]) - hz, f = z + (whole - z) * .7 * soft((edge + .06 - y) / .06) - read(more, pos[o], pos[o + 1], 0) + EASE * bend(u), h = high(pos[o], f) ?? edge, [a, b, c, d] = turned(share(bones, i)), m = a * d - b * c, q = h + lie + bend(-u), Z = (d * f - b * q) / m, Y = (a * q - c * f) / m;
      to[o] *= 1 - k; to[o + 1] += (Y - y - to[o + 1]) * k; to[o + 2] += (Z - z - to[o + 2]) * k;
    }
    // the back stays behind them, no lower than the seat, and does not turn under with the legs: one would see it between the thighs
    for (let i = 0; i < n; i++) {
      const o = i * 3, z = pos[o + 2] - hz, y = pos[o + 1] - hy, k = soft((.01 - z) / .05) * soft((.08 - y) / .06); if (!k) continue; const [a, b, c, d] = turned(share(bones, i)), m = a * d - b * c, q = Math.max(y, -.045 + (y + .045) * .2);
      to[o] *= 1 - k; to[o + 1] += ((a * q - c * z) / m - y - to[o + 1]) * k; to[o + 2] += ((d * z - b * q) / m - z - to[o + 2]) * k;
    }
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) out[i * 4 + c] = to[i * 3 + c]; return out;
  }
  /** The strips turned in lie a little further under where the cloth bends over a lap (`to`: as from `rests`), or they would come through it in the bend. */
  under(d, to, nor, by = .006) {
    const B = d.behind, w = d.behindW; if (!B) return;
    for (let i = 0; i < w.length / 3; i++) { if (w[i * 3] === 255) continue; const p = B[i * 4] * 4, q = B[i * 4 + 1] * 3, much = Math.min(1, Math.hypot(to[p], to[p + 1], to[p + 2]) / .03) * by; for (let c = 0; c < 3; c++) to[p + c] -= nor[q + c] * much; }
  }
  /** The same for what is pressed in under a jacket (`was`: the points before that). */
  static tuck(d, was, pos, nor, by = .004) {
    const B = d.behind, w = d.behindW; if (!B) return;
    for (let i = 0; i < w.length / 3; i++) { if (w[i * 3] === 255) continue; const p = B[i * 4] * 3, q = B[i * 4 + 1] * 3, much = Math.min(1, Math.hypot(pos[p] - was[p], pos[p + 1] - was[p + 1], pos[p + 2] - was[p + 2]) / .01) * by; for (let c = 0; c < 3; c++) pos[p + c] -= nor[q + c] * much; }
  }
  /** The bones each point follows: those of its body points, put right by `rule`, then evened out along the cloth itself (`tri`), so that threads side by side go
      the same way and nothing tears. The four strongest are kept. */
  bones(...how) { return atOnce(this.boning(...how)); }
  /** The same a little at a time. */
  *boning(figure, rule, tri = null, times = 14) {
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
        yield; next.fill(0);
        for (let t = 0; t < tri.length; t += 3) { const a = tri[t] * nb, b = tri[t + 1] * nb, c = tri[t + 2] * nb; for (const q of on) { const x = all[a + q], y = all[b + q], z = all[c + q]; if (x || y || z) { next[a + q] += y + z; next[b + q] += x + z; next[c + q] += x + y; } } }
        for (let i = 0; i < n; i++) { let much = k < 3 ? 1 : 0; if (!much) for (const q of arms) much += all[i * nb + q] / 255 * 8; if (!(much > .02)) { for (const q of on) next[i * nb + q] = all[i * nb + q]; continue; } for (const q of on) { const o = i * nb + q; next[o] = many[i] ? all[o] * .4 + next[o] / many[i] * .6 : all[o]; } }
        [all, next] = [next, all];
      }
    }
    for (let i = 0; i < n; i++) {
      if (i % 512 === 0) yield; const sum = all.subarray(i * nb, (i + 1) * nb); let left = 255; const top = [];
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

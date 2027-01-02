/*! Open Historia — made worlds: the Hosts and the Keepers in the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Machines built like people. A Host: a calm white face with fine seams, pale tailored clothes. A Keeper: a head taller, a smooth mask, a dark coat to the ground. Target pictures 1 and 3 of docs/design/races/cities/ordin.md.
// Their bodies are drawn here out of rings of cloth; only the Hosts' face comes from a file (scripts/space-age/ordin/bakeHead.mjs). Many share one body and are drawn in one call, in three finenesses.
// How they walk is worked out for each point as it is drawn: legs from the hip and the knee, the coat with the leg that is under it, arms against them. Nobody has bones.
import { BufferAttribute, BufferGeometry, Frustum, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, MeshStandardMaterial, Sphere, Vector3 } from "three";
import { lineOf } from "../city.js";
import { fitted } from "../look.js";
import { hash, mix } from "../noise.js";
import { STANDING, WALKS } from "./ordinPlan.js";
import { SHINES } from "./ordinSkin.js";

const TURN = Math.PI * 2, CLOTH = 0, WHITE = 1, MACHINE = 2, STEEL = 3, SHOE = 4, LINING = 5, MASK = 6, soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, HIP = 0.93, SHOULDER = 1.43;
/** How long a step of both legs is, in metres, and how fast they go. */
export const STRIDE = 1.24, PACE = 1.05;

// ---- Clay: points, what they are made of, and how they go ----
const clay = () => {
  const at = [], on = [], go = [], order = [], point = (p, kind, u, v, g) => { at.push(...p); on.push(kind, u, v); go.push(...g); return at.length / 3 - 1; }, still = () => [0, 0, 0];
  const it = {
    /** A skin over rings: `p(u, v)` gives a point; `g(p)` how it goes: [with which leg, how far it is below the knee, with which arm]. Where its ends meet, they meet. */
    skin(p, nu, nv, kind, g = still, flip = false) { const first = at.length / 3; for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) { const q = p(i / nu, j / nv); point(q, typeof kind === "function" ? kind(i / nu, j / nv, q) : kind, i / nu, j / nv, g(q, i / nu, j / nv)); } for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = first + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (flip) order.push(a, c, b, b, c, d); else order.push(a, b, c, b, d, c); } return it; },
    /** Rings one above the other: rows [y, half as wide, half as deep, how far forward, how square (2: round)], from below. `more(a, y, t)`: how much farther out. a = 0 is in front. */
    rings(rows, nu, nv, kind, g, more = () => 0, { x = 0, flip = false } = {}) {
      const val = (t, c) => { const s = t * (rows.length - 1), k = Math.min(rows.length - 2, Math.floor(s)), f = s - k, [a, b, d, e] = [rows[Math.max(0, k - 1)][c], rows[k][c], rows[k + 1][c], rows[Math.min(rows.length - 1, k + 2)][c]]; return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); };
      return it.skin((u, v) => { const a = u * TURN, y = val(v, 0), e = 2 / val(v, 4), s = Math.sin(a), c = Math.cos(a), px = Math.sign(s) * Math.abs(s) ** e * val(v, 1), pz = Math.sign(c) * Math.abs(c) ** e * val(v, 2), l = Math.hypot(px, pz) || 1, r = more(a, y, v); return [x + px + (px / l) * r, y, pz + (pz / l) * r + val(v, 3)]; }, nu, nv, kind, g, flip);
    },
    /** A tube along points, each with its own thickness: [x, y, z, r]. Round at both ends if `shut`. */
    tube(points, nu, nv, kind, g, { more = () => 0, shut = false } = {}) {
      const val = (t, c) => { const s = t * (points.length - 1), k = Math.min(points.length - 2, Math.floor(s)), f = s - k, [a, b, d, e] = [points[Math.max(0, k - 1)][c], points[k][c], points[k + 1][c], points[Math.min(points.length - 1, k + 2)][c]]; return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); };
      return it.skin((u, v) => { const a = u * TURN, t = shut ? 0.5 - 0.5 * Math.cos(v * Math.PI) : v, p = [0, 1, 2].map((c) => val(t, c)), q = [0, 1, 2].map((c) => val(Math.min(1, t + 0.01), c) - val(Math.max(0, t - 0.01), c)), l = Math.hypot(...q) || 1, w = q.map((c) => c / l), s0 = Math.abs(w[2]) < 0.95 ? [w[1], -w[0], 0] : [1, 0, 0], m = Math.hypot(...s0) || 1, s = s0.map((c) => c / m), o = [w[1] * s[2] - w[2] * s[1], w[2] * s[0] - w[0] * s[2], w[0] * s[1] - w[1] * s[0]], r = (val(t, 3) + more(a, t)) * (shut ? Math.sin(Math.max(0.001, Math.min(Math.PI - 0.001, v * Math.PI))) ** 0.6 : 1); return p.map((c, i) => c + (s[i] * Math.cos(a) + o[i] * Math.sin(a)) * r); }, nu, nv, kind, g);
    },
    ball([x, y, z], [rx, ry, rz], nu, nv, kind, g) { return it.skin((u, v) => { const a = u * TURN, b = v * Math.PI; return [x + Math.sin(a) * Math.sin(b) * rx, y - Math.cos(b) * ry, z + Math.cos(a) * Math.sin(b) * rz]; }, nu, nv, kind, g); },
    /** Points and corners as they are. */
    mesh(P, I, kind, g = still) { const first = at.length / 3; for (let n = 0; n < P.length; n += 3) { const p = [P[n], P[n + 1], P[n + 2]]; point(p, kind, 0, 0, g(p)); } for (const n of I) order.push(first + n); return it; },
    block([x0, y0, z0], [x1, y1, z1], kind, g) { const c = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]; for (const f of [[1, 0, 3, 2], [4, 5, 6, 7], [0, 4, 7, 3], [5, 1, 2, 6], [3, 7, 6, 2], [0, 1, 5, 4]]) it.skin((u, v) => { const [a, b, d, e] = f.map((n) => c[n]); return a.map((k, i) => mix(mix(k, b[i], u), mix(e[i], d[i], u), v)); }, 1, 1, kind, g); return it; },
    done() {
      const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); g.setAttribute("on", new BufferAttribute(new Float32Array(on), 3)); g.setAttribute("go", new BufferAttribute(new Float32Array(go), 3)); g.setIndex(order);
      // (Which way each point faces: all that lie in one place, and are of one thing, face the same way.)
      const sum = new Map(), key = (n) => `${Math.round(at[n * 3] * 4e3)},${Math.round(at[n * 3 + 1] * 4e3)},${Math.round(at[n * 3 + 2] * 4e3)},${on[n * 3]}`, keys = Array.from({ length: at.length / 3 }, (_, n) => key(n)), nor = new Float32Array(at.length); for (let t = 0; t < order.length; t += 3) { const [a, b, c] = [order[t], order[t + 1], order[t + 2]], p = [0, 1, 2].map((k) => at[b * 3 + k] - at[a * 3 + k]), q = [0, 1, 2].map((k) => at[c * 3 + k] - at[a * 3 + k]), w = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; for (const n of [a, b, c]) { const s = sum.get(keys[n]) || [0, 0, 0]; s[0] += w[0]; s[1] += w[1]; s[2] += w[2]; sum.set(keys[n], s); } }
      for (let n = 0; n < nor.length; n += 3) { const s = sum.get(keys[n / 3]) || [0, 1, 0], l = Math.hypot(...s) || 1; nor.set(s.map((c) => c / l), n); } g.setAttribute("normal", new BufferAttribute(nor, 3)); return g;
    },
  }; return it;
};
const many = (n, fine, least) => Math.max(least, Math.round(n * fine));
/** An arm in its sleeve from the shoulder over elbow and wrist, and its hand of steel. `side`: 1 his left (+x). */
const arm = (c, side, [elbow, wrist, tip], fine, wide, kind = CLOTH) => {
  const g = () => [0, 0, side], S = [side * 0.146, SHOULDER - 0.052, -0.008], at = (p) => [side * p[0], p[1], p[2]], E = at(elbow), W = at(wrist), T = at(tip), mid = (a, b, t) => a.map((v, k) => mix(v, b[k], t)); c.tube([[side * 0.100, SHOULDER - 0.040, -0.008, 0.034], [...S, 0.056 * wide], [...mid(S, E, 0.30).map((v, k) => v + (k === 0 ? side * 0.008 : 0)), 0.059 * wide], [...mid(S, E, 0.72), 0.056 * wide], [...E, 0.051 * wide], [...mid(E, W, 0.5), 0.047 * wide], [...W, 0.044 * wide]], many(22, fine, 6), many(26, fine, 5), kind, g, { more: (a, t) => 0.0035 * Math.sin(t * 46 + 2 * Math.sin(a + 1)) * soft(0.25, 0.5, t) * soft(0.85, 0.6, t) });
  const way = T.map((v, k) => v - W[k]), l = Math.hypot(...way), w = way.map((v) => v / l); c.tube([[...W, 0.041 * wide], [...W.map((v, k) => v - w[k] * 0.03), 0.030]], many(16, fine, 5), 1, LINING, g); c.tube([[...W.map((v, k) => v - w[k] * 0.04), 0.024], [...W.map((v, k) => v + w[k] * 0.03), 0.027], [...W.map((v, k) => v + w[k] * 0.085), 0.034], [...W.map((v, k) => v + w[k] * 0.115), 0.026]], many(12, fine, 4), many(7, fine, 2), STEEL, g, { shut: true });
  if (fine > 0.3) for (let f = 0; f < 4; f += 1) { const off = (f - 1.5) * 0.0155, root = W.map((v, k) => v + w[k] * 0.085 + (k === 2 ? off : 0)), a = root.map((v, k) => v + w[k] * 0.034 + (k === 0 ? -side * 0.004 : 0)), b = a.map((v, k) => v + w[k] * (0.030 - 0.003 * Math.abs(f - 1.4)) + (k === 0 ? -side * 0.011 : 0)); c.tube([[...root, 0.0082], [...a, 0.0080], [...b, 0.0062]], many(8, fine, 4), many(8, fine, 3), STEEL, g, { shut: true }); } if (fine > 0.3) { const root = W.map((v, k) => v + w[k] * 0.03 + (k === 2 ? 0.022 : 0)); c.tube([[...root, 0.011], [...root.map((v, k) => v + w[k] * 0.035 + (k === 2 ? 0.014 : 0)), 0.0095], [...root.map((v, k) => v + w[k] * 0.064 + (k === 2 ? 0.014 : 0)), 0.007]], many(8, fine, 4), many(8, fine, 3), STEEL, g, { shut: true }); }
};
const HANGS = [[0.215, 1.145, -0.022], [0.222, 0.915, 0.030], [0.220, 0.80, 0.045]], BEHIND = [[0.232, 1.165, -0.085], [0.075, 1.00, -0.205], [-0.02, 0.965, -0.215]], GIVES = [[0.20, 1.155, 0.045], [0.155, 1.135, 0.275], [0.125, 1.13, 0.40]];
/** Cloth over the legs goes with the leg that is under it, more so the lower it hangs. */
const hangs = (much) => ([x, y]) => (y > HIP ? [0, 0, 0] : [Math.max(-1, Math.min(1, x / 0.085)) * soft(HIP, HIP - 0.30, y) * much, 0, 0]);
const shoe = (c, side, fine) => { const g = () => [side, 1, 0]; c.skin((u, v) => { const a = u * TURN, t = v, z = mix(-0.085, 0.185, t), w = 0.042 * Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, t * 0.93 + 0.05))) ** 0.45 * (t > 0.6 ? 1 - 0.35 * (t - 0.6) : 1), h = mix(0.085, 0.030, soft(0.22, 0.75, t)) * Math.sin(Math.PI * Math.min(0.96, Math.max(0.03, t))) ** 0.35; return [side * 0.088 + Math.sin(a) * w, Math.max(0.004, 0.034 + Math.cos(a) * (Math.cos(a) > 0 ? h : 0.032)), z]; }, many(16, fine, 5), many(14, fine, 4), SHOE, g); };
const neck = (c, fine) => c.rings(Array.from({ length: 9 }, (_, k) => [1.43 + k * 0.02, 0.043 - (k % 2) * 0.004, 0.046 - (k % 2) * 0.004, -0.020 + k * 0.0012, 2]), many(20, fine, 6), many(24, fine, 2), MACHINE);

/** A Host: a jacket that closes up to the throat and widens below the waist, wide trousers, shoes. 1.78 high. `bears`: with a small case in one hand. */
const host = (head, bears) => (fine, level) => {
  const c = clay(), fold = (a, y) => { const t = soft(1.04, 0.50, y), f = a + 0.25 * Math.sin(a * 2 + 1); return t * (0.013 * Math.sin(f * 7 + 0.7 * Math.sin(y * 7)) + 0.007 * Math.sin(f * 12 + 2)) + 0.0045 * soft(0.02, 0.10, a) * soft(Math.PI * 0.55, 0.35, a); };
  c.rings([[0.50, 0.232, 0.190, -0.004, 2.1], [0.62, 0.214, 0.172, -0.004, 2.1], [0.78, 0.196, 0.150, -0.004, 2.1], [0.90, 0.178, 0.130, -0.004, 2.15], [1.00, 0.150, 0.108, 0.002, 2.2], [1.09, 0.131, 0.098, 0.004, 2.2], [1.18, 0.139, 0.105, 0.006, 2.25], [1.28, 0.158, 0.118, 0.010, 2.3], [1.36, 0.172, 0.114, 0.004, 2.35], [1.42, 0.170, 0.096, -0.006, 2.3], [1.455, 0.128, 0.078, -0.012, 2.1], [1.475, 0.078, 0.062, -0.014, 2]], many(76, fine, 10), many(64, fine, 9), CLOTH, hangs(0.92), fold);
  c.rings([[1.462, 0.071, 0.066, -0.012, 2], [1.50, 0.060, 0.062, -0.010, 2], [1.535, 0.058, 0.062, -0.004, 2]], many(36, fine, 8), many(6, fine, 1), CLOTH); c.rings([[1.535, 0.058, 0.062, -0.004, 2], [1.50, 0.054, 0.056, -0.008, 2]], many(36, fine, 8), 1, LINING, undefined, undefined, { flip: false });
  for (const s of [-1, 1]) { c.tube([[s * 0.088, 0.90, -0.004, 0.090], [s * 0.090, 0.68, 0.0, 0.088], [s * 0.090, 0.48, 0.004, 0.079], [s * 0.090, 0.26, -0.004, 0.086], [s * 0.089, 0.055, -0.002, 0.099]], many(28, fine, 7), many(26, fine, 5), CLOTH, ([, y]) => [s, soft(0.56, 0.40, y), 0], { more: (a, t) => 0.006 * soft(0.3, 1, t) * Math.sin(a * 5 + 3 * t) + (Math.abs(Math.cos(a)) > 0.985 ? 0.003 : 0) }); shoe(c, s, fine); arm(c, s, HANGS, fine, s > 0 ? 1 : 1); } neck(c, fine);
  if (bears) { const g = () => [0, 0, 1]; c.block([0.205, 0.40, -0.16], [0.285, 0.68, 0.24], SHOE, g); c.block([0.200, 0.53, -0.165], [0.290, 0.545, 0.245], STEEL, g); for (const z of [-0.03, 0.11]) c.block([0.238, 0.68, z - 0.008], [0.252, 0.765, z + 0.008], STEEL, g); c.block([0.236, 0.755, -0.04], [0.254, 0.772, 0.12], STEEL, g); }
  // (The head, in its own measure: 31 millimetres. Where it had ears there is a round plate on each side.)
  const { at, order } = head[level], P = new Float32Array(at.length); for (let n = 0; n < at.length; n += 3) { P[n] = at[n] * 0.031; P[n + 1] = at[n + 1] * 0.031 + 1.662; P[n + 2] = at[n + 2] * 0.031 - 0.030; } c.mesh(P, order, WHITE); for (const s of [-1, 1]) for (const [r, out, kind] of fine > 0.3 ? [[0.024, 0.0, MACHINE], [0.017, 0.004, WHITE], [0.008, 0.007, STEEL]] : [[0.024, 0.0, MACHINE]]) c.skin((u, v) => { const a = u * TURN * s, k = Math.min(1, v * 1.25), e = v < 0.8 ? 0 : (v - 0.8) * 0.06; return [s * (0.0725 + out - e), 1.651 + Math.cos(a) * r * k * 1.25, -0.006 + Math.sin(a) * r * k]; }, many(24, fine, 6), 4, kind); return c.done();
};
/** A Keeper: a coat to the ground, closed across the chest, a standing collar, a smooth mask over a dark head. Drawn 1.82 high, and stood up larger. */
const keeper = (arms) => (fine) => {
  const c = clay(), fold = (a, y) => { const t = soft(1.06, 0.20, y), f = a + 0.30 * Math.sin(a * 2 + 2); return t * (0.021 * Math.sin(f * 7 + 0.9 * Math.sin(y * 5)) + 0.012 * Math.sin(f * 13 + 1 + y * 2)) + 0.006 * soft(0.30, 0.36, a) * soft(Math.PI * 0.6, 0.45, a); };
  c.rings([[0.045, 0.335, 0.300, -0.030, 2.05], [0.22, 0.305, 0.268, -0.024, 2.05], [0.48, 0.262, 0.222, -0.016, 2.1], [0.74, 0.220, 0.172, -0.008, 2.1], [0.93, 0.186, 0.136, -0.004, 2.15], [1.06, 0.163, 0.114, 0.002, 2.25], [1.16, 0.165, 0.116, 0.004, 2.3], [1.28, 0.183, 0.126, 0.004, 2.4], [1.37, 0.196, 0.122, -0.002, 2.45], [1.43, 0.190, 0.102, -0.010, 2.35], [1.468, 0.142, 0.084, -0.016, 2.1], [1.49, 0.088, 0.068, -0.018, 2]], many(92, fine, 11), many(76, fine, 10), CLOTH, hangs(0.95), fold);
  // (Inside, seen from below and as the hem swings; the collar stands open in front.)
  c.rings([[0.046, 0.327, 0.292, -0.030, 2.05], [0.60, 0.225, 0.180, -0.014, 2.1]], many(46, fine, 8), many(8, fine, 1), LINING, hangs(0.95), (a, y) => fold(a, y) - 0.002); const collar = (r, e) => (u, v) => { const a = 0.42 + u * (TURN - 0.84), k = 1 + 0.14 * v; return [Math.sin(a) * (0.083 - e) * k, mix(1.462, 1.585 - 0.030 * Math.cos(a) * v, v), Math.cos(a) * (0.078 - e) * k - 0.016 - 0.012 * v + r]; }; c.skin(collar(0, 0), many(40, fine, 9), many(8, fine, 1), CLOTH); c.skin(collar(0, 0.006), many(40, fine, 9), many(8, fine, 1), LINING);
  for (const s of [-1, 1]) { shoe(c, s, fine); arm(c, s, arms, fine, 1.12);
    // (A lapel, laid flat from the collar to where the coat closes.)
    c.skin((u, v) => { const y = mix(1.475, 1.14, v), x = mix(0.052 + 0.060 * Math.sin(Math.PI * Math.min(1, v * 1.15 + 0.08)) * u, 0.016 + 0.01 * u, v * v), half = mix(0.11, 0.166, soft(1.48, 1.37, y)), deep = mix(0.072, 0.128, soft(1.49, 1.33, y)) * mix(1, 0.93, soft(1.3, 1.15, y)); return [s * x, y, deep * (1 - Math.min(1, x / half) ** 2.4) ** (1 / 2.4) + 0.009 + (s > 0 ? 0.004 : 0)]; }, many(6, fine, 1), many(18, fine, 2), LINING, undefined, s < 0); }
  neck(c, fine); const face = [[-0.122, 0.020, 0.034, 0.040, 2.1], [-0.110, 0.038, 0.056, 0.026, 2.2], [-0.082, 0.054, 0.076, 0.014, 2.2], [-0.045, 0.066, 0.090, 0.006, 2.15], [0.0, 0.0735, 0.099, 0.002, 2.1], [0.045, 0.076, 0.103, -0.002, 2.1], [0.085, 0.069, 0.096, -0.006, 2.05], [0.112, 0.051, 0.073, -0.008, 2], [0.126, 0.026, 0.038, -0.010, 2], [0.130, 0.001, 0.001, -0.010, 2]].map(([y, ...rest]) => [y + 1.695, ...rest]);
  c.rings(face, many(56, fine, 9), many(44, fine, 7), MASK, undefined, (a, y) => { const back = soft(1.42, 1.56, Math.min(a, TURN - a)), h = y - 1.695; return -0.007 * back + 0.0035 * Math.exp(-(((h - 0.022) / 0.012) ** 2)) * soft(0.9, 0.3, Math.min(a, TURN - a)) - 0.004 * Math.exp(-(((h + 0.004) / 0.016) ** 2)) * soft(0.9, 0.45, Math.min(a, TURN - a)); }); return c.done();
};
/** Everybody there can be: [how it is made, how tall he is drawn, whether he walks]. */
export const bodies = (head) => ({ host: [host(head, false), 1.0], bearer: [host(head, true), 1.0], keeper: [keeper(BEHIND), 1.11], clerk: [keeper(GIVES), 1.08], "host-walks": [host(head, false), 1.0], "keeper-walks": [keeper(HANGS), 1.11] });

// ---- What they are drawn with ----
const VERTEX = `attribute vec4 spot;attribute vec4 how;attribute vec3 on,go;varying vec3 vOn,vRest;varying float vTint;
vec2 about_(vec2 p,vec2 mid,float a){float c=cos(a),s=sin(a);p-=mid;return vec2(p.x*c+p.y*s,p.y*c-p.x*s)+mid;}
void goes_(inout vec3 p,inout vec3 n){float w=abs(go.x);if(w>0.&&how.y>0.){float h=how.x+(go.x<0.?3.14159:0.);if(go.y>0.){float b=-.95*max(0.,cos(h))*how.y*go.y;p.yz=about_(p.yz,vec2(.48,0.),b);n.yz=about_(n.yz,vec2(0.),b);}float a=(.34*sin(h)-.04)*how.y*w;p.yz=about_(p.yz,vec2(${HIP},0.),a);n.yz=about_(n.yz,vec2(0.),a);}
if(go.z!=0.&&how.y>0.){float a=.24*sin(how.x+(go.z>0.?3.14159:0.))*how.y;p.yz=about_(p.yz,vec2(${SHOULDER},0.),a);n.yz=about_(n.yz,vec2(0.),a);}
p.y+=how.y*.010*cos(how.x*2.);p*=how.z;float c=cos(spot.w),s=sin(spot.w);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x)+spot.xyz;n=vec3(c*n.x+s*n.z,n.y,c*n.z-s*n.x);}`;
const COLOUR = `float is_=floor(vOn.x+.5),rough_=.85,metal_=0.,gloss2=.03;vec3 rest_=vRest;float d_=max(length(dFdx(rest_)),length(dFdy(rest_)));vec3 c_=vec3(.02);
if(is_==0.||is_==5.){/* Wool: two threads over each other, darker where the rain has soaked it. */ float near_=smoothstep(.0010,.0004,d_);vec2 t_=vec2(atan(rest_.x,rest_.z)*.19,rest_.y)*1500.;float w_=sin(t_.x)*sin(t_.y);float n_=texture2D(mw_grain,rest_.xy*2.1+rest_.z*1.7).r,m_=texture2D(mw_grain,rest_.zy*19.+rest_.x*13.).g;c_=mix(vec3(.022,.0235,.026),vec3(.36,.352,.335),vTint)*(1.+.30*w_*near_)*(.72+.55*n_)*(.84+.32*m_);if(is_==5.)c_*=vTint>.3?.55:.60;float soak_=smoothstep(1.16,1.44,rest_.y+.10*(n_-.5))*.38;c_*=1.-soak_;rough_=mix(.92,.55,soak_);gloss2=.02+.05*soak_;
 if(vTint>.3&&is_==0.&&rest_.z>.02&&rest_.y<1.5){float e_=abs(rest_.x-.018);c_*=1.-.6*(1.-smoothstep(.0016,.0016+d_,e_))*step(.66,rest_.y);}
 if(vTint<.3&&is_==0.&&rest_.z>.05&&rest_.y<1.2&&rest_.y>.84){vec2 b_=vec2(abs(rest_.x)-.052,fract((rest_.y-.84)/.12)*.12-.06);float k_=1.-smoothstep(.0105,.0105+d_,length(b_));c_=mix(c_,vec3(.10),k_);rough_=mix(rough_,.3,k_);}}
else if(is_==1.){/* Porcelain, in plates: seams over the crown and down beside the face; behind and under them the dark frame. */
 vec3 h_=vec3(abs(rest_.x),rest_.y-1.662,rest_.z+.030)/.031;c_=vec3(.60,.585,.56);rough_=.28;gloss2=.05;float w_=max(d_/.031,.004),s_=9.;s_=min(s_,abs(h_.z+.18*h_.y-.55)+(h_.y<.2?9.:0.));s_=min(s_,abs(length(h_.xy-vec2(0.,1.1))-2.28)+(h_.z<1.4?9.:0.)+(h_.y<1.1?9.:0.));s_=min(s_,abs(h_.x-2.02+.10*h_.y)+(h_.z<1.?9.:0.)+(h_.y>1.1?9.:0.)+(h_.y<-2.3?9.:0.));s_=min(s_,abs(h_.y+2.95-.55*(h_.z-1.8))+(h_.z<.3?9.:0.)+(h_.z>3.?9.:0.));s_=min(s_,abs(h_.x)+(h_.z>-.2?9.:0.));
 float seam_=1.-smoothstep(.030,.030+w_*1.5,s_);if(rest_.y<1.522)discard;float under_=-.85-.54*(h_.z+2.)-h_.y,dark_=smoothstep(0.,w_*2.,under_)*(1.-smoothstep(1.3,1.3+w_*2.,h_.z));s_=min(s_,h_.z<1.5?abs(under_):9.);dark_=max(dark_,smoothstep(0.,w_*2.,-3.55-h_.y+.25*(h_.z-1.)));
 /* (Lips a shade deeper; the eyes: grey, with a pale ring, and lids that shade them.) */
 float lips_=smoothstep(.62,.45,abs(h_.x))*smoothstep(.30,.12,abs(h_.y+2.11))*step(3.3,h_.z);c_=mix(c_,c_*vec3(.80,.66,.64),lips_*.75);float e_=(h_.x-1.)/.526,r_=max(0.,1.-e_*e_),m_=.0195*e_,eye_=h_.z>2.1&&abs(e_)<1.?smoothstep(-.012,.02,m_+.182*pow(r_,.75)-h_.y)*smoothstep(-.012,.02,h_.y-m_+.149*pow(r_,.7)):0.;float i_=distance(h_.xy,vec2(.99,.032))/.195;vec3 look_=mix(vec3(.50,.50,.49),mix(vec3(.16,.20,.23),vec3(.012),smoothstep(.45,.36,i_)),smoothstep(1.05,.92,i_));look_*=mix(.45,1.,smoothstep(.17,.03,h_.y-m_));c_=mix(c_,look_,eye_);rough_=mix(rough_,.08,eye_);float rim2_=h_.z>2.1&&abs(e_)<1.12?smoothstep(.055,.0,abs(h_.y-m_-.19*pow(max(0.,1.-e_*e_*.8),.75))):0.;c_*=1.-.55*rim2_*(1.-eye_);
 c_*=1.-.72*seam_;if(dark_>0.){float band_=.5+.5*sin(h_.y*13.+h_.z*3.);c_=mix(c_,vec3(.016,.017,.019)*(1.+1.6*band_),dark_);rough_=mix(rough_,.36,dark_);}}
else if(is_==2.){c_=vec3(.020,.021,.023);rough_=.34;gloss2=.08;}
else if(is_==3.){c_=vec3(.42,.43,.44);rough_=.34;metal_=.0;gloss2=.42;c_*=.35;}
else if(is_==4.){c_=vec3(.010);rough_=.22;gloss2=.06;}
else{/* The mask: white and plain, two narrow slits; a dark shell behind it. */
 float h_=rest_.y-1.695,back_=smoothstep(-.004,.004,-(rest_.z-.012+.10*h_));c_=vec3(.66,.655,.64);rough_=.24;gloss2=.05;float e_=(abs(rest_.x)-.032)/.017,slit_=abs(e_)<1.&&rest_.z>0.?1.-smoothstep(.0026,.0026+d_,abs(h_-.006-.0045*e_)/max(.25,1.-e_*e_)):0.;c_=mix(c_,vec3(.004),slit_);c_=mix(c_,vec3(.014,.015,.017)*(1.+.8*step(.5,fract(h_*70.))),back_);c_*=1.-.8*(1.-smoothstep(.0012,.0012+d_,abs(rest_.z-.012+.10*h_)));rough_=mix(rough_,.35,back_);}
diffuseColor.rgb=c_;`;
const look = (all) => {
  const m = new MeshStandardMaterial({ side: 2 }); m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${VERTEX}`).replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvec3 put_=position;vOn=on;vRest=position;vTint=how.w;goes_(put_,objectNormal);").replace("#include <begin_vertex>", "vec3 transformed=put_;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vOn,vRest;varying float vTint;\n${SHINES}`).replace("#include <color_fragment>", COLOUR).replace("#include <roughnessmap_fragment>", "float roughnessFactor=rough_;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=metal_;")
      .replace("#include <opaque_fragment>", `{vec3 n_=inverseTransformDirection(normal,viewMatrix),v_=normalize(mw_at-cameraPosition),r_=reflect(v_,n_);float t_=pow(1.-clamp(-dot(n_,v_),0.,1.),5.),f_=gloss2+(1.-rough_)*(1.-gloss2)*t_;
      vec3 back_=shines_(mw_at,r_,rough_);
      #ifdef FINE
      back_+=mfSeen(r_,clamp(rough_,.1,.95));
      #endif
      /* (The long window and the tram light whoever goes between them, from the side.) */
      outgoingLight+=back_*f_+c_*(shines_(mw_at,normalize(n_+vec3(0.,.15,0.)),.9)*.55+treeLit_(mw_at,n_)*1.1);}\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => "ordin-folk"; fitted(m, all); return m;
};
export const opened = async (url) => { const file = await (await fetch(url)).arrayBuffer(), head = new Uint32Array(file, 0, 7), out = []; let o = 4 * (1 + head[0] * 2); const whole = (n) => Math.ceil(n / 4) * 4; for (let k = 0; k < head[0]; k += 1) { const points = head[1 + k * 2], corners = head[2 + k * 2], at = Float32Array.from(new Int16Array(file, o, points * 3), (v) => v / 5000); o += whole(points * 6) + points * 4; out.push({ at, order: new Uint16Array(file, o, corners) }); o += whole(corners * 2); } return out; };

const FAR = [9, 32, 420], FINE = [1, 0.42, 0.14], MOST = 64;
/** Whoever walks goes round him who stands in the way: `put` a little aside, the nearer the more. Gives [x, z]. */
export const aside = (x, z, eye, room = 1.15) => { const dx = x - eye.x, dz = z - eye.z, d = Math.hypot(dx, dz); if (d >= room) return [x, z]; const k = d < 0.05 ? [1, 0] : [dx / d, dz / d]; return [eye.x + k[0] * room, eye.z + k[1] * room]; };
/** Where the walkers are at a time: put(body, x, z, turn, how far each has gone). */
export const walking = (lines, seconds, put) => { const p = [0, 0, 0, 0]; for (const [k, [, who]] of WALKS.entries()) for (const [body, from] of who) { const gone = from * lines[k].long + seconds * PACE, s = gone % lines[k].long; lines[k].at(s, p); put(body, p[0], p[2], p[3], gone); } };
export const walkLines = () => WALKS.map(([way]) => lineOf([...way, way[0]].map(([x, z]) => [x, 0, z])));
export const loadFolk = async ({ made, base }) => {
  const all = bodies(await opened(`${base}space-age/made/street/ordin/host-head.bin`)), names = Object.keys(all), m = look(made.all), held = [m], lines = walkLines(), seen = new Frustum(), both = new Matrix4(), ball = new Sphere(new Vector3(), 1.3), sets = {};
  for (const name of names) { const [make] = all[name]; sets[name] = FINE.map((fine, level) => { const net = make(fine, level), g = new InstancedBufferGeometry(); for (const [key, row] of Object.entries(net.attributes)) g.setAttribute(key, row); g.setIndex(net.index); const spots = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4), hows = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4); g.setAttribute("spot", spots); g.setAttribute("how", hows); g.instanceCount = 0; const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.what = "folk"; made.scene.add(mesh); held.push(g); return { mesh, spots, hows, n: 0 }; }); }
  const tints = (name, k) => (name.startsWith("host") || name === "bearer" ? 0.78 + 0.30 * hash(k, 1, 77) : 0.9 * 0.12 * hash(k, 2, 77)), tall = (name, k) => all[name][1] * (0.975 + 0.05 * hash(k, 3, 77));
  return {
    count: STANDING.length + WALKS.reduce((sum, [, who]) => sum + who.length, 0),
    /** Before every picture. */
    look(camera, seconds) {
      const { x, y, z } = camera.position; both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert()); seen.setFromProjectionMatrix(both); for (const name of names) for (const one of sets[name]) one.n = 0; let k = 0;
      const put = (name, px, py, pz, turn, phase, amp) => { k += 1; const far = Math.hypot(px - x, py + 1 - y, pz - z), level = FAR.findIndex((to) => far < to); if (level < 0) return; ball.center.set(px, py + 1, pz); if (!seen.intersectsSphere(ball)) { ball.center.y = -py - 1; if (!seen.intersectsSphere(ball)) return; } const one = sets[name][level]; if (one.n >= MOST) return; one.spots.array.set([px, py, pz, turn], one.n * 4); one.hows.array.set([phase, amp, tall(name, k), tints(name, k)], one.n * 4); one.n += 1; };
      for (const [name, px, pz, turn, up] of STANDING) put(name, px, up, pz, turn, 0, 0); walking(lines, seconds, (name, px, pz, turn, gone) => { const [ax, az] = aside(px, pz, camera.position); put(`${name}-walks`, ax, 0, az, Math.PI - turn, (gone / STRIDE) * TURN, 1); });
      for (const name of names) for (const one of sets[name]) { one.mesh.visible = one.n > 0; one.mesh.geometry.instanceCount = one.n; if (one.n) one.spots.needsUpdate = one.hows.needsUpdate = true; }
    },
    dispose() { for (const name of names) for (const { mesh } of sets[name]) mesh.removeFromParent(); for (const one of held) one.dispose(); },
  };
};

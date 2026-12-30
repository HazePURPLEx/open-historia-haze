// Our face sliders on one of his whole heads (heads.js): how far each place of our own face goes with a slider is carried over to the same place of the other face, so that nothing of its picture is lost.
// The same place: both faces are laid over each other by their eyes, nose, lips, chin, ears, forehead and crown (`plate`), and each corner of the other head takes after the skin of ours that is nearest then
// and faces the same way. What a slider does is worked out once for each head, and only when it is first moved. Pure.
import { normals } from "./figure.js"; import { SHAPES } from "./names.js";

/** The sliders of the face that can move such a head: age draws lines on our own skin, and brows are painted. */
export const CARRIED = SHAPES.filter((s) => s.group === "Face" && !["age", "browThickness"].includes(s.key)).map((s) => s.key);
const hold = (v) => Math.min(1, Math.max(0, v));

/** A smooth way from some places to others, for every place between them. */
const plate = (from, to) => {
  const n = from.length, N = n + 4, A = Array.from({ length: N }, () => new Float64Array(N + 3)), far = (a, x, y, z) => Math.hypot(a[0] - x, a[1] - y, a[2] - z);
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] = far(from[i], ...from[j]) + (i === j ? 1e-4 : 0); for (let c = 0; c < 4; c++) A[i][n + c] = A[n + c][i] = c ? from[i][c - 1] : 1; for (let c = 0; c < 3; c++) A[i][N + c] = to[i][c]; }
  for (let i = 0; i < N; i++) { let b = i; for (let k = i + 1; k < N; k++) if (Math.abs(A[k][i]) > Math.abs(A[b][i])) b = k; [A[i], A[b]] = [A[b], A[i]]; for (let k = 0; k < N; k++) if (k !== i && A[k][i]) { const q = A[k][i] / A[i][i]; for (let c = i; c < N + 3; c++) A[k][c] -= q * A[i][c]; } }
  const W = A.map((r, i) => [0, 1, 2].map((c) => r[N + c] / r[i])); return (x, y, z) => [0, 1, 2].map((c) => { let v = W[n][c] + W[n + 1][c] * x + W[n + 2][c] * y + W[n + 3][c] * z; for (let i = 0; i < n; i++) v += W[i][c] * far(from[i], x, y, z); return v; });
};
/** Two more places both faces have, on the line down their middle: how far back the skin goes between the eyes, and between the nose and the lip. Only the front of the head counts: a line with no corner there would else take one from the back of it. */
const dips = (P, ids, eye, nose, lips) => { const line = new Map(); for (const i of ids) { if (Math.abs(P[i * 3]) > .0045 || P[i * 3 + 2] < eye[2] - .03) continue; const y = Math.round(P[i * 3 + 1] / .0015); if (!(line.get(y)?.[2] > P[i * 3 + 2])) line.set(y, [0, P[i * 3 + 1], P[i * 3 + 2]]); } const back = (lo, hi) => { let b = null; for (const p of line.values()) if (p[1] > lo && p[1] < hi && (!b || p[2] < b[2])) b = p; return b; }; return [back(eye[1] - .012, eye[1] + .010), back(lips[1] + .005, nose[1] - .004)]; };

const laidOver = (D, H, pos, lies, hd) => {
  const { meta } = D, nj = D.joints.length, h = meta.bones.indexOf("head") * 6, P = Float32Array.from(D.pos), J = [0, 1, 2].map((c) => D.joints[h + c]); meta.ends.forEach((e, i) => { if (!e.always) return; const ix = D[`m${i}i`], d = D[`m${i}d`]; if (ix) for (let k = 0; k < ix.length; k++) for (let c = 0; c < 3; c++) P[ix[k] * 3 + c] += d[k * 3 + c] * 1e-4; for (let c = 0; c < 3; c++) J[c] += D.jointEnds[i * nj + h + c]; });
  for (let i = 0; i < P.length; i++) P[i] -= J[i % 3]; const skin = [...new Set(D.headV.filter((_, i) => D.headPart[i] === 0))], tri = []; for (let t = 0; t < D.headI.length; t += 3) if (D.headPart[D.headI[t]] === 0) tri.push(D.headV[D.headI[t]], D.headV[D.headI[t + 1]], D.headV[D.headI[t + 2]]); const N = normals(P, Uint32Array.from(tri), new Float32Array(P.length));
  const n = pos.length / 3, Q = Float32Array.from(pos, (v, i) => v - hd[i % 3]), at = (l) => l.at.map((v, c) => v + meta.ends.reduce((s, e, i) => s + (e.always ? l.ends[i][c] : 0), 0) - J[c]), L = meta.land, E = [at(meta.eyes.left), at(meta.eyes.right)].map(([x, y, z]) => [x, y, z + .012]), eye = lies.eye, flip = ([x, y, z]) => [-x, y, z];
  const both = [[eye, E[0]], [flip(eye), E[1]], [lies.lips, at(L.lips)], [lies.chin, at(L.chin)], [lies.nose, at(L.nose)], [lies.forehead, at(L.forehead)], [lies.crown, at(L.crown)], [lies.lobe, at(L.lobeL)], [flip(lies.lobe), at(L.lobeR)]], all = Array.from({ length: n }, (_, i) => i);
  const a = dips(Q, all, eye, lies.nose, lies.lips), b = dips(P, skin, E[0], at(L.nose), at(L.lips)); a.forEach((p, i) => { if (p && b[i]) both.push([p, b[i]]); });
  const to = plate(both.map((x) => x[0]), both.map((x) => x[1])), CELL = .008, grid = new Map(), key = (x, y, z) => x * 1e6 + y * 1e3 + z, q = (v) => Math.round(v / CELL) + 200; for (const v of skin) { const k = key(q(P[v * 3]), q(P[v * 3 + 1]), q(P[v * 3 + 2])); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(v); }
  const MANY = 8, ids = new Uint16Array(n * MANY), w = new Float32Array(n * MANY); for (let i = 0; i < n; i++) {
    const [x, y, z] = to(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]); let near = []; for (let r = 1; r < 5 && near.length < MANY; r++) { near = []; for (let e = -r; e <= r; e++) for (let g = -r; g <= r; g++) for (let u = -r; u <= r; u++) for (const v of grid.get(key(q(x) + e, q(y) + g, q(z) + u)) ?? []) near.push([Math.hypot(P[v * 3] - x, P[v * 3 + 1] - y, P[v * 3 + 2] - z), v, 0]); }
    near.sort((s, t) => s[0] - t[0]); near.length = Math.min(near.length, MANY); if (!near.length) continue; const wide = near[0][0] + .0035, fade = 1 - hold((near[0][0] - .014) / .016); let sum = 0; for (const s of near) { const f = (H.nor[i * 3] * N[s[1] * 3] + H.nor[i * 3 + 1] * N[s[1] * 3 + 1] + H.nor[i * 3 + 2] * N[s[1] * 3 + 2]) / 127; sum += s[2] = Math.exp(-((s[0] / wide) ** 2)) * (.04 + Math.max(0, f)); }
    near.forEach((s, j) => { ids[i * MANY + j] = s[1]; w[i * MANY + j] = s[2] / sum * fade; });
  }
  // the seams of the picture stay shut: every corner knows the first one at its place
  const first = new Map(), same = new Uint32Array(n); for (let i = 0; i < n; i++) { const k = `${Math.round(H.pos[i * 3] * 900)},${Math.round(H.pos[i * 3 + 1] * 900)},${Math.round(H.pos[i * 3 + 2] * 900)}`; if (!first.has(k)) first.set(k, i); same[i] = first.get(k); }
  return { ids, w, MANY, same, tri: Uint32Array.from(H.I, (i) => same[i]), fields: new Map() };
};
/** What one end of one slider does to this head: evened out a little, as a coarser face than this one says it. */
const field = (D, m, e, n) => {
  if (m.fields.has(e)) return m.fields.get(e); const all = new Float32Array(D.pos.length), ix = D[`m${e}i`], d = D[`m${e}d`]; if (ix) for (let k = 0; k < ix.length; k++) for (let c = 0; c < 3; c++) all[ix[k] * 3 + c] = d[k * 3 + c] * 1e-4;
  const go = new Float32Array(n * 3), { ids, w, MANY, same, tri } = m; for (let i = 0; i < n; i++) if (same[i] === i) for (let j = i * MANY; j < i * MANY + MANY; j++) if (w[j]) for (let c = 0; c < 3; c++) go[i * 3 + c] += w[j] * all[ids[j] * 3 + c];
  for (let r = 0; r < 6; r++) { const s = new Float32Array(n * 3), many = new Uint16Array(n); for (let t = 0; t < tri.length; t += 3) for (let a = 0; a < 3; a++) { const i = tri[t + a], j = tri[t + (a + 1) % 3]; for (let c = 0; c < 3; c++) { s[i * 3 + c] += go[j * 3 + c]; s[j * 3 + c] += go[i * 3 + c]; } many[i]++; many[j]++; } for (let i = 0; i < n; i++) if (many[i]) for (let c = 0; c < 3; c++) go[i * 3 + c] = go[i * 3 + c] * .4 + s[i * 3 + c] / many[i] * .6; }
  for (let i = 0; i < n; i++) if (same[i] !== i) for (let c = 0; c < 3; c++) go[i * 3 + c] = go[same[i] * 3 + c]; m.fields.set(e, go); return go;
};

/** How far each end of our face's sliders is pulled, beside where it is when nothing is set (some sliders have their middle elsewhere): [[which end, how far], ...], those that are. */
const pulled = (D, shape) => { const pull = (e, v) => Math.max(0, (v - (e.from || 0)) * e.s / (e.per || 1)); return D.meta.ends.map((e, i) => { const v = CARRIED.includes(e.k) ? +(shape?.[e.k] ?? 0) : 0; return [i, v && Number.isFinite(v) ? pull(e, Math.min(1, Math.max(-1, v))) - pull(e, 0) : 0]; }).filter(([, c]) => Math.abs(c) > 1e-4); };
/** The ends that these sliders pull and that aren't worked out yet for this head: the longest part of `reshape` for a head that was not here before, and done ahead of it (opened.js). */
export const toLay = (D, H, shape) => pulled(D, shape).map(([e]) => e).filter((e) => !H.over?.fields.has(e));
/** They are worked out: on the head as it lies on this body (`fit`), or as it was laid already (`over`). Gives what `reshape` keeps with the head (`H.over`), with these ends alone in `fields`. */
export const laid = (D, H, { pos, lies }, hd, ends, over = null) => { const m = over ? { ...over, fields: new Map() } : laidOver(D, H, pos, lies, hd); for (const e of ends) field(D, m, e, pos.length / 3); return m; };

/** Moves the corners of the head (`pos`, in place) as these sliders say. `size`: how large the head is beside one of its usual height. Gives how each corner faces then, or null if nothing moved. */
export const reshape = (D, H, shape, pos, lies, hd, size = 1) => {
  const ends = pulled(D, shape); if (!ends.length) return null;
  const n = pos.length / 3, m = H.over ??= laidOver(D, H, pos, lies, hd), was = normals(pos, m.tri, new Float32Array(n * 3)), near = Object.entries(lies).map(([k, p]) => { let b = 0, far = 9; for (let i = 0; i < n; i++) { const d = Math.hypot(pos[i * 3] - hd[0] - p[0], pos[i * 3 + 1] - hd[1] - p[1], pos[i * 3 + 2] - hd[2] - p[2]); if (d < far) { far = d; b = i; } } return [k, b]; });
  for (const [e, c] of ends) { const go = field(D, m, e, n), q = c * size; for (let i = 0; i < go.length; i++) pos[i] += go[i] * q; for (const [k, i] of near) lies[k] = lies[k].map((v, a) => v + go[i * 3 + a] * q); }
  const now = normals(pos, m.tri, new Float32Array(n * 3)), out = new Int8Array(n * 3); for (let i = 0; i < n; i++) { const s = m.same[i] * 3, v = [0, 1, 2].map((c) => H.nor[i * 3 + c] / 127 + now[s + c] - was[s + c]), l = Math.hypot(...v) || 1; for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.round(v[c] / l * 127); } return out;
};

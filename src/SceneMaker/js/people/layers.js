// One garment under another: a shirt under a jacket, trousers under a coat, a shirt's tails in the trousers. Where the outer one lies over it, the inner one is kept
// inside it, drawn in a little, and what is well under it is not drawn at all. Pure sums, at rest; which point is under which is worked out once for each pair.
const CELL = .03, FAR = .075, key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), c = (v) => Math.floor(v / CELL);
const soft = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** How far every point of a garment is from its nearest open edge, in metres (.08 at most). Points of its own turned-in hems give -1. */
export const rims = (pos, tri, hems) => {
  const n = pos.length / 3, own = new Uint8Array(n), edges = new Map(), out = new Float32Array(n).fill(.08); if (hems) for (const i of hems) own[i] = 1;
  for (let t = 0; t < tri.length; t += 3) { if (own[tri[t]] || own[tri[t + 1]] || own[tri[t + 2]]) continue; for (let e = 0; e < 3; e++) { const a = tri[t + e], b = tri[t + (e + 1) % 3], k = a < b ? a * 65536 + b : b * 65536 + a; edges.set(k, (edges.get(k) || 0) + 1); } }
  const grid = new Map(), step = .08; for (const [k, many] of edges) if (many === 1) for (const p of [Math.floor(k / 65536), k % 65536]) { const o = p * 3, q = key(Math.floor(pos[o] / step), Math.floor(pos[o + 1] / step), Math.floor(pos[o + 2] / step)); const l = grid.get(q); if (l) l.push(p); else grid.set(q, [p]); }
  for (let i = 0; i < n; i++) { if (own[i]) { out[i] = -1; continue; } const o = i * 3, x = Math.floor(pos[o] / step), y = Math.floor(pos[o + 1] / step), z = Math.floor(pos[o + 2] / step); let best = .0064; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const p of grid.get(key(x + a, y + b, z + d)) ?? []) best = Math.min(best, (pos[p * 3] - pos[o]) ** 2 + (pos[p * 3 + 1] - pos[o + 1]) ** 2 + (pos[p * 3 + 2] - pos[o + 2]) ** 2); out[i] = Math.sqrt(best); }
  return out;
};
/** For each point of the inner garment, the point of the outer one it lies under, how surely (0..1), and how far in from that one's edge (metres). */
export const pairUp = (inner, outer) => {
  const { pos, nor, free, tri } = inner, P = outer.pos, N = outer.nor, R = outer.rims, n = pos.length / 3, grid = new Map(), to = new Int32Array(n).fill(-1), sure = new Float32Array(n), draw = new Float32Array(n), deep = new Float32Array(n);
  for (let j = 0; j < P.length / 3; j++) { if (R[j] < 0) continue; const k = key(c(P[j * 3]), c(P[j * 3 + 1]), c(P[j * 3 + 2])), l = grid.get(k); if (l) l.push(j); else grid.set(k, [j]); }
  const reach = Math.ceil(FAR / CELL);
  for (let i = 0; i < n; i++) {
    const apart = (free && free[i >> 3] & (1 << (i & 7))) || (outer.sleeveless && inner.arm?.[i]); const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2], X = c(x), Y = c(y), Z = c(z); let best = 9, at = -1;
    for (let a = X - reach; a <= X + reach; a++) for (let b = Y - reach; b <= Y + reach; b++) for (let e = Z - reach; e <= Z + reach; e++) for (const j of grid.get(key(a, b, e)) ?? []) {
      const q = j * 3, dx = x - P[q], dy = y - P[q + 1], dz = z - P[q + 2], face = nor[o] * N[q] + nor[o + 1] * N[q + 1] + nor[o + 2] * N[q + 2]; if (face < .1) continue;
      const along = dx * N[q] + dy * N[q + 1] + dz * N[q + 2], side = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along)); if (Math.abs(along) > FAR || side > .035) continue; const d = side * 1.6 + Math.abs(along) * .5 + (1 - face) * .01; if (d < best) { best = d; at = j; }
    }
    if (at < 0) continue; const q = at * 3, dx = x - P[q], dy = y - P[q + 1], dz = z - P[q + 2], along = dx * N[q] + dy * N[q + 1] + dz * N[q + 2], side = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along));
    to[i] = at; const past = side - Math.max(.010, R[at]); sure[i] = 1 - soft(past / .02); deep[i] = sure[i] > .99 ? Math.max(0, R[at] - side) : 0; if (apart) { to[i] = -1; deep[i] = 0; }   // (a sleeve beside a waistcoat, or a collar under a lapel, keeps its place)
    draw[i] = sure[i] * (free && free[i >> 3] & (1 << (i & 7)) ? (inner.tie?.[i] ? 1 : .12) : 1 - .75 * soft((-along - .004) / .008));   // (a collar drawn in as far as the shirt is would sink into the shirt, but a tie goes in under a waistcoat; what already lies well inside needs little, or a cuff sinks into the wrist)
  }
  // in an armpit cloth folds every way: a point with nearly all its neighbours well under is under too
  if (tri && !outer.sleeveless) { const many = new Uint16Array(n), under = new Uint16Array(n), sum = new Float32Array(n); for (let k = 0; k < 6; k++) { many.fill(0); under.fill(0); sum.fill(0); for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) { const a = tri[t + e]; for (const b of [tri[t + (e + 1) % 3], tri[t + (e + 2) % 3]]) { many[a]++; if (deep[b] > .02) { under[a]++; sum[a] += deep[b]; } } } let any = false; for (let i = 0; i < n; i++) if (deep[i] <= .02 && many[i] && under[i] >= many[i] * .55 && !(free && free[i >> 3] & (1 << (i & 7)))) { deep[i] = sum[i] / under[i]; sure[i] = draw[i] = 1; any = true; } if (!any) break; } }
  // a cuff or a hem that looks out from under the outer one keeps its edge: drawn in there, it would pass the strip folded under it, and that would show
  if (inner.rims) for (let i = 0; i < n; i++) if (deep[i] < .02 && inner.rims[i] >= 0) draw[i] *= soft((inner.rims[i] - .016) / .014);
  // the shirt under a tie goes in as far as the tie does, or it would show through it where the two go in under a waistcoat
  const B = inner.behind; if (B && inner.tie) for (let k = 0; k < B.length; k += 4) if (inner.tie[B[k]]) for (let e = 1; e < 4; e++) draw[B[k + e]] = Math.max(draw[B[k + e]], draw[B[k]]);
  return { to, sure, draw, deep };
};
/** Moves the inner garment's points (in place) inside the outer one, as both are now, at least `gap` metres under it. */
export const inside = (pair, pos, P, N, gap = .003) => {
  const { to, sure } = pair; let any = false;
  for (let i = 0; i < to.length; i++) { const j = to[i]; if (j < 0) continue; const o = i * 3, q = j * 3, s = (pos[o] - P[q]) * N[q] + (pos[o + 1] - P[q + 1]) * N[q + 1] + (pos[o + 2] - P[q + 2]) * N[q + 2] + gap; if (s <= 0) continue; const k = Math.min(s, .06) * sure[i]; pos[o] -= N[q] * k; pos[o + 1] -= N[q + 1] * k; pos[o + 2] -= N[q + 2] * k; any = true; }
  return any;
};
/** How much each corner is drawn in (0..1), and which triangles are left out. */
export const hidden = (pair, V, I, well = .030) => {
  const inner = new Float32Array(V.length), gone = new Uint8Array(I.length / 3), { draw, deep } = pair; for (let v = 0; v < V.length; v++) inner[v] = draw[V[v]];
  for (let t = 0; t < I.length; t += 3) gone[t / 3] = Math.min(deep[V[I[t]]], deep[V[I[t + 1]]], deep[V[I[t + 2]]]) > well ? 1 : 0; return { inner, gone };
};

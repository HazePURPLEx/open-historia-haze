// Long hair of somebody who lies on her back: every lock leaves her head at the side, comes down to what she lies on, and spreads there. A trial (job 130): on her back only.
//   onPillow({ pos, nor, tan, uv, I }, { hy, z0, low }) -> { pos, nor, tan, open (0..255: how much of it has come out into the light) } as it lies, in the same space (standing up: her back is towards -z)      layMix(to, from, lies, k)
// `hy`: how high the last joint of the neck is; `z0`: the middle of the head from front to back; `low`: how far back what she lies on is.
const soft = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], one = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const some = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** The locks: for each, its points in rows from the root to the tip. */
const locksOf = ({ uv, I }, n) => {
  const up = Int32Array.from({ length: n }, (_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let t = 0; t < I.length; t += 3) { const a = root(I[t]), b = root(I[t + 1]), c = root(I[t + 2]); up[b] = a; up[root(c)] = a; }
  const all = new Map(); for (let i = 0; i < n; i++) { const r = root(i); let l = all.get(r); if (!l) all.set(r, l = new Map()); const k = uv[i * 2 + 1]; (l.get(k) ?? l.set(k, []).get(k)).push(i); }
  return [...all.values()].map((l) => [...l].sort((a, b) => a[0] - b[0]).map(([, ids]) => ids));
};
/** A line through `points`, `far` along it: [where, which way]. */
const along = (points, far) => { let left = far; for (let i = 1; i < points.length; i++) { const d = sub(points[i], points[i - 1]), l = Math.hypot(...d); if (left <= l || i === points.length - 1) { const k = l ? left / l : 0; return [points[i - 1].map((v, c) => v + d[c] * k), one(d)]; } left -= l; } return [points[0], [0, -1, 0]]; };
/** The same points with their corners rounded off. */
const rounded = (points, times = 4) => { let P = points; for (let t = 0; t < times; t++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (i) Q.push(a.map((v, c) => v * .75 + b[c] * .25)); if (i < P.length - 2) Q.push(a.map((v, c) => v * .25 + b[c] * .75)); } Q.push(P.at(-1)); P = Q; } return P; };

export const onPillow = ({ pos: P, nor: N, tan: T, uv, I }, { hy, z0, low }) => {
  const n = P.length / 3, pos = Float32Array.from(P), nor = Float32Array.from(N), tan = Float32Array.from(T), dim = new Uint8Array(n); let number = 0;
  for (const rows of locksOf({ uv, I }, n)) {
    number++; if (rows.length < 4) continue; const at = hy + .018 + .062 * some(number + 13); const mid = rows.map((ids) => { const c = [0, 0, 0]; for (const i of ids) for (let k = 0; k < 3; k++) c[k] += P[i * 3 + k] / ids.length; return c; });
    let from = mid.findIndex((c, i) => c[1] < at && mid.slice(i).every((q) => q[1] < at + .01)); if (from < 1) from = from === 0 ? 0 : -1; if (from < 0 || hy - mid.at(-1)[1] < .02) continue;   // (what doesn't hang below the ears stays as it is)
    const A = mid[from], side = A[0] < 0 ? -1 : 1, x = Math.abs(A[0]), high = Math.max(0, A[2] - low), rank = some(number), rank2 = some(number + 77), front = soft(-.02, .07, A[2] - z0), pile = low + .003 + .016 * rank2 * (1 - .4 * front) + .008 * front;
    // from the side of the head, round it, down onto the pillow, and out over it: what hung in front goes farthest up, what hung behind lies nearest the shoulder
    const turn = (52 - 92 * Math.min(1, Math.max(0, (Math.atan2(x, A[2] - z0) - .9) / 1.7)) + 24 * (rank - .5)) * Math.PI / 180, wide = .096 + .016 * rank, land = [side * (wide + .040 + .30 * high), A[1] - .010 + Math.sin(turn) * .075 + .03 * (rank2 - .5), pile], way = [side * Math.cos(turn), Math.sin(turn), 0], bend = (rank2 - .5) * .8 - .5 * Math.sin(turn);
    const line = [A]; if (high > .03) line.push([side * Math.max(x, wide), A[1] - .012, A[2] - high * .30], [side * (wide + .014 + .08 * high), A[1] - .010, pile + high * .22]); line.push(land); { let q = land, w = way; for (let i = 0; i < 9; i++) { const c = Math.cos(bend * .16), s = Math.sin(bend * .16); w = [w[0] * c - w[1] * s, w[0] * s + w[1] * c, 0]; q = [q[0] + w[0] * .06, q[1] + w[1] * .06, pile]; line.push(q); } } const path = rounded(line);
    // how the lock itself runs, without its waves, so that they can be put back on the new way
    const span = 7, plain = mid.map((_, j) => { const c = [0, 0, 0]; let w = 0; for (let i = Math.max(from, j - span); i <= Math.min(mid.length - 1, j + span); i++) { const k = 1 - Math.abs(i - j) / (span + 1); w += k; for (let e = 0; e < 3; e++) c[e] += mid[i][e] * k; } return c.map((v) => v / w); }); let far = 0;
    for (let j = from; j < mid.length; j++) {
      if (j > from) far += Math.hypot(...sub(plain[j], plain[j - 1])); const t0 = one(sub(plain[Math.min(mid.length - 1, j + 1)], plain[Math.max(from, j - 1)])), [c1, t1] = along(path, far), go = soft(0, .035, far), down = soft(.05, .010, c1[2] - low);
      let o0 = [plain[j][0], 0, plain[j][2] - z0]; { const k = dot(o0, t0); o0 = one(o0.map((v, e) => v - t0[e] * k)); } let o1 = [c1[0] * (1 - down), 0, (c1[2] - z0) * (1 - down) + .10 * down]; { const k = dot(o1, t1); o1 = one(o1.map((v, e) => v - t1[e] * k)); } const s0 = cross(t0, o0), s1 = cross(t1, o1), put = (v, flat = 1) => { const a = dot(v, t0), b = dot(v, o0) * flat, c = dot(v, s0); return [0, 1, 2].map((e) => t1[e] * a + o1[e] * b + s1[e] * c); };
      for (const i of rows[j]) { const o = i * 3, q = put(sub([P[o], P[o + 1], P[o + 2]], plain[j]), 1 - .55 * down), a = put([N[o], N[o + 1], N[o + 2]]), b = put([T[o], T[o + 1], T[o + 2]]); for (let e = 0; e < 3; e++) { let v = c1[e] + q[e]; if (e === 2) v = Math.max(v, low + .001); pos[o + e] = P[o + e] * (1 - go) + v * go; nor[o + e] = N[o + e] * (1 - go) + a[e] * go; tan[o + e] = T[o + e] * (1 - go) + b[e] * go; } dim[i] = 255 * go; }
    }
  }
  return { pos, nor, tan, open: dim };
};
/** Between standing (0) and lying (1). */
export const layMix = (to, a, b, k) => { for (let i = 0; i < to.length; i++) to[i] = a[i] + (b[i] - a[i]) * k; };

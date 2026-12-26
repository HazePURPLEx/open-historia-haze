// Long hair of somebody who lies on her back. What hangs behind stays under her neck and shoulders; what hangs at the sides and in front comes down beside her head and lies there in a few thick locks that
// curve round towards her shoulders, each drawn together at its end. A braid comes down in one piece.
//   onPillow({ pos, nor, tan, uv, I }, { hy, z0, low, braided }) -> { pos, nor, tan, open (0..255: how much of it has come out into the light) } as it lies, in the same space (standing up: her back is towards -z)
//   layMix(to, from, lies, k)
// `hy`: how high the last joint of the neck is; `z0`: the middle of the head from front to back; `low`: how far back what she lies on is; `braided`: one braid at each side, or one alone.
const RAD = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], one = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const some = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, across = (o, t) => { const k = dot(o, t); return one(o.map((v, e) => v - t[e] * k)); };

/** The locks: for each, its points in rows from the root to the tip. (A row: corners next to each other that are as far along the picture. Not all that are as far along: a thin braid has the picture on it several times.) */
const locksOf = ({ uv, I }, n) => {
  const up = Int32Array.from({ length: n }, (_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let t = 0; t < I.length; t += 3) { const a = root(I[t]), b = root(I[t + 1]), c = root(I[t + 2]); up[b] = a; up[root(c)] = a; }
  const all = new Map(); for (let i = 0; i < n; i++) { const r = root(i), l = all.get(r), v = uv[i * 2 + 1]; if (!l) all.set(r, { rows: [[i]], v }); else if (l.v === v) l.rows.at(-1).push(i); else { l.rows.push([i]); l.v = v; } }
  return [...all.values()].map((l) => l.rows);
};
const middle = (P, ids) => { const c = [0, 0, 0]; for (const i of ids) for (let k = 0; k < 3; k++) c[k] += P[i * 3 + k] / ids.length; return c; };
/** A line through `points`, `far` along it: [where, which way]. */
const along = (points, far) => { let left = far; for (let i = 1; i < points.length; i++) { const d = sub(points[i], points[i - 1]), l = Math.hypot(...d); if (left <= l || i === points.length - 1) { const k = l ? left / l : 0; return [points[i - 1].map((v, c) => v + d[c] * k), one(d)]; } left -= l; } return [points[0], [0, -1, 0]]; };
/** The same points with their corners rounded off. */
const rounded = (points, times = 4) => { let P = points; for (let t = 0; t < times; t++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (i) Q.push(a.map((v, c) => v * .75 + b[c] * .25)); if (i < P.length - 2) Q.push(a.map((v, c) => v * .25 + b[c] * .75)); } Q.push(P.at(-1)); P = Q; } return P; };
/** `mid` without its waves. */
const straight = (mid, from, span) => mid.map((_, j) => { const c = [0, 0, 0]; let w = 0; for (let i = Math.max(from, j - span); i <= Math.min(mid.length - 1, j + span); i++) { const k = 1 - Math.abs(i - j) / (span + 1); w += k; for (let e = 0; e < 3; e++) c[e] += mid[i][e] * k; } return c.map((v) => v / w); });
const lengths = (line, from) => { const far = new Float64Array(line.length); for (let j = from + 1; j < line.length; j++) far[j] = far[j - 1] + Math.hypot(...sub(line[j], line[j - 1])); return far; };

// How the locks lie beside her head: `many` at each side; `wide`: how far out her head goes; `nod`: a pillow holds her head up, so what falls straight down from her brow lands nearer her shoulders; the first (what hung in front) goes out sideways, the last down beside her neck, and all come round towards her feet.
const LIE = { many: 7, wide: .098, first: -34, last: -86, round: 220, less: 190, thick: .064, end: .012, pile: .020, wave: .007, nod: .50 };

export const onPillow = ({ pos: P, nor: N, tan: T, uv, I }, { hy, z0, low, braided = false }) => {
  const n = P.length / 3, pos = Float32Array.from(P), nor = Float32Array.from(N), tan = Float32Array.from(T), open = new Uint8Array(n), out = { pos, nor, tan, open }, locks = locksOf({ uv, I }, n);
  /** One corner from the old way of its lock to the new one: turned as the lock is turned there, `go` of the way. */
  const lay = (i, from, to, [t0, o0, s0], [t1, o1, s1], go, flat = 1, still = null, calm = 1) => {
    const o = i * 3, put = (v, f) => { const a = dot(v, t0), b = dot(v, o0) * f, c = dot(v, s0); return [0, 1, 2].map((e) => t1[e] * a + o1[e] * b + s1[e] * c); }, at = sub([P[o], P[o + 1], P[o + 2]], from), w = still ? at.map((v, e) => v - still[e] * (1 - calm)) : at, q = put(w, flat), a = put([N[o], N[o + 1], N[o + 2]], 1), b = put([T[o], T[o + 1], T[o + 2]], 1);
    for (let e = 0; e < 3; e++) { let v = to[e] + q[e]; if (e === 2) v = Math.max(v, low + .001); pos[o + e] = P[o + e] * (1 - go) + v * go; nor[o + e] = N[o + e] * (1 - go) + a[e] * go; tan[o + e] = T[o + e] * (1 - go) + b[e] * go; } open[i] = 255 * go;
  };
  /** Which way is outwards for a lock that runs along `t` at `c`: away from her head, or up from the pillow where it lies there (`down`). */
  const outward = (c, t, down) => across([c[0] * (1 - down), 0, (c[2] - z0) * (1 - down) + .10 * down], t), frame = (c, t, down) => { const o = outward(c, t, down); return [t, o, cross(t, o)]; };
  if (braided) { braids(P, locks, { hy, z0, low }, frame, lay); return out; }

  const beside = [[], []], ends = [];
  locks.forEach((rows, k) => {
    if (rows.length < 4) return; const mid = rows.map((ids) => middle(P, ids)), at = hy + .040 + .040 * soft(-.04, .06, (mid.find((c) => c[1] < hy + .06) ?? mid.at(-1))[2] - z0) + .025 * some(k + 14); let from = mid.findIndex((c, i) => c[1] < at && mid.slice(i).every((q) => q[1] < at + .01));
    if (from < 0 || hy - mid.at(-1)[1] < .02) return;   // (what doesn't hang below the ears stays as it is)
    if (rows.length < 6 && !from && mid[0][1] < hy - .06) { ends.push({ rows, mid }); return; }   // (the end of a thin braid is a piece of its own: it goes where its braid goes)
    const A = mid[from], round = Math.atan2(Math.abs(A[0]), A[2] - z0); if (round > 2.35) { rows.forEach((ids, j) => { for (const i of ids) open[i] = 120 * soft(hy + .03, hy - .05, mid[j][1]); }); return; }   // (behind her head: it goes on lying under her, but what hung over it is gone, so a little more light comes to it)
    const plain = straight(mid, from, 7), far = lengths(plain, from); if (far.at(-1) < .05) return; beside[A[0] < 0 ? 0 : 1].push({ rows, mid, plain, far, from, A, k, round, long: far.at(-1) });
  });
  beside.forEach((list, s) => {
    const side = s ? 1 : -1; list.sort((a, b) => a.round - b.round);
    for (let c = 0; c < LIE.many; c++) {
      const mine = list.slice(Math.round(list.length * c / LIE.many), Math.round(list.length * (c + 1) / LIE.many)); if (!mine.length) continue;
      const seed = c * 7 + s * 31, t = LIE.many > 1 ? c / (LIE.many - 1) : 0, high = Math.max(0, mine.reduce((m, l) => m + l.A[2], 0) / mine.length - low), y = mine.reduce((m, l) => m + l.A[1], 0) / mine.length;
      const half = mine.map((l) => l.long).sort((a, b) => a - b)[mine.length >> 1], bob = 1 - soft(.09, .19, half);   // (hair cut short falls back beside her head and is no longer when it gets there)
      // the one line they all follow on the pillow
      const turn0 = (LIE.first + (LIE.last - LIE.first) * t) * (1 - bob) - 74 * bob + 16 * (some(seed) - .5), bend = LIE.round - LIE.less * t, phase = 6.28 * some(seed + 3), line = []; { let q = [LIE.wide + .016 * (1 - bob) - .040 * t + .11 * high * (1 - bob), Math.min(y - .008 - LIE.nod * high, hy + .040) - .026 * t + .010 * some(seed + 9)]; for (let i = 0; i <= 40; i++) { const d = i * .01, a = Math.max(-92, turn0 - bend * d) * RAD, w = LIE.wave * soft(0, .06, d) * Math.sin(d * 6.28 / .13 + phase), dir = [Math.cos(a), Math.sin(a)]; line.push({ at: [q[0] - dir[1] * w, q[1] + dir[0] * w], dir }); q = [q[0] + dir[0] * .01, q[1] + dir[1] * .01]; } }
      const fall = .06 + high * .9, reach = Math.max(.05, half - fall);
      mine.forEach((l, i) => {
        const u = mine.length > 1 ? i / (mine.length - 1) * 2 - 1 : 0, layer = some(l.k + 77), { A } = l, x = Math.abs(A[0]), path = [A];
        const put = (d, e = 0) => { const p = line[Math.min(40, Math.round(d * 100))], in_ = clamp(1 - d / reach), w = (LIE.thick * .5 * (.70 + .30 * soft(0, .05, d)) - LIE.end) * Math.sqrt(in_) + LIE.end, up = low + .004 + LIE.pile * layer * (.25 + .75 * Math.sqrt(in_)) + .010 * (1 - t) * Math.sqrt(in_); return [side * (p.at[0] + p.dir[1] * u * w * -1), p.at[1] + p.dir[0] * u * w * -1, up + e]; };
        const first = put(0); if (high > .03) path.push([side * Math.max(x + .002, LIE.wide - .012), A[1] - .024, A[2] - (A[2] - low) * .10], [side * Math.max(x, LIE.wide), A[1] * .4 + first[1] * .6, A[2] - (A[2] - low) * .42], [side * (LIE.wide + (.012 + .05 * high) * (1 - bob)), first[1], low + (A[2] - low) * .28]); for (let d = 0; d <= .40; d += .03) path.push(put(d));
        const way = l.way = rounded(path);
        for (let j = l.from; j < l.rows.length; j++) {
          const t0 = one(sub(l.plain[Math.min(l.plain.length - 1, j + 1)], l.plain[Math.max(l.from, j - 1)])), [c1, t1] = along(way, l.far[j]), go = soft(0, .035, l.far[j]), down = soft(.05, .010, c1[2] - low), o0 = across([l.plain[j][0], 0, l.plain[j][2] - z0], t0);
          const wave = sub(l.mid[j], l.plain[j]); for (const i2 of l.rows[j]) lay(i2, l.plain[j], c1, [t0, o0, cross(t0, o0)], frame(c1, t1, down), go, 1 - .55 * down, wave, .45);
        }
      });
    }
  });
  for (const { rows, mid } of ends) {
    let l = null, least = .04; for (const q of beside.flat()) { const d = Math.hypot(...sub(q.mid.at(-1), mid[0])); if (d < least) { least = d; l = q; } } if (!l) continue;
    const long = l.long, t0 = one(sub(mid.at(-1), mid[0])), o0 = across([mid[0][0], 0, mid[0][2] - z0], t0), old = [t0, o0, cross(t0, o0)]; rows.forEach((ids, j) => { const [c1, t1] = along(l.way, long + Math.hypot(...sub(mid[j], mid[0]))), now = frame(c1, t1, soft(.05, .010, c1[2] - low)); for (const i of ids) lay(i, mid[j], c1, old, now, 1); });
  }
  return out;
};

/** A braid at each side, or one: everything of it (its three strands, what ties it, the ends) goes along one line, so that it stays the braid it is. */
const braids = (P, locks, { hy, low }, frame, lay) => {
  for (const side of [-1, 1]) {
    const strands = locks.filter((rows) => rows.length > 40 && rows[0].length < 20 && Math.sign(middle(P, rows[rows.length >> 1])[0]) === side && middle(P, rows.at(-1))[1] < hy - .1); if (!strands.length) continue;
    const many = Math.min(...strands.map((r) => r.length)), mid = straight(Array.from({ length: many }, (_, j) => { const c = strands.map((r) => middle(P, r[j])); return [0, 1, 2].map((e) => c.reduce((m, q) => m + q[e], 0) / c.length); }), 0, 4);
    const end = mid.at(-1), on = one(sub(end, mid.at(-4))); for (let i = 1; i <= 12; i++) mid.push(end.map((v, e) => v + on[e] * .01 * i));   // (and on past its end, for the loose hair there)
    const far = lengths(mid, 0), A = mid[0], thick = .019, bed = low + thick, line = [A, [side * (Math.abs(A[0]) + .018), A[1] - .030, (A[2] + bed) / 2]]; { let q = [Math.abs(A[0]) + .035, A[1] - .050], a = -34 - 9 * side; for (let i = 0; i < 16; i++) { line.push([side * q[0], q[1], bed]); q = [q[0] + Math.cos(a * RAD) * .03, q[1] + Math.sin(a * RAD) * .03]; a += i < 4 ? 12 : -14 + 5 * side; } } const way = rounded(line);
    const near = (v) => { let best = 1e9, j = 0; for (let q = 0; q < mid.length; q++) { const d = (v[0] - mid[q][0]) ** 2 + (v[1] - mid[q][1]) ** 2 + (v[2] - mid[q][2]) ** 2; if (d < best) { best = d; j = q; } } return [Math.sqrt(best), j]; }, last = mid.length - 14;
    for (const rows of locks) if (strands.includes(rows) || rows.length < 40 && near(middle(P, rows[0]))[0] < .03 && near(middle(P, rows[0]))[1] >= last) for (const ids of rows) for (const i of ids) {
      const v = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], [, j] = near(v);
      const t0 = one(sub(mid[Math.min(mid.length - 1, j + 1)], mid[Math.max(0, j - 1)])), [c1, t1] = along(way, far[j]), o0 = across([side, 0, 0], t0), o1 = across([side, 0, 0], t1); lay(i, mid[j], c1, [t0, o0, cross(t0, o0)], [t1, o1, cross(t1, o1)], soft(0, .03, far[j]));
    }
  }
};
/** Between standing (0) and lying (1). */
export const layMix = (to, a, b, k) => { for (let i = 0; i < to.length; i++) to[i] = a[i] + (b[i] - a[i]) * k; };

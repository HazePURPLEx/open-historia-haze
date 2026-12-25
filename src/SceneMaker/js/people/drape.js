// Long hair lies on the shoulders, the chest and the back, and on whatever is worn there, never in it.
// The hair was grown to fall well over her as she is, so it is only moved out by what is in its way; and never point by point, or locks break and
// crumple where a shirt begins. What is needed at each place is found first, evened out over the hair round it, and then all the hair there goes
// out together, so that every lock keeps its bends and its place among the others.
// All in the resting pose: `hair` (n × 3) is changed in place; `surfaces` are [{ pos, nor }]; only what is below `top` (metres) counts.
// `lies` (n, if given) is filled with how much each point rests on her instead of swinging, 0 .. 1.
const CELL = .035, DEEP = .07, LIFT = .007, WIDE = .018, FINE = .006, ROUNDS = 3, EVEN = 3;
const key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), c = (v) => Math.floor(v / CELL), ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const STEPS = 512, FADE = Float64Array.from({ length: STEPS * 5 + 3 }, (_, i) => Math.exp(-i / STEPS));   // (e to the minus 0 .. 5, looked up: this is asked some millions of times)
const SIDES = [1, -1, 1024, -1024, 1048576, -1048576];

export function drape(...all) { const work = draping(...all); let r = work.next(); while (!r.done) r = work.next(); return r.value; }
/** The same in small steps, each about a thousandth of a second: for long hair the whole is too much for one picture. `hair` is only right once it is done, and the surfaces have to stay as they are till then. */
export function* draping(hair, surfaces, top, lies = null) {
  let low = Infinity; for (let i = 1; i < hair.length; i += 3) { if (hair[i] < low) low = hair[i]; if (lies) lies[(i - 1) / 3] = ease((top + .05 - hair[i]) / .12); }
  if (low > top) return 0;
  const near = []; for (const s of surfaces) { near.push(nearTo(s, low - DEEP, top + .035)); yield; } const had = Float32Array.from(hair), go = [0, 0, 0]; let moved = 0;
  for (let round = 0; round < ROUNDS; round++) {
    // how far out the hair in each little box has to go, and which way: the most that any point of it needs
    const need = new Map(), seen = new Set(); let most = 0;
    for (let i = 0; i < hair.length; i += 3) {
      const x = hair[i], y = hair[i + 1], z = hair[i + 2]; if (y > top) continue;
      const k = key(Math.round(x / WIDE), Math.round(y / WIDE), Math.round(z / WIDE)); let v = need.get(k); if (!v) need.set(k, v = [0, 0, 0, 0]);
      const own = (Math.round(x / FINE) + 512) * 1048576 + (Math.round(y / FINE) + 512) * 1024 + Math.round(z / FINE) + 512; if (seen.has(own)) continue; seen.add(own); if (!(seen.size & 127)) yield;   // (the locks lie close: one point in every few millimetres speaks for those beside it)
      let far = 0, nx = 0, ny = 0, nz = 0; for (const s of near) { const d = s(x, y, z, go), w = LIFT - d; if (w > far) { far = w; [nx, ny, nz] = go; } }
      if (far > 0) { v[0] += nx * far; v[1] += ny * far; v[2] += nz * far; if (far > v[3]) v[3] = far; if (far > most) most = far; }
    }
    if (most < 5e-4) break;
    yield; let g = widened(need); for (let r = 0; r < EVEN; r++) { yield; g = evened(g); }
    for (let i = 0; i < hair.length; i += 3) {
      if (!(i % 9000)) yield; const y = hair[i + 1]; if (y > top) continue; const X = hair[i] / WIDE, Y = y / WIDE, Z = hair[i + 2] / WIDE, a = Math.floor(X), b = Math.floor(Y), e = Math.floor(Z); let px = 0, py = 0, pz = 0, W = 0;
      for (let q = 0; q < 8; q++) { const u = q & 1, v = q >> 1 & 1, w = q >> 2, m = g.get(key(a + u, b + v, e + w)); if (!m) continue; const s = (u ? X - a : 1 - X + a) * (v ? Y - b : 1 - Y + b) * (w ? Z - e : 1 - Z + e); px += m[0] * s; py += m[1] * s; pz += m[2] * s; W += s; }
      if (!(W > 0)) continue; const f = ease((top - y) / .05) / W; hair[i] += px * f; hair[i + 1] += py * f; hair[i + 2] += pz * f;
    }
  }
  for (let i = 0; i < hair.length; i += 3) if (Math.abs(hair[i] - had[i]) + Math.abs(hair[i + 1] - had[i + 1]) + Math.abs(hair[i + 2] - had[i + 2]) > 1e-4) moved++;
  return moved;
}

/** Of one thing the hair can lie on: (x, y, z, way) gives how far outside it that is (below 0 inside; 9 where nothing of it is near enough to push it out) and fills in the way out. */
function nearTo({ pos, nor }, from, to) {
  const at = new Map(), P = [], N = [];
  for (let i = 0; i < pos.length; i += 3) { const y = pos[i + 1]; if (y > to || y < from) continue; const k = key(c(pos[i]), c(y), c(pos[i + 2])); let l = at.get(k); if (!l) at.set(k, l = []); l.push(P.length); P.push(pos[i], y, pos[i + 2]); N.push(nor[i], nor[i + 1], nor[i + 2]); }
  // for each box: whatever of it is near enough to any point of that box, found once (locks lie close, so there are few boxes)
  const boxes = new Map(), R = Math.ceil(DEEP / CELL), HALF = CELL / 2, FAR = (DEEP + CELL * .8661) ** 2;
  const about = (X, Y, Z) => { const k = key(X, Y, Z); let l = boxes.get(k); if (l) return l; const x = X * CELL + HALF, y = Y * CELL + HALF, z = Z * CELL + HALF, o = []; for (let i = X - R; i <= X + R; i++) for (let j = Y - R; j <= Y + R; j++) for (let e = Z - R; e <= Z + R; e++) for (const q of at.get(key(i, j, e)) ?? []) if ((P[q] - x) ** 2 + (P[q + 1] - y) ** 2 + (P[q + 2] - z) ** 2 < FAR) o.push(P[q], P[q + 1], P[q + 2], N[q], N[q + 1], N[q + 2]); boxes.set(k, l = Float32Array.from(o)); return l; };
  // And for each eighth of it, only what can matter there: no point of that is further than `most` from the nearest of the surface, and what lies further off than `reach` then weighs nothing (five times `wide`,
  // below). Where the whole eighth is clear of every bit of it there is nothing to ask.
  const PART = CELL / 2, CORNER = PART * .8661, NONE = new Float32Array(0), small = new Map(); let D = new Float64Array(4096), S = new Float64Array(1024), last = null, lastK = NaN;
  const close = (x, y, z) => {
    const X = c(x), Y = c(y), Z = c(z), i = x - X * CELL < PART ? 0 : 1, j = y - Y * CELL < PART ? 0 : 1, e = z - Z * CELL < PART ? 0 : 1, k = key(X, Y, Z) * 8 + i * 4 + j * 2 + e; if (k === lastK) return last; lastK = k; last = small.get(k); if (last) return last;
    const l = about(X, Y, Z), mx = X * CELL + (i + .5) * PART, my = Y * CELL + (j + .5) * PART, mz = Z * CELL + (e + .5) * PART, m = l.length; if (m > D.length * 6) D = new Float64Array(m); let best = 1; for (let o = 0, q = 0; o < m; o += 6, q++) { const dx = l[o] - mx, dy = l[o + 1] - my, dz = l[o + 2] - mz, d = D[q] = dx * dx + dy * dy + dz * dz; if (d < best) best = d; }
    const most = Math.min(DEEP, Math.sqrt(best) + CORNER), reach = Math.sqrt(best) - CORNER > DEEP ? -1 : (Math.sqrt(most * most + 10 * (.010 + most * .35) ** 2) + CORNER + 1e-5) ** 2; let n = 0, out = 9;
    for (let o = 0, q = 0; o < m; o += 6, q++) if (D[q] <= reach) { n++; const d = (mx - l[o]) * l[o + 3] + (my - l[o + 1]) * l[o + 4] + (mz - l[o + 2]) * l[o + 5]; if (d < out) out = d; }
    if (out > LIFT + CORNER + 1e-5) { small.set(k, last = NONE); return last; }
    last = new Float32Array(n * 6); for (let o = 0, q = 0, t = 0; o < m; o += 6, q++) if (D[q] <= reach) for (let d = 0; d < 6; d++) last[t++] = l[o + d]; small.set(k, last); return last;
  };
  return (x, y, z, way) => {
    const l = close(x, y, z), m = l.length; if (m > S.length * 6) S = new Float64Array(m); let best = DEEP * DEEP, n = -1; for (let o = 0, q = 0; o < m; o += 6, q++) { const ux = x - l[o], uy = y - l[o + 1], uz = z - l[o + 2], d = S[q] = ux * ux + uy * uy + uz * uz; if (d < best) { best = d; n = o; } }
    if (n < 0) return 9;
    // what faces the point round about there, weighed by how near it is: smoother than the nearest alone
    const r = Math.sqrt(best), wide = 2 * (.010 + r * .35) ** 2, k = STEPS / wide, most = best + wide * 5, ax = l[n + 3], ay = l[n + 4], az = l[n + 5]; let W = 0, d = 0, nx = 0, ny = 0, nz = 0;
    for (let o = 0, q = 0; o < m; o += 6, q++) { const e = S[q]; if (e > most) continue; const bx = l[o + 3], by = l[o + 4], bz = l[o + 5]; if (bx * ax + by * ay + bz * az < .2) continue; const t = (e - best) * k, i = t | 0, w = FADE[i] + (FADE[i + 1] - FADE[i]) * (t - i); W += w; d += w * ((x - l[o]) * bx + (y - l[o + 1]) * by + (z - l[o + 2]) * bz); nx += w * bx; ny += w * by; nz += w * bz; }
    const h = Math.hypot(nx, ny, nz) || 1; way[0] = nx / h * .6; way[1] = ny / h * .8; way[2] = nz / h; return d / W;   // (more forward and back than to the side, or it slides off her chest)
  };
}
/** Each box as far out as the furthest of those beside it, its own way: so that evening them out afterwards leaves none short. */
function widened(need) {
  const out = new Map();
  for (const [k, v] of need) { let x = v[0], y = v[1], z = v[2], m = v[3]; for (const s of SIDES) { const q = need.get(k + s); if (!q) continue; x += q[0]; y += q[1]; z += q[2]; if (q[3] > m) m = q[3]; } const l = Math.hypot(x, y, z) || 1; out.set(k, [x / l * m, y / l * m, z / l * m]); }
  return out;
}
function evened(g) {
  const out = new Map(); for (const [k, v] of g) { let x = v[0] * 2, y = v[1] * 2, z = v[2] * 2, W = 2; for (const s of SIDES) { const q = g.get(k + s); if (q) { x += q[0]; y += q[1]; z += q[2]; W++; } } out.set(k, [x / W, y / W, z / W]); } return out;
}

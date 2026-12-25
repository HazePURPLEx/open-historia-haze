// Long hair lies on the shoulders, the chest and the back, and on whatever is worn there, never in it.
// The hair was grown to fall well over her as she is, so it is only moved out by what is in its way; and never point by point, or locks break and
// crumple where a shirt begins. What is needed at each place is found first, evened out over the hair round it, and then all the hair there goes
// out together, so that every lock keeps its bends and its place among the others.
// All in the resting pose: `hair` (n × 3) is changed in place; `surfaces` are [{ pos, nor }]; only what is below `top` (metres) counts.
// `lies` (n, if given) is filled with how much each point rests on her instead of swinging, 0 .. 1.
const CELL = .035, DEEP = .07, LIFT = .007, WIDE = .018, FINE = .006, ROUNDS = 3, EVEN = 3;
const key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), c = (v) => Math.floor(v / CELL), ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const SIDES = [1, -1, 1024, -1024, 1048576, -1048576];

export function drape(hair, surfaces, top, lies = null) {
  let low = Infinity; for (let i = 1; i < hair.length; i += 3) { if (hair[i] < low) low = hair[i]; if (lies) lies[(i - 1) / 3] = ease((top + .05 - hair[i]) / .12); }
  if (low > top) return 0;
  const near = surfaces.map((s) => nearTo(s, low - DEEP, top + .035)), had = Float32Array.from(hair), go = [0, 0, 0]; let moved = 0;
  for (let round = 0; round < ROUNDS; round++) {
    // how far out the hair in each little box has to go, and which way: the most that any point of it needs
    const need = new Map(), seen = new Set(); let most = 0;
    for (let i = 0; i < hair.length; i += 3) {
      const x = hair[i], y = hair[i + 1], z = hair[i + 2]; if (y > top) continue;
      const k = key(Math.round(x / WIDE), Math.round(y / WIDE), Math.round(z / WIDE)); let v = need.get(k); if (!v) need.set(k, v = [0, 0, 0, 0]);
      const own = (Math.round(x / FINE) + 512) * 1048576 + (Math.round(y / FINE) + 512) * 1024 + Math.round(z / FINE) + 512; if (seen.has(own)) continue; seen.add(own);   // (the locks lie close: one point in every few millimetres speaks for those beside it)
      let far = 0, nx = 0, ny = 0, nz = 0; for (const s of near) { const d = s(x, y, z, go), w = LIFT - d; if (w > far) { far = w; [nx, ny, nz] = go; } }
      if (far > 0) { v[0] += nx * far; v[1] += ny * far; v[2] += nz * far; if (far > v[3]) v[3] = far; if (far > most) most = far; }
    }
    if (most < 5e-4) break;
    let g = widened(need); for (let r = 0; r < EVEN; r++) g = evened(g);
    for (let i = 0; i < hair.length; i += 3) {
      const y = hair[i + 1]; if (y > top) continue; const X = hair[i] / WIDE, Y = y / WIDE, Z = hair[i + 2] / WIDE, a = Math.floor(X), b = Math.floor(Y), e = Math.floor(Z); let px = 0, py = 0, pz = 0, W = 0;
      for (let q = 0; q < 8; q++) { const u = q & 1, v = q >> 1 & 1, w = q >> 2, m = g.get(key(a + u, b + v, e + w)); if (!m) continue; const s = (u ? X - a : 1 - X + a) * (v ? Y - b : 1 - Y + b) * (w ? Z - e : 1 - Z + e); px += m[0] * s; py += m[1] * s; pz += m[2] * s; W += s; }
      if (!(W > 0)) continue; const f = ease((top - y) / .05) / W; hair[i] += px * f; hair[i + 1] += py * f; hair[i + 2] += pz * f;
    }
  }
  for (let i = 0; i < hair.length; i += 3) if (Math.abs(hair[i] - had[i]) + Math.abs(hair[i + 1] - had[i + 1]) + Math.abs(hair[i + 2] - had[i + 2]) > 1e-4) moved++;
  return moved;
}

/** Of one thing the hair can lie on: (x, y, z, way) gives how far outside it that is (below 0 inside; 9 with none of it near) and fills in the way out. */
function nearTo({ pos, nor }, from, to) {
  const at = new Map(), P = [], N = [];
  for (let i = 0; i < pos.length; i += 3) { const y = pos[i + 1]; if (y > to || y < from) continue; const k = key(c(pos[i]), c(y), c(pos[i + 2])); let l = at.get(k); if (!l) at.set(k, l = []); l.push(P.length); P.push(pos[i], y, pos[i + 2]); N.push(nor[i], nor[i + 1], nor[i + 2]); }
  // for each little box: whatever of it is near enough to any point of that box, found once (locks lie close, so there are few boxes)
  const boxes = new Map(), R = Math.ceil(DEEP / CELL), HALF = CELL / 2, FAR = (DEEP + CELL * .8661) ** 2;
  const about = (X, Y, Z) => { const k = key(X, Y, Z); let l = boxes.get(k); if (l) return l; const x = X * CELL + HALF, y = Y * CELL + HALF, z = Z * CELL + HALF; l = []; for (let i = X - R; i <= X + R; i++) for (let j = Y - R; j <= Y + R; j++) for (let e = Z - R; e <= Z + R; e++) for (const q of at.get(key(i, j, e)) ?? []) if ((P[q] - x) ** 2 + (P[q + 1] - y) ** 2 + (P[q + 2] - z) ** 2 < FAR) l.push(q); boxes.set(k, l); return l; };
  return (x, y, z, way) => {
    const l = about(c(x), c(y), c(z)); let best = DEEP * DEEP, n = -1; for (const q of l) { const d = (x - P[q]) ** 2 + (y - P[q + 1]) ** 2 + (z - P[q + 2]) ** 2; if (d < best) { best = d; n = q; } }
    if (n < 0) return 9;
    // what faces the point round about there, weighed by how near it is: smoother than the nearest alone
    const r = Math.sqrt(best), wide = 2 * (.010 + r * .35) ** 2, s = 1 / wide, most = best + wide * 5; let W = 0, d = 0, nx = 0, ny = 0, nz = 0;
    for (const q of l) { const ux = x - P[q], uy = y - P[q + 1], uz = z - P[q + 2], e = ux * ux + uy * uy + uz * uz; if (e > most || N[q] * N[n] + N[q + 1] * N[n + 1] + N[q + 2] * N[n + 2] < .2) continue; const w = Math.exp((best - e) * s); W += w; d += w * (ux * N[q] + uy * N[q + 1] + uz * N[q + 2]); nx += w * N[q]; ny += w * N[q + 1]; nz += w * N[q + 2]; }
    const m = Math.hypot(nx, ny, nz) || 1; way[0] = nx / m * .6; way[1] = ny / m * .8; way[2] = nz / m; return d / W;   // (more forward and back than to the side, or it slides off her chest)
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

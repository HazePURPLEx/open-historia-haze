// Long hair lies on the shoulders, the chest and the back, and on whatever is worn there, never in it.
// All in the resting pose: `hair` (n × 3) is changed in place; `surfaces` are [{ pos, nor }]; only what is below `top` (metres) counts.
// `lies` (n, if given) is filled with how much each point rests on her instead of swinging, 0 .. 1.
const CELL = .035, REACH = .035, DEEP = .07, LIFT = .006, SOFT = .004, WIDE = .016;
const key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), c = (v) => Math.floor(v / CELL), ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function drape(hair, surfaces, top, lies = null) {
  let low = Infinity; for (let i = 1; i < hair.length; i += 3) { if (hair[i] < low) low = hair[i]; if (lies) lies[(i - 1) / 3] = ease((top + .05 - hair[i]) / .12); }
  if (low > top) return 0;
  const near = new Map(), pts = [], out = [];
  for (const s of surfaces) for (let i = 0; i < s.pos.length; i += 3) {
    const y = s.pos[i + 1]; if (y > top + REACH || y < low - DEEP) continue;
    const k = key(c(s.pos[i]), c(y), c(s.pos[i + 2])); let l = near.get(k); if (!l) near.set(k, l = []); l.push(pts.length);
    pts.push(s.pos[i], y, s.pos[i + 2]); out.push(s.nor[i], s.nor[i + 1], s.nor[i + 2]);
  }
  const P = Float64Array.from(pts), N = Float64Array.from(out);
  // For each little box the hair is in: whatever of her is near enough to any point of that box, found once (the locks lie close, so there are few boxes).
  const boxes = new Map(), R = Math.ceil(DEEP / CELL), none = new Int32Array(0), HALF = CELL / 2, FAR = (DEEP + CELL * .8661) ** 2;
  const about = (X, Y, Z) => { const k = key(X, Y, Z); let l = boxes.get(k); if (l) return l; const mx = X * CELL + HALF, my = Y * CELL + HALF, mz = Z * CELL + HALF, a = []; for (let i = X - R; i <= X + R; i++) for (let j = Y - R; j <= Y + R; j++) for (let e = Z - R; e <= Z + R; e++) { const s = near.get(key(i, j, e)); if (s) for (const q of s) { const x = P[q] - mx, y = P[q + 1] - my, z = P[q + 2] - mz; if (x * x + y * y + z * z < FAR) a.push(q); } } l = a.length ? Int32Array.from(a) : none; boxes.set(k, l); return l; };
  const push = new Float32Array(hair.length); let moved = 0;
  // once evenly, so that locks bend and don't break; then the little that is still inside
  for (const even of [true, true, false]) {
    push.fill(0);
    for (let i = 0; i < hair.length; i += 3) {
      const x = hair[i], y = hair[i + 1], z = hair[i + 2]; if (y > top) continue;
      let W = 0, d = 0, nx = 0, ny = 0, nz = 0; const l = about(c(x), c(y), c(z));
      for (let g = 0; g < l.length; g++) { const j = l[g];
        const ux = x - P[j], uy = y - P[j + 1], uz = z - P[j + 2], q = ux * ux + uy * uy + uz * uz; if (q > DEEP * DEEP) continue;
        const along = ux * N[j] + uy * N[j + 1] + uz * N[j + 2]; if (along > 0 && q > REACH * REACH) continue;
        const w = Math.exp(-(q - along * along) / .00008 + Math.min(0, along) / .02 - Math.max(0, along) / .006) + 1e-9;
        W += w; d += along * w; nx += N[j] * w; ny += N[j + 1] * w; nz += N[j + 2] * w;
      }
      if (!W) continue; d /= W; if (d >= REACH) continue;
      // everything keeps its order: the deeper it was, the closer it lies, but none of it closer than LIFT
      const to = LIFT + SOFT * Math.log1p(Math.exp((d - LIFT) / SOFT)) + .04 * Math.max(0, Math.min(DEEP, d + .03)), go = (to - d) * ease((top - y) / .06) / (Math.hypot(nx, ny, nz) || 1); if (go <= 0) continue;
      push[i] = nx * go; push[i + 1] = ny * go; push[i + 2] = nz * go; moved++;
    }
    if (even) spreadOut(hair, push, top);
    for (let i = 0; i < hair.length; i++) hair[i] += push[i];
  }
  return moved;
}

/** Every push becomes that of all the hair around it. */
function spreadOut(hair, push, top) {
  const at = new Map(), put = (m, k, x, y, z, w) => { if (!(w > 0)) return; const v = m.get(k); if (v) { v[0] += x * w; v[1] += y * w; v[2] += z * w; v[3] += w; } else m.set(k, [x * w, y * w, z * w, w]); };
  const each = (i, f) => { const X = hair[i] / WIDE, Y = hair[i + 1] / WIDE, Z = hair[i + 2] / WIDE, a = Math.floor(X), b = Math.floor(Y), e = Math.floor(Z); for (let k = 0; k < 8; k++) { const u = k & 1, v = k >> 1 & 1, w = k >> 2; f(key(a + u, b + v, e + w), (u ? X - a : 1 - X + a) * (v ? Y - b : 1 - Y + b) * (w ? Z - e : 1 - Z + e)); } };
  for (let i = 0; i < hair.length; i += 3) if (hair[i + 1] < top + WIDE * 3) each(i, (k, w) => put(at, k, push[i], push[i + 1], push[i + 2], w));
  let g = at; for (let r = 0; r < 2; r++) { const n = new Map(); for (const [k, v] of g) for (const [s, w] of [[0, 2], [1, 1], [-1, 1], [1024, 1], [-1024, 1], [1048576, 1], [-1048576, 1]]) if (g.has(k + s)) { const q = g.get(k + s); put(n, k, q[0] / q[3], q[1] / q[3], q[2] / q[3], w * Math.min(1, q[3])); } for (const v of n.values()) { const t = v[3] || 1; v[0] /= t; v[1] /= t; v[2] /= t; v[3] = 1; } g = n; }
  for (let i = 0; i < hair.length; i += 3) { if (hair[i + 1] >= top) continue; let x = 0, y = 0, z = 0, W = 0; each(i, (k, w) => { const v = g.get(k); if (v) { x += v[0] * w; y += v[1] * w; z += v[2] * w; W += w; } }); if (W > 0) { push[i] = x / W; push[i + 1] = y / W; push[i + 2] = z / W; } }
}

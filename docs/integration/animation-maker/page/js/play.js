// From a row of poses to something that moves. Every part goes smoothly through the poses it is given; arms swing in curves, not straight
// lines; feet that change places take a step; the head and the hands follow a moment after the hips; and they breathe.
import { both } from "./drag.js"; import { solve } from "./body.js"; import { clamp, mix, soft, spin, turn, back, sub, add, rad } from "./math.js";
const LAG = { x: 0, y: 0, yaw: 0, lean: .02, bend: .05, nod: .10, arm: .06 };
// A curve through numbers at given times that never goes past them, going round for ever.
const curve = (T, V, whole) => { const n = V.length, h = V.map((_, i) => (i < n - 1 ? T[i + 1] - T[i] : whole - T[i] + T[0]) || 1e-3), d = V.map((v, i) => (V[(i + 1) % n] - v) / h[i]), m = V.map((_, i) => { const a = d[(i + n - 1) % n], b = d[i]; if (a * b <= 0) return 0; const ha = h[(i + n - 1) % n], hb = h[i], w1 = 2 * hb + ha, w2 = hb + 2 * ha; return (w1 + w2) / (w1 / a + w2 / b); }); return (t) => { t = ((t % whole) + whole) % whole; let i = n - 1; while (i > 0 && T[i] > t) i -= 1; const u = clamp((t - T[i]) / h[i], 0, 1), a = V[i], b = V[(i + 1) % n], u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h[i] * m[i] + (3 * u2 - 2 * u3) * b + (u3 - u2) * h[i] * m[(i + 1) % n]; }; };
const near = (a, b, all) => { while (a - b > all / 2) a -= all; while (b - a > all / 2) a += all; return a; };

export const compile = (poses, shapes) => {
  const T = [], at = []; let whole = 0; poses.forEach((p, i) => { T.push(whole); at.push(i); if (p.hold > .02) { T.push(whole + p.hold); at.push(i); } whole += (p.hold || 0) + Math.max(.1, p.time ?? 1.2); }); const still = poses.length < 2; if (still) whole = 4;
  const made = poses.map((p) => both(p, shapes)), one = {};
  for (const who of ["him", "her"]) {
    const P = made.map((m) => m.poses[who]), own = poses.map((p) => p[who]), line = (get) => curve(T, at.map(get), whole), c = {};
    for (const k of ["x", "y", "z", "lean", "bend"]) c[k] = line((i) => P[i][k] || 0); c.yaw = line((i) => P[i].yaw); c.nod = line((i) => P[i].nod);
    for (const part of ["handL", "handR"]) {
      const v = made.map((m, i) => { const l = m[who].limbs[part], w = spin(back(turn([0, 1, 0], rad(P[i].yaw))), sub(l.end, l.from)); return { a: Math.atan2(w[2], -w[1]), r: Math.hypot(w[2], w[1]), s: w[0] }; }); for (let i = 1; i < v.length; i += 1) v[i].a = near(v[i].a, v[i - 1].a, Math.PI * 2);
      c[part] = { a: line((i) => v[i].a), r: line((i) => v[i].r), s: line((i) => v[i].s), o: line((i) => P[i][part].o ?? 22), stuck: own.map((p) => p.stick?.[part] || null) };
    }
    const ids = [...new Set(own.flatMap((p) => Object.keys(p.parts || {})))]; c.parts = Object.fromEntries(ids.map((id) => [id, [0, 1, 2, 3].map((n) => line((i) => own[i].parts?.[id]?.[n] || 0))])); c.head = own.map((p) => p.stick?.head || null); c.feet = own.map((p) => ({ footL: p.footL, footR: p.footR })); one[who] = c;
  }
  // Which pose it is coming from, which it is going to, and how far along.
  const where = (t) => { t = ((t % whole) + whole) % whole; let i = T.length - 1; while (i > 0 && T[i] > t) i -= 1; const j = (i + 1) % T.length, h = (i < T.length - 1 ? T[i + 1] : whole) - T[i]; return { a: at[i], b: at[j], u: clamp((t - T[i]) / h, 0, 1) }; };
  // `room`: { memory, dt }, so that making way for each other never jumps from one picture to the next.
  const sample = (t, breathe = 1, room = {}) => {
    const now = {}, { a, b, u } = where(t); for (const who of ["him", "her"]) {
      const c = one[who], q = who === "him" ? 0 : 1.3, br = Math.sin(t * 1.55 + q) * breathe, p = { x: c.x(t), z: c.z(t), y: c.y(t) + br * .0022, yaw: c.yaw(t - LAG.yaw), lean: c.lean(t - LAG.lean) + Math.sin(t * .9 + q) * .45 * breathe, bend: c.bend(t - LAG.bend) - br * .7, nod: c.nod(t - LAG.nod) + br * .5 + Math.sin(t * .63 + q * 2) * .8 * breathe, stick: {} };
      const A = c.feet[a], B = c.feet[b], moved = ["footL", "footR"].map((k) => Math.hypot(A[k].x - B[k].x, A[k].z - B[k].z)), two = moved[0] > .05 && moved[1] > .05 && A.footL.y < .12 && B.footL.y < .12 && A.footR.y < .12 && B.footR.y < .12 && p.y > .55;
      ["footL", "footR"].forEach((k, i) => { const first = (B.footL.x - A.footL.x) * (A.footL.x - A.footR.x) <= 0 ? 0 : 1, s = two ? soft(i === first ? u / .56 : (u - .44) / .56) : soft(u), x = A[k], y = B[k], step = p.y > .55 && x.y < .12 && y.y < .12 && moved[i] > .05 ? Math.sin(Math.PI * s) * Math.min(.075, moved[i] * .22) : 0; p[k] = { x: mix(x.x, y.x, s), y: mix(x.y, y.y, s) + step, z: mix(x.z, y.z, s), o: mix(x.o ?? 6, y.o ?? 6, s) }; });
      for (const k of ["handL", "handR"]) p[k] = { x: 0, y: 0, z: 0, o: c[k].o(t - LAG.arm) };
      // Standing, nobody is higher than their legs are long.
      const f = solve(who, p, shapes?.[who]); let lower = 0; for (const k of ["footL", "footR"]) { const m = f.limbs[k], L = (m.a + m.b) * .997; if (p[k].y < .12 && m.reach > .997) { const S = m.from, d2 = (p[k].x - S[0]) ** 2 + (p[k].z - S[2]) ** 2; if (d2 < L * L && S[1] > p[k].y) lower = Math.max(lower, S[1] - p[k].y - Math.sqrt(L * L - d2)); } } p.y -= Math.min(lower, .25);
      for (const k of ["handL", "handR"]) { const h = c[k], tt = t - LAG.arm, an = h.a(tt), r = h.r(tt), w = spin(turn([0, 1, 0], rad(p.yaw)), [h.s(tt), -Math.cos(an) * r, Math.sin(an) * r]), S = add(f.limbs[k].from, [0, -Math.min(lower, .25), 0]); p[k].x = S[0] + w[0]; p[k].y = Math.max(.03, S[1] + w[1]); p[k].z = S[2] + w[2]; const x = h.stuck[a], y = h.stuck[b], s = soft(u); if (x && y && x.who === y.who && x.bone === y.bone && !x.hand && !y.hand) p.stick[k] = { ...x, at: x.at.map((n, i) => mix(n, y.at[i], s)), palm: x.palm.map((n, i) => mix(n, y.palm[i], s)), share: 1 }; else if (x && y && x.hand && x.hand === y.hand) p.stick[k] = { ...x, share: 1 }; else if (x && s < .5) p.stick[k] = { ...x, share: 1 - soft(u / .5) }; else if (y && s >= .5) p.stick[k] = { ...y, share: soft((u - .5) / .5) }; }
      const x = c.head[a], y = c.head[b]; if (x && y && x.who === y.who && x.bone === y.bone) p.stick.head = { ...x, at: x.at.map((n, i) => mix(n, y.at[i], soft(u))) };
      p.parts = Object.fromEntries(Object.entries(c.parts).map(([id, a]) => [id, a.map((get, n) => get(t - .05 * n))])); now[who] = p;
    }
    return both(now, shapes, room);
  };
  return { whole, sample, start: (i) => T[at.indexOf(i)] ?? 0, where };
};

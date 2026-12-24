// Her ponytail: two short lengths hung from the back of her head, that swing, fall, and lie on her back or on the bed.
import { REST } from "./body.js"; import { BONES } from "./people.js"; import { add, len, mul, norm, spin, sub, swing, then } from "./math.js";
const N = Object.fromEntries(BONES.map((name, i) => [name, i])), J = REST.her.J, A = J[N.tail1], B = J[N.tail2], down1 = norm(sub(B, A)), long1 = len(sub(B, A)), long2 = .30, down2 = norm([0, -1, .06]);
export const createHair = () => {
  let p = null, was = null;
  const step = (f, dt) => {
    const k = f.K.all, h = N.head, root = add(f.P[h], spin(f.Q[h], mul(sub(A, J[h]), k))), L = [long1 * k, long2 * k], hang = () => { const a = add(root, mul(spin(f.Q[h], down1), L[0])); return [a, add(a, mul(spin(f.Q[h], down2), L[1]))]; };
    if (!p || len(sub(p[0], root)) > 1.2) { p = hang(); was = p.map((v) => [...v]); }
    const next = p.map((v, i) => add(add(v, mul(sub(v, was[i]), .93)), [0, -9.8 * dt * dt, 0])); was = p; p = next;
    const solid = [[f.P[N.neck01], f.dots.head, .075, .100], [f.P[N.spine03], f.P[N.neck01], .125, .100]], out = (v) => { for (const [a, b, r0, r1] of solid) { const d = sub(b, a), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, t = Math.max(0, Math.min(1, (d[0] * (v[0] - a[0]) + d[1] * (v[1] - a[1]) + d[2] * (v[2] - a[2])) / l)), c = add(a, mul(d, t)), e = sub(v, c), far = len(e), r = (r0 + (r1 - r0) * t) * k; if (far < r) v = add(c, mul(e, r / (far || 1))); } return v[1] < .03 ? [v[0], .03, v[2]] : v; };
    for (let i = 0; i < 4; i += 1) { p[0] = out(add(root, mul(norm(sub(p[0], root)), L[0]))); p[1] = out(add(p[0], mul(norm(sub(p[1], p[0])), L[1]))); }
    // (It never folds up over her head.)
    const q1 = then(swing(norm(spin(f.Q[h], down1)), norm(sub(p[0], root))), f.Q[h]), q2 = then(swing(norm(spin(q1, down2)), norm(sub(p[1], p[0]))), q1); return [q1, q2];
  };
  return { step, reset() { p = null; }, settle(f) { p = null; let q; for (let i = 0; i < 70; i += 1) { q = step(f, .02); if (i % 3 === 0) was = p.map((v, j) => [0, 1, 2].map((n) => (v[n] + was[j][n]) / 2)); } was = p.map((v) => [...v]); return q; } };
};

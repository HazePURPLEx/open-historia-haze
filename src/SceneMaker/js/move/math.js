// Small sums on arrays that already exist, so that nothing is thrown away while people move. Vectors [x,y,z], turns [x,y,z,w]. The first
// argument is always where the answer goes, and may be one of the others.
export const RAD = Math.PI / 180, DEG = 180 / Math.PI;
export const v3 = (x = 0, y = 0, z = 0) => Float64Array.of(x, y, z), q4 = () => Float64Array.of(0, 0, 0, 1);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
export const soft = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), softer = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10));
// 0 well below, the number itself well above, and no corner between: `m` is how round.
export const hinge = (p, m) => (p <= -m ? 0 : p >= m ? p : (p + m) * (p + m) / (4 * m)), hingeSlope = (p, m) => (p <= -m ? 0 : p >= m ? 1 : (p + m) / (2 * m));
// Up to `at` as it is, then ever slower towards `most`.
export const ease = (d, at, most) => (d <= at ? d : at + (most - at) * (1 - Math.exp(-(d - at) / (most - at))));
export const limit = (a, m) => (Math.abs(a) <= m * .7 ? a : Math.sign(a) * ease(Math.abs(a), m * .7, m));

export const set = (o, x, y, z) => { o[0] = x; o[1] = y; o[2] = z; return o; }, put = (o, a) => { o[0] = a[0]; o[1] = a[1]; o[2] = a[2]; return o; };
export const add = (o, a, b) => { o[0] = a[0] + b[0]; o[1] = a[1] + b[1]; o[2] = a[2] + b[2]; return o; }, sub = (o, a, b) => { o[0] = a[0] - b[0]; o[1] = a[1] - b[1]; o[2] = a[2] - b[2]; return o; };
export const mul = (o, a, k) => { o[0] = a[0] * k; o[1] = a[1] * k; o[2] = a[2] * k; return o; }, addMul = (o, a, b, k) => { o[0] = a[0] + b[0] * k; o[1] = a[1] + b[1] * k; o[2] = a[2] + b[2] * k; return o; };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), dist = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return Math.sqrt(x * x + y * y + z * z); };
export const cross = (o, a, b) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; };
export const norm = (o, a) => { const l = len(a) || 1e-9; o[0] = a[0] / l; o[1] = a[1] / l; o[2] = a[2] / l; return o; }, lerp = (o, a, b, t) => { o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; return o; };
// The part of `a` that is square to the unit `u`, made one long.
export const square = (o, a, u) => { const d = dot(a, u); o[0] = a[0] - u[0] * d; o[1] = a[1] - u[1] * d; o[2] = a[2] - u[2] * d; return norm(o, o); };

export const qput = (o, a) => { o[0] = a[0]; o[1] = a[1]; o[2] = a[2]; o[3] = a[3]; return o; }, qset = (o, x, y, z, w) => { o[0] = x; o[1] = y; o[2] = z; o[3] = w; return o; };
export const qmul = (o, a, b) => { const x = a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], y = a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], z = a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], w = a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]; o[0] = x; o[1] = y; o[2] = z; o[3] = w; return o; };
export const qback = (o, a) => { o[0] = -a[0]; o[1] = -a[1]; o[2] = -a[2]; o[3] = a[3]; return o; };
export const qnorm = (o, a) => { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3]) || 1; o[0] = a[0] / l; o[1] = a[1] / l; o[2] = a[2] / l; o[3] = a[3] / l; return o; };
export const spin = (o, q, v) => { const x = v[0], y = v[1], z = v[2], qx = q[0], qy = q[1], qz = q[2], w = q[3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x); o[0] = x + w * tx + qy * tz - qz * ty; o[1] = y + w * ty + qz * tx - qx * tz; o[2] = z + w * tz + qx * ty - qy * tx; return o; };
export const unspin = (o, q, v) => { const x = v[0], y = v[1], z = v[2], qx = -q[0], qy = -q[1], qz = -q[2], w = q[3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x); o[0] = x + w * tx + qy * tz - qz * ty; o[1] = y + w * ty + qz * tx - qx * tz; o[2] = z + w * tz + qx * ty - qy * tx; return o; };
export const turn = (o, axis, a) => { const s = Math.sin(a / 2); o[0] = axis[0] * s; o[1] = axis[1] * s; o[2] = axis[2] * s; o[3] = Math.cos(a / 2); return o; };
const T = q4();
export const qx = (o, q, a) => { const s = Math.sin(a / 2); qset(T, s, 0, 0, Math.cos(a / 2)); return qmul(o, q, T); }, qy = (o, q, a) => { const s = Math.sin(a / 2); qset(T, 0, s, 0, Math.cos(a / 2)); return qmul(o, q, T); }, qz = (o, q, a) => { const s = Math.sin(a / 2); qset(T, 0, 0, s, Math.cos(a / 2)); return qmul(o, q, T); };
export const between = (o, a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } let ka = 1 - t, kb = t; if (d < .9995) { const w = Math.acos(d), n = Math.sin(w); ka = Math.sin(ka * w) / n; kb = Math.sin(kb * w) / n; } kb *= s; o[0] = a[0] * ka + b[0] * kb; o[1] = a[1] * ka + b[1] * kb; o[2] = a[2] * ka + b[2] * kb; o[3] = a[3] * ka + b[3] * kb; return qnorm(o, o); };
// The shortest turn that takes the unit `a` to the unit `b`.
export const swing = (o, a, b) => { const d = dot(a, b); if (d < -.99999) { const x = Math.abs(a[0]) < .8 ? 1 : 0, y = 1 - x, l = Math.hypot(a[2] * -y, a[2] * x, a[0] * y - a[1] * x) || 1; return qset(o, -a[2] * y / l, a[2] * x / l, (a[0] * y - a[1] * x) / l, 0); } o[0] = a[1] * b[2] - a[2] * b[1]; o[1] = a[2] * b[0] - a[0] * b[2]; o[2] = a[0] * b[1] - a[1] * b[0]; o[3] = 1 + d; return qnorm(o, o); };
// The turn whose axes are a, b and a x b (both units, square to each other).
export const axes = (o, a, b) => {
  const m00 = a[0], m10 = a[1], m20 = a[2], m01 = b[0], m11 = b[1], m21 = b[2], m02 = m10 * m21 - m20 * m11, m12 = m20 * m01 - m00 * m21, m22 = m00 * m11 - m10 * m01, tr = m00 + m11 + m22;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return qset(o, (m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4); }
  if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return qset(o, s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s); }
  if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return qset(o, (m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s); }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2; return qset(o, (m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s);
};
// How far `q` turns about the unit `axis`, -pi..pi.
export const twistOf = (q, axis) => { let a = 2 * Math.atan2(q[0] * axis[0] + q[1] * axis[1] + q[2] * axis[2], q[3]); if (a > Math.PI) a -= 2 * Math.PI; else if (a < -Math.PI) a += 2 * Math.PI; return a; };
export const nearAngle = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI; return b + d; };
// A number that looks chosen by chance but is always the same for the same place.
export const chance = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// The nearest places on two lengths: how far along each goes in out[0] and out[1]; returns how far apart they are.
export const nearest = (out, a, b, c, d) => {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2], wx = a[0] - c[0], wy = a[1] - c[1], wz = a[2] - c[2];
  const A = ux * ux + uy * uy + uz * uz + 1e-12, B = ux * vx + uy * vy + uz * vz, C = vx * vx + vy * vy + vz * vz + 1e-12, D = ux * wx + uy * wy + uz * wz, E = vx * wx + vy * wy + vz * wz, det = A * C - B * B;
  let s = det > 1e-10 * A * C ? clamp((B * E - C * D) / det, 0, 1) : .5, t = (B * s + E) / C; if (t < 0) { t = 0; s = clamp(-D / A, 0, 1); } else if (t > 1) { t = 1; s = clamp((B - D) / A, 0, 1); }
  out[0] = s; out[1] = t; return Math.hypot(wx + ux * s - vx * t, wy + uy * s - vy * t, wz + uz * s - vz * t);
};

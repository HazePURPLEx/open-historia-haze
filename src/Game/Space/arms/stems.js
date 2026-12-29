/*! Open Historia — what winds, hangs and pricks: vines, thorns and chains on a weapon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In the measures of kit.js: millimetres, [x to the side, y up, z backwards].
export const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A stem along spots ([x across, y, z] in the kit's own measures), `r(t)` thick. `keel`: how far a ridge stands out on it, to either side, like the back of a thorn (0: round). */
export const stem = (b, stuff, spots, r, around = 8, dense = 7, keel = 0) => {
  const n = spots.length - 1, at = (t) => { const k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k, [a, p, q, z] = [spots[Math.max(0, k - 1)], spots[k], spots[k + 1], spots[Math.min(n, k + 2)]]; return [0, 1, 2].map((i) => 0.5 * (2 * p[i] + (q[i] - a[i]) * u + (2 * a[i] - 5 * p[i] + 4 * q[i] - z[i]) * u * u + (3 * p[i] - a[i] - 3 * q[i] + z[i]) * u ** 3)); };
  const many = n * dense, rows = Array.from({ length: many + 1 }, (_, i) => { const t = i / many, d = unit(at(Math.min(1, t + 0.004)).map((v, k) => v - at(Math.max(0, t - 0.004))[k])), e = unit(cross(d, Math.abs(d[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0])); return { m: at(t), e, g: cross(d, e), r: r(t) }; }), way = (i, k) => { const a = (k / around) * 6.28318, { e, g } = rows[i]; return e.map((v, j) => v * Math.cos(a) + g[j] * Math.sin(a)); };
  return b.net(stuff, many, around, (i, k) => rows[i].m.map((v, j) => v + way(i, k)[j] * rows[i].r * (1 + keel * Math.abs(Math.sin((k / around) * 6.28318)) ** 5)), way);
};
/** How thick a stem is along its way: thin where it begins and at its tip. */
export const swell = (thick, a = 0.25, z = 0.15) => (t) => thick * (a + (1 - a) * Math.min(1, t * 5)) * (z + (1 - z) * Math.min(1, (1 - t) * 3));
/** The same on both flanks: `work(side)`, 1 right and -1 left. */
export const flanks = (work) => { work(1); work(-1); };
/** A link of a chain: a ring at [y, f], hanging, standing one way or the other. */
export const link = (b, stuff, y, f, r, across) => stem(b, stuff, Array.from({ length: 13 }, (_, n) => { const a = (n / 12) * 6.28318, u = Math.cos(a) * r * 0.66, v = Math.sin(a) * r; return across ? [u, y + v, -f] : [0, y + v, -f + u]; }), () => r * 0.24, 6, 1);
/** A thorn from `spots[0]` to its point, through whatever lies between; `r` millimetres thick at its foot. */
export const thorn = (b, stuff, spots, r, around = 8) => stem(b, stuff, spots, (t) => r * (1 - t) ** 0.8 + 0.12, around, spots.length > 2 ? 5 : 3, 0.55);
/** A chain that lies along `spots`, link by link, each turned a quarter to the one before. */
export const chained = (b, stuff, spots, r) => {
  const far = [0]; for (let n = 1; n < spots.length; n += 1) far.push(far[n - 1] + Math.hypot(...spots[n].map((v, i) => v - spots[n - 1][i]))); const all = far[far.length - 1], many = Math.max(1, Math.round(all / (r * 1.52)));
  const at = (l) => { const n = Math.min(spots.length - 1, Math.max(1, far.findIndex((v) => v >= l - 1e-6))), k = (l - far[n - 1]) / (far[n] - far[n - 1] || 1); return spots[n].map((v, i) => spots[n - 1][i] + (v - spots[n - 1][i]) * k); };
  for (let n = 0; n < many; n += 1) { const l = ((n + 0.5) / many) * all, m = at(l), d = unit(at(Math.min(all, l + r)).map((v, i) => v - at(Math.max(0, l - r))[i])), e = unit(cross(d, Math.abs(d[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0])), g = cross(d, e), w = n % 2 ? e : g; stem(b, stuff, Array.from({ length: 11 }, (_, k) => { const a = (k / 10) * 6.28318; return m.map((v, i) => v + d[i] * Math.sin(a) * r + w[i] * Math.cos(a) * r * 0.62); }), () => r * 0.23, 5, 1); }
};
/** A stone or an iron with cut sides: [f along `way`, how thick] from its foot to its point. */
export const cut = (b, stuff, [x, y, z], rows, sides = 6) => { const row = ([h, r]) => Array.from({ length: sides }, (_, k) => [x + Math.cos((k / sides) * 6.28318) * r, y - h, z + Math.sin((k / sides) * 6.28318) * r]), rings = rows.map(row), faces = []; for (let i = 0; i + 1 < rows.length; i += 1) for (let k = 0; k < sides; k += 1) { const q = (k + 1) % sides, a = ((k + 0.5) / sides) * 6.28318, [h0, r0] = rows[i], [h1, r1] = rows[i + 1], w = unit([Math.cos(a) * (h1 - h0), r1 - r0, Math.sin(a) * (h1 - h0)]); faces.push([[rings[i][k], w, 0], [rings[i][q], w, 0], [rings[i + 1][q], w, 0]], [[rings[i][k], w, 0], [rings[i + 1][q], w, 0], [rings[i + 1][k], w, 0]]); } return b.of(stuff).faces(faces); };

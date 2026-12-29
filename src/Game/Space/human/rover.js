/*! Open Historia — the rover that stands about in people's colonies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Six wheels, a cabin with air in it, 5.4 metres long and 2.5 wide: white plates, orange marks, dark glass. Drawn into a builder of walk/shapes.js, so it is made of what the houses are made of. Its front is +z before it is turned.
import { KIND } from "../walk/shapes.js";

const { panel, metal, paint, tinted, sign } = KIND, WHITE = "#d6d4ce", DARK = "#24272b", STEEL = "#8b9096", ORANGE = "#c65a1c", RUBBER = "#1d1c1b";
const sharp = (v, e) => Math.sign(v) * Math.abs(v) ** e;
export const ROVER = Object.freeze({ long: 5.4, wide: 2.5, high: 2.75 });

/** `at`: where its middle stands, `turn`: which way its front looks (0 is +z, a quarter of a circle is +x), `coat`: the colour of its marks. */
export const rover = (b, { x, z, y = 0, turn = 0, coat = ORANGE }) => {
  const c = Math.cos(turn), s = Math.sin(turn), P = (px, py, pz) => [x + px * c + pz * s, y + py, z - px * s + pz * c], bar = (a, d, r, kind, hex, more) => b.bar(P(...a), P(...d), r, kind, hex, more);
  // A box by its middle and halves, its edges taken off, so that light runs along them.
  const box = (px, py, pz, w, h, d, kind, hex, r = 0.03) => { const at = (u, v) => { const a = -u * Math.PI * 2, e = v * Math.PI - Math.PI / 2, q = 0.16, n = [sharp(Math.cos(e), q) * sharp(Math.cos(a), q), sharp(Math.sin(e), q), sharp(Math.cos(e), q) * sharp(Math.sin(a), q)], half = [w, h, d].map((k) => Math.max(0.001, k - r)); return P(px + n[0] * half[0] + n[0] * r, py + n[1] * half[1] + n[1] * r, pz + n[2] * half[2] + n[2] * r); }; b.sheet(at, 24, 10, kind, hex, { skin: (u, v) => [u * (w + d) * 4, v * h * 2] }); };
  // The cabin: one skin from nose to tail. `t` 0 at the tail, 1 at the nose; `a` round it, 0 at its right side, a quarter up on the roof.
  const TAIL = -2.35, NOSE = 2.55, body = (a, t, out = 0) => {
    const l = t * 2 - 1, end = (1 - Math.abs(l) ** 7) ** (1 / 7), rise = Math.min(1, Math.max(0, (t - 0.66) / 0.34)), wide = (1.13 - 0.10 * rise) * (0.55 + 0.45 * end) + out, top = 2.48 - 0.86 * rise ** 1.7 - 0.10 * (1 - end), low = 0.92 + 0.10 * rise, mid = (top + low) / 2, high = ((top - low) / 2) * (0.35 + 0.65 * end) + out, up = Math.sin(a), side = Math.cos(a), lean = 1 - 0.13 * Math.max(0, sharp(up, 0.36));
    return P(sharp(side, 0.34) * wide * lean, mid + sharp(up, 0.36) * high, TAIL + (NOSE - TAIL) * t + Math.sign(l) * out);
  };
  const skin = (from, to, t0, t1, nu, nv, kind, hex, out = 0, a0 = Math.min(from, to), a1 = Math.max(from, to)) => b.sheet((u, v) => body(a0 + (a1 - a0) * u, t0 + (t1 - t0) * v, out), nu, nv, kind, hex, { skin: (u, v) => [(a0 + (a1 - a0) * u) * 1.15, (t0 + (t1 - t0) * v) * 4.9] });
  skin(Math.PI * 2, 0, 0.004, 0.996, 72, 44, panel, WHITE);
  // (Its two ends, closed.)
  for (const [t, q] of [[0.004, -1], [0.996, 1]]) b.sheet((u, v) => { const a = u * Math.PI * 2 * q, rim = body(a, t), far = body(a + Math.PI, t), up = body(Math.PI / 2, t), low = body(-Math.PI / 2, t), mid = [0, 1, 2].map((k) => (k === 1 ? (up[1] + low[1]) / 2 : (rim[k] + far[k]) / 2)); return rim.map((w, k) => w + (mid[k] - w) * Math.min(0.999, v)); }, 72, 3, panel, WHITE, { skin: (u, v) => [Math.cos(u * 6.283) * (1 - v), Math.sin(u * 6.283) * (1 - v)] });
  // Glass: before him, and one window on each side; a dark seam round each.
  skin(Math.PI - 0.62, 0.62, 0.775, 0.955, 26, 12, paint, DARK, 0.008); skin(Math.PI - 0.68, 0.68, 0.79, 0.94, 26, 12, tinted, "#38505c", 0.02);
  for (const [a0, a1] of [[0.62, 0.10], [Math.PI - 0.10, Math.PI - 0.62]]) { skin(a0 + 0.03, a1 - 0.03, 0.44, 0.735, 12, 16, paint, DARK, 0.006); skin(a0, a1, 0.455, 0.72, 12, 16, tinted, "#38505c", 0.018); }
  // The marks: a band all round behind the windows, a broad one along each side, and the door with its rim, handle and step.
  skin(Math.PI, 0, 0.36, 0.395, 40, 3, paint, coat, 0.006); for (const [a0, a1] of [[-0.14, -0.42], [Math.PI + 0.42, Math.PI + 0.14]]) skin(a0, a1, 0.10, 0.90, 6, 30, paint, coat, 0.006);
  for (const q of [-1, 1]) { for (const pz of [-1.34, -0.55]) bar([q * 1.145, 1.02, pz], [q * 1.06, 2.2, pz], 0.012, paint, DARK); bar([q * 1.06, 2.2, -1.34], [q * 1.06, 2.2, -0.55], 0.012, paint, DARK); bar([q * 1.175, 1.62, -0.72], [q * 1.175, 1.62, -0.92], 0.018, metal, STEEL, { sides: 8 }); box(q * 1.24, 0.62, -0.95, 0.16, 0.025, 0.42, metal, DARK, 0.01); for (const pz of [-1.3, -0.6]) bar([q * 1.05, 0.95, pz], [q * 1.3, 0.62, pz], 0.022, metal, DARK); }
  // Beneath it: the frame, its arms and six wheels, each with a hub, spokes and cleats.
  box(0, 0.78, 0, 0.72, 0.17, 2.35, metal, "#3a3e42"); box(0, 0.98, 0, 0.98, 0.07, 2.2, metal, DARK);
  for (const q of [-1, 1]) for (const wz of [-1.72, 0, 1.72]) {
    const R = 0.54, half = 0.21, wx = q * 1.02, W = [[-1, 0.62], [-1, 0.86], [-0.86, 0.965], [-0.55, 1], [0.55, 1], [0.86, 0.965], [1, 0.86], [1, 0.62], [0.72, 0.58], [0.55, 0.30], [0.62, 0.001]];
    const ring = (from, to, kind, hex) => { for (let n = from; n < to; n += 1) { const [[l0, r0], [l1, r1]] = [W[n], W[n + 1]]; b.sheet((u, v) => { const a = -u * Math.PI * 2, l = l0 + (l1 - l0) * v, r = (r0 + (r1 - r0) * v) * R; return P(wx + q * l * half, R + Math.sin(a) * r, wz + Math.cos(a) * r * q); }, 28, 1, kind, hex, { both: n > 6, skin: (u, v) => [u * 3.4, v * 0.2] }); } };
    ring(0, 7, paint, RUBBER); ring(7, 10, metal, STEEL); for (let n = 0; n < 22; n += 1) { const a = (n / 22) * Math.PI * 2, e = a + 0.10; for (const side of [-1, 1]) bar([wx + side * half * 0.95, R + Math.sin(side > 0 ? a : e) * R * 0.975, wz + Math.cos(side > 0 ? a : e) * R * 0.975], [wx + side * 0.012, R + Math.sin(a + 0.05) * R * 0.99, wz + Math.cos(a + 0.05) * R * 0.99], 0.03, paint, RUBBER, { sides: 4 }); }
    for (let n = 0; n < 6; n += 1) { const a = (n / 6) * Math.PI * 2; bar([wx + q * half * 0.66, R + Math.sin(a) * 0.1, wz + Math.cos(a) * 0.1], [wx + q * half * 0.86, R + Math.sin(a) * 0.30, wz + Math.cos(a) * 0.30], 0.028, metal, DARK); } bar([wx + q * half * 0.55, R, wz], [wx + q * half * 1.02, R, wz], 0.095, paint, coat, { sides: 14, r2: 0.07 }); b.sheet((u, v) => { const a = u * Math.PI * 2; return P(wx + q * half * 1.02, R + Math.sin(a) * 0.07 * (1 - v), wz + Math.cos(a) * 0.07 * (1 - v) * q); }, 14, 1, paint, coat, { both: true });
    bar([q * 0.6, 0.80, wz + 0.05], [wx - q * half * 0.7, R, wz], 0.075, metal, "#54595e", { sides: 10 }); bar([q * 0.66, 0.95, wz + 0.22], [wx - q * half * 0.9, R + 0.1, wz + 0.05], 0.05, metal, STEEL, { sides: 10 }); bar([q * 0.66, 0.95, wz + 0.22], [q * 0.74, 0.8, wz + 0.16], 0.07, paint, coat, { sides: 10 });
    // (A guard over each wheel.)
    b.sheet((u, v) => { const a = 0.35 + (1 - u) * (Math.PI - 0.7); return P(wx + q * (-0.24 + v * 0.52), R + Math.sin(a) * 0.70, wz + Math.cos(a) * 0.70 * q); }, 14, 1, panel, "#4a4e52", { thick: 0.02 });
  }
  // Its face: lamps, a bumper, two hooks; the tail: a ladder, red lamps, two bottles of air.
  box(0, 0.80, 2.52, 0.98, 0.10, 0.10, metal, DARK); for (const q of [-1, 1]) { box(q * 0.72, 1.12, 2.50, 0.21, 0.085, 0.06, paint, DARK); for (const k of [-0.09, 0.09]) bar([q * 0.72 + k, 1.12, 2.555], [q * 0.72 + k, 1.12, 2.575], 0.057, metal, STEEL, { sides: 16 }), b.sheet((u, v) => { const a = u * Math.PI * 2; return P(q * 0.72 + k + Math.cos(a) * 0.049 * (1 - v), 1.12 + Math.sin(a) * 0.049 * (1 - v), 2.577 + 0.008 * v * (2 - v)); }, 16, 4, tinted, "#c3cdd2", { both: true }); bar([q * 0.35, 0.72, 2.6], [q * 0.35, 0.72, 2.72], 0.035, paint, coat, { sides: 8 });
    box(q * 0.86, 1.42, -2.36, 0.045, 0.16, 0.03, sign, "#b3160c"); bar([q * 0.5, 1.18, -2.47], [q * 0.5, 1.92, -2.47], 0.14, paint, "#c9c6bf", { sides: 16 }); bar([q * 0.5, 1.92, -2.47], [q * 0.5, 2.0, -2.47], 0.14, paint, "#c9c6bf", { sides: 16, r2: 0.05 }); bar([q * 0.5, 2.0, -2.47], [q * 0.5, 2.07, -2.47], 0.03, metal, STEEL); for (const h of [1.32, 1.75]) bar([q * 0.5, h, -2.47], [q * 0.5, h + 0.04, -2.47], 0.15, metal, DARK, { sides: 16 }); }
  for (const q of [-0.2, 0.2]) bar([q, 0.8, -2.52], [q, 2.62, -2.36], 0.02, metal, STEEL); for (let n = 0; n < 6; n += 1) bar([-0.2, 1.0 + n * 0.28, -2.5 + n * 0.022], [0.2, 1.0 + n * 0.28, -2.5 + n * 0.022], 0.015, metal, STEEL);
  // On its roof: a rack with cases and a rolled sheet, a bar of lamps, a mast and a dish.
  for (const q of [-0.82, 0.82]) { bar([q, 2.66, -2.0], [q, 2.66, 0.55], 0.022, metal, DARK, { sides: 8 }); for (const pz of [-1.9, -1.1, -0.3, 0.45]) bar([q, 2.66, pz], [q, 2.42, pz], 0.018, metal, DARK); } for (const pz of [-1.95, -1.3, -0.65, 0, 0.5]) bar([-0.82, 2.64, pz], [0.82, 2.64, pz], 0.016, metal, DARK);
  box(-0.38, 2.79, -1.5, 0.36, 0.13, 0.28, panel, "#7f8488"); box(0.42, 2.77, -1.55, 0.30, 0.11, 0.34, paint, coat); box(-0.42, 2.76, -0.75, 0.30, 0.10, 0.30, panel, "#b9b6ae"); bar([0.12, 2.76, -0.95], [0.74, 2.76, -0.95], 0.10, paint, "#6f6a5c", { sides: 14 }); bar([0.12, 2.75, -0.7], [0.74, 2.75, -0.7], 0.085, paint, "#8d8674", { sides: 14 });
  box(0, 2.62, 0.62, 0.62, 0.055, 0.05, paint, DARK); for (let n = 0; n < 5; n += 1) box(-0.46 + n * 0.23, 2.62, 0.672, 0.085, 0.036, 0.012, tinted, "#c3cdd2", 0.005); bar([0.7, 2.45, -2.05], [0.7, 4.05, -2.12], 0.018, metal, STEEL, { r2: 0.006 }); bar([-0.7, 2.45, -2.0], [-0.7, 2.98, -2.0], 0.03, metal, STEEL); b.lathe(...((p) => [p[0], p[2]])(P(-0.7, 0, -2.0)), [[y + 2.98, 0.02], [y + 3.02, 0.17], [y + 3.09, 0.25]], panel, WHITE, { sides: 18 }); b.lathe(...((p) => [p[0], p[2]])(P(-0.7, 0, -2.0)), [[y + 3.09, 0.25], [y + 3.04, 0.15], [y + 3.0, 0.01]], metal, STEEL, { sides: 18 });
};

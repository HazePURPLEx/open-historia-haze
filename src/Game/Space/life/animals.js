/*! Open Historia — the bodies of animals from other worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One is made from the same words that tell of it (runtime/space/age/life.js): its plan, limbs, eyes, skin and colour. So the picture and the words can't
// disagree, and the same one looks the same every time. One long, the front to +x, the ground at y 0. Pure, and worked out in lifeWorker.js.
import { ball, cell, cone, fbm, mesh, noise, tri } from "./skin.js";

const COL = { sand: [0.55, 0.42, 0.27], slate: [0.24, 0.27, 0.3], rust: [0.4, 0.19, 0.1], bone: [0.68, 0.62, 0.5], ash: [0.38, 0.37, 0.35], olive: [0.29, 0.28, 0.18], umber: [0.25, 0.16, 0.1], chalk: [0.72, 0.7, 0.65], soot: [0.08, 0.075, 0.07], clay: [0.45, 0.28, 0.2], moss: [0.27, 0.29, 0.18], copper: [0.45, 0.24, 0.13], ink: [0.07, 0.08, 0.11], pale: [0.66, 0.6, 0.55], straw: [0.6, 0.51, 0.36], flint: [0.3, 0.29, 0.28] };
const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
// A row of numbers from 0 to 1, always the same one for the same `s`.
export const rng = (s) => {
  let a = s >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};
// Round cones from point to point, each point [x, y, z, how thick]; and more points between a few, on a smooth line.
export const chain = (pts, k, tag) => pts.slice(1).map((p, i) => cone(pts[i].slice(0, 3), p.slice(0, 3), pts[i][3], p[3], k, tag));
export const curve = (pts, n) => {
  const out = [];
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) {
    const t = j / n, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    out.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
  }
  out.push(pts.at(-1));
  return out;
};
// How each kind of skin stands out.
const skinDisp = (skin, L, amt = 1) => {
  const f = 1 / L;
  return skin === "hide" ? (x, y, z) => {
    const w = fbm(x * 14 * f, y * 26 * f, z * 14 * f, 4) - 0.47, c = cell(x * 42 * f, y * 42 * f, z * 42 * f);
    return amt * L * (0.01 * w + 22e-4 * Math.min(0.5, c[1] - c[0]));
  } : skin === "plates" ? (x, y, z) => {
    const c = cell(x * 19 * f, y * 27 * f, z * 19 * f);
    return amt * L * (62e-4 * Math.min(0.3, c[1] - c[0]) / 0.3 - 3e-3 - 4e-3 * c[0] + 3e-3 * (fbm(x * 60 * f, y * 60 * f, z * 60 * f, 2) - 0.4) + 8e-3 * (fbm(x * 8 * f, y * 8 * f, z * 8 * f, 2) - 0.4));
  } : skin === "scales" ? (x, y, z) => {
    const c = cell(x * 46 * f, y * 46 * f, z * 46 * f);
    return amt * L * (42e-4 * Math.min(0.4, c[1] - c[0]) / 0.4 + 6e-3 * (fbm(x * 9 * f, y * 9 * f, z * 9 * f, 2) - 0.4));
  } : skin === "quills" || skin === "down" ? (x, y, z) => {
    const n = noise((x * 0.35 + y * 0.4) * 90 * f, y * 0.35 * 90 * f, z * 90 * f);
    return amt * L * ((skin === "quills" ? 0.014 : 8e-3) * n + 8e-3 * (fbm(x * 12 * f, y * 12 * f, z * 12 * f, 2) - 0.4));
  } : (x, y, z) => amt * L * 4e-3 * (fbm(x * 7 * f, y * 7 * f, z * 7 * f, 2) - 0.4);
};
// How dull each is.
const ROUGH = { hide: 0.82, plates: 0.6, scales: 0.5, quills: 0.95, down: 1, slick: 0.22 };
// Its colour: stripes, spots, a dark back or none of them, a paler belly.
const painter = (base, seed, L, H, skin) => {
  const r = rng(seed), kind = Math.floor(r() * 4), b2 = base.map((v) => v * (0.35 + r() * 0.3)), belly = mix(base, [0.62, 0.55, 0.45], 0.35), f = 1 / L;
  return (x, y, z, n, ao) => {
    let c = base.slice();
    const q = fbm(x * 5 * f + seed % 97, y * 5 * f, z * 5 * f, 3);
    let m = kind === 0 ? Math.max(0, Math.min(1, (Math.sin(x * 26 * f + q * 9) - 0.1) * 2)) : kind === 1 ? Math.max(0, Math.min(1, (fbm(x * 9 * f + 3, y * 9 * f, z * 9 * f, 3) - 0.47) * 9)) : kind === 2 ? Math.max(0, Math.min(1, (y / H - 0.62) * 3)) : 0;
    c = mix(c, b2, m * 0.65);
    if (n[1] < -0.1) c = mix(c, belly, Math.min(0.6, -n[1] * 0.7));
    const g = 0.72 + 0.56 * fbm(x * 22 * f, y * 22 * f, z * 22 * f, 3);
    c = c.map((v) => v * g);
    const e = skin === "plates" ? (() => {
      const d = cell(x * 19 * f, y * 27 * f, z * 19 * f);
      return 0.45 + 0.55 * Math.min(1, (d[1] - d[0]) / 0.16);
    })() : 1;
    return c.map((v) => Math.pow(v, 1.55) * ao * e);
  };
};
/** One of the kinds that aren't rooted: { skin (skin.js mesh), eyes: [[x, y, z, how big]], rough }. `res`: how fine. */
export const animalBody = (sp, { seed = 1, res = 120 } = {}) => {
  const L = 1, phase = (seed % 63) / 10, r = rng(seed), J = (a, b) => a + (b - a) * r(), P = [], eyes = [];
  let H = L * 0.6;
  const k = L * 0.05, base = COL[sp.colour] || COL.clay;
  let amt = 1;
  const leg = (hip, out, h, rad, ph, kneeUp = 0, foot = 1) => {
    const sw = Math.sin(ph) * h * 0.2, lift = Math.max(0, Math.cos(ph)) * h * 0.07, sg = Math.sign(hip[2]) || 0;
    const knee = [hip[0] + sw * 0.35 + h * 0.07, hip[1] - h * (0.45 - kneeUp), hip[2] + out * sg * 0.8], ank = [hip[0] + sw * 0.8 - h * 0.05, h * 0.12 + lift, hip[2] + out * sg], toe = [ank[0] + h * 0.03, rad * 0.45 + lift, ank[2]];
    P.push(cone(hip, knee, rad * 1.75, rad * 0.85, k * 1.1), cone(knee, ank, rad * 0.95, rad * 0.52, rad * 0.5), cone(ank, toe, rad * 0.52, rad * 0.68 * foot, rad * 0.35));
    for (let t = -1; t < 2; t++) P.push(cone(toe, [toe[0] + rad * 1.1 * foot, rad * 0.22 + lift, toe[2] + t * rad * 0.75 * foot], rad * 0.46, rad * 0.26, rad * 0.25));
  };
  const head = (at, dir, s, type) => {
    const [dx, dy] = dir, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
    const p = (t, u = 0, z = 0) => [at[0] + ux * t * s - uy * u * s, at[1] + uy * t * s + ux * u * s, at[2] + z * s];
    P.push(cone(p(-0.05), p(0.45, 0.02), 0.3 * s, 0.25 * s, k * 0.8), cone(p(0.45, 0.02), p(type === 1 ? 1.35 : 0.95, type === 1 ? -0.1 : -0.06), 0.24 * s, (type === 2 ? 0.2 : 0.1) * s, s * 0.2), cone(p(0.3, -0.2), p(type === 1 ? 1.15 : 0.8, -0.24), 0.13 * s, 0.07 * s, s * 0.07));
    if (type === 2) for (const z of [-1, 1]) P.push(cone(p(0.2, 0.25, z * 0.12), p(-0.35, 0.62, z * 0.2), 0.08 * s, 0.03 * s, s * 0.1));
    if (type === 3) for (const z of [-1, 1]) P.push(cone(p(0.9, -0.05, z * 0.08), p(1.35, -0.4, z * 0.16), 0.05 * s, 0.022 * s, s * 0.06), cone(p(0.85, -0.1, z * 0.13), p(1.15, -0.55, z * 0.3), 0.045 * s, 0.02 * s, s * 0.06));
    P.push(cone(p(0.15, 0.2, -0.16), p(0.5, 0.17, -0.15), 0.07 * s, 0.05 * s, s * 0.1), cone(p(0.15, 0.2, 0.16), p(0.5, 0.17, 0.15), 0.07 * s, 0.05 * s, s * 0.1));
    const E = sp.eyes || 0, pairs = E === 3 ? 1 : Math.floor(E / 2);
    for (let i = 0; i < pairs; i++) for (const z of [-1, 1]) eyes.push([...p(0.32 + i * 0.2, 0.12 - i * 0.03, z * (0.232 - i * 0.022)), s * (0.05 - i * 8e-3)]);
    if (E === 3) eyes.push([...p(0.3, 0.262), s * 0.045]);
  };
  const plan = sp.plan;
  if (plan === "walker" || plan === "runner") {
    const n = sp.legs, pairs = n / 2, h = L * (plan === "walker" ? J(0.52, 0.66) : J(0.42, 0.52)), b = L * (plan === "walker" ? J(0.125, 0.155) : J(0.09, 0.11)), bl = L * (pairs > 3 ? 0.62 : pairs > 2 ? 0.55 : 0.44);
    H = h + b * 2;
    const hump = J(-0.1, 0.5), x0 = -bl / 2, x1 = bl / 2;
    if (n === 2 || n === 3) {
      const B = curve([[-L * 0.55, h * 0.95, 0, b * 0.12], [-L * 0.3, h * 0.95, 0, b * 0.35], [-L * 0.08, h, 0, b * 0.95], [L * 0.1, h * 1.1, 0, b * 1.05], [L * 0.24, h * 1.3, 0, b * 0.5], [L * 0.33, h * 1.52, 0, b * 0.38]], 4);
      P.push(...chain(B, k));
      head([L * 0.34, h * 1.54, 0], [1, -0.12], L * 0.15, Math.floor(J(0, 3)));
      for (const z of [-1, 1]) leg([0, h, z * b * 0.6], b * 0.35, h, b * 0.36, phase + (z > 0 ? Math.PI : 0));
      if (n === 3) leg([-L * 0.18, h * 0.95, 0], 0, h * 0.95, b * 0.3, phase + 1.5);
    } else {
      const sag = J(0.02, 0.1);
      const B = curve([[x0 - L * 0.3, h * 0.72, 0, b * 0.1], [x0 - L * 0.12, h * 0.98, 0, b * 0.3], [x0, h * 1.03, 0, b * 0.92], [x0 * 0.35, h * (1 - sag), 0, b * 1.18], [x1 * 0.35, h * (1 - sag * 0.6), 0, b * 1.2], [x1, h * (1.05 + hump * 0.16), 0, b * (1 + hump * 0.25)]], 4);
      P.push(...chain(B, k));
      const nl = L * J(0.2, 0.34), na = J(-0.75, 0.35), nk = [x1 + Math.cos(na) * nl, h * 1.06 + Math.sin(na) * nl, 0];
      P.push(...chain(curve([[x1, h * 1.06, 0, b * 0.85], [x1 + Math.cos(na) * nl * 0.5, h * 1.1 + Math.sin(na) * nl * 0.45, 0, b * 0.55], [...nk, b * 0.42]], 4), k));
      head(nk, [1, -0.35 + Math.min(0, na * 0.7)], L * J(0.15, 0.19), Math.floor(J(0, 4)));
      for (let i = 0; i < pairs; i++) for (const z of [-1, 1]) leg([lerp(x0 * 0.94, x1 * 0.92, pairs > 1 ? i / (pairs - 1) : 0.5), h * 0.98, z * b * 0.68], b * 0.3, h * 0.98, b * (0.33 - 0.03 * pairs + 0.05), phase + i * 1.9 + (z > 0 ? Math.PI : 0));
      if (r() < 0.55) for (let i = 0; i < 14; i++) {
        const t = i / 13, x = lerp(x0 * 0.9, x1 * 1.05, t), y = h * 1.02 + b * (0.95 + hump * 0.2 * t);
        P.push(cone([x, y, 0], [x - L * 0.02, y + L * 0.045 * Math.sin(Math.PI * (0.12 + t * 0.85)), 0], L * 0.012, L * 4e-3, L * 0.012));
      }
    }
  } else if (plan === "low") {
    const pairs = sp.legs / 2, h = L * 0.12, b = L * 0.1, B = curve([[-L * 0.5, h * 0.6, 0, b * 0.12], [-L * 0.34, h * 0.85, 0, b * 0.5], [-L * 0.12, h * 1.15, 0, b * 1.05], [L * 0.12, h * 1.15, 0, b * 1.08], [L * 0.28, h * 1.05, 0, b * 0.75], [L * 0.34, h, 0, b * 0.6]], 4);
    H = L * 0.25;
    P.push(...chain(B, k));
    P.push(ball([0, h * 1.05, 0], b * 1.1, [2.3, 0.95, 1.45], k));
    head([L * 0.36, h * 0.95, 0], [1, -0.1], L * 0.15, Math.floor(J(0, 4)));
    for (let i = 0; i < pairs; i++) for (const z of [-1, 1]) {
      const x = lerp(-L * 0.27, L * 0.24, i / (pairs - 1)), s = Math.sin(phase + i * 2 + (z > 0 ? Math.PI : 0));
      P.push(cone([x, h, z * b * 1.1], [x + s * L * 0.02, h * 1.25, z * b * 2.1], b * 0.36, b * 0.26, k * 0.7), cone([x + s * L * 0.02, h * 1.25, z * b * 2.1], [x + s * L * 0.05, b * 0.18, z * b * 2.6], b * 0.26, b * 0.16, k * 0.25));
      for (let t = -1; t < 2; t++) P.push(cone([x + s * L * 0.05, b * 0.16, z * b * 2.6], [x + s * L * 0.05 + b * 0.42, b * 0.08, z * b * 2.6 + t * b * 0.3 + z * b * 0.12], b * 0.13, b * 0.05, b * 0.08));
    }
  } else if (plan === "shell") {
    const n = sp.legs, W = L * 0.36, D2 = L * 0.31, top = L * 0.4, leg_ = L * 0.15;
    H = leg_ + top;
    P.push({ ...ball([0, leg_, 0], 1, [W * 1.18, top, D2 * 1.18], L * 0.02, 1), cut: leg_ * 0.93 });
    P.push(ball([0, leg_ * 0.95, 0], 1, [W * 1.27, L * 0.05, D2 * 1.28], L * 0.03, 1));
    P.push(ball([0, leg_, 0], 1, [W * 0.95, L * 0.09, D2 * 0.95], k));
    P.push(...chain(curve([[W * 0.8, leg_ * 1.05, 0, L * 0.085], [W * 1.2, leg_ * 1.15, 0, L * 0.07], [W * 1.45, leg_ * 1.2, 0, L * 0.06]], 3), k * 0.6));
    head([W * 1.45, leg_ * 1.18, 0], [1, -0.4], L * 0.12, Math.floor(J(0, 4)));
    P.push(cone([-W, leg_ * 0.9, 0], [-W * 1.55, leg_ * 0.35, 0], L * 0.05, L * 0.012, k * 0.4));
    const side = Math.max(2, Math.floor(n / 2));
    for (let i = 0; i < side; i++) for (const z of [-1, 1]) {
      const x = lerp(-W * 0.78, W * 0.78, i / (side - 1)), s = Math.sin(phase + i * 2 + (z > 0 ? Math.PI : 0)) * L * 0.03;
      P.push(cone([x, leg_, z * D2 * 0.78], [x + s, leg_ * 0.5, z * D2 * 1.05], L * 0.062, L * 0.05, k * 0.5), cone([x + s, leg_ * 0.5, z * D2 * 1.05], [x + s * 1.6, L * 0.028, z * D2 * 1.05], L * 0.05, L * 0.046, k * 0.4));
      for (let t = -1; t < 2; t++) P.push(cone([x + s * 1.6, L * 0.025, z * D2 * 1.05], [x + s * 1.6 + L * 0.055, L * 0.014, z * D2 * 1.05 + t * L * 0.032], L * 0.026, L * 0.011, L * 0.015));
    }
  } else if (plan === "round") {
    const n = sp.legs, h = L * 0.62, b = L * 0.17;
    H = h + b * 1.2;
    P.push(ball([0, h, 0], 1, [b * 1.35, b * 0.85, b * 1.35], k), ball([0, h - b * 0.6, 0], 1, [b * 0.55, b * 0.7, b * 0.55], k * 1.4));
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + 0.3, c = Math.cos(a), s = Math.sin(a), q = (d, y) => [c * d, y, s * d], w = Math.sin(phase + i * 2.4) * 0.04 * L;
      P.push(cone(q(b * 0.8, h), q(L * 0.33, h * 1.12 + w), b * 0.4, b * 0.22, k), cone(q(L * 0.33, h * 1.12 + w), q(L * 0.4 + w, h * 0.42), b * 0.23, b * 0.14, b * 0.18), cone(q(L * 0.4 + w, h * 0.42), q(L * 0.46 + w, b * 0.08), b * 0.14, b * 0.07, b * 0.1));
      P.push(cone(q(b * 0.35, h - b), q(b * 0.5, h - b * 2.1), b * 0.09, b * 0.03, b * 0.1));
    }
    const E = sp.eyes || 0;
    for (let i = 0; i < E; i++) {
      const a = (i + 0.5) / E * 6.283 + 0.3;
      eyes.push([Math.cos(a) * b * 1.33, h + b * 0.12, Math.sin(a) * b * 1.33, b * 0.11]);
    }
  } else if (plan === "foot") {
    const b = L * 0.13;
    H = L * 0.36;
    P.push(...chain(curve([[-L * 0.5, b * 0.12, 0, b * 0.12], [-L * 0.3, b * 0.4, 0, b * 0.42], [-L * 0.05, b * 0.95, 0, b * 0.95], [L * 0.16, b * 1.05, 0, b * 0.95], [L * 0.32, b * 1.5, 0, b * 0.55], [L * 0.42, b * 1.9, 0, b * 0.4]], 4), k));
    P.push(ball([-0.02 * L, b * 0.18, 0], 1, [L * 0.42, b * 0.26, b * 1.65], k));
    for (let i = -2; i < 3; i++) P.push(cone([L * 0.43, b * 1.9, i * b * 0.12], [L * 0.5 + Math.abs(i) * -b * 0.05, b * (2.9 - Math.abs(i) * 0.9), i * b * 0.5], b * 0.13, b * 0.04, b * 0.12));
    if (sp.eyes) for (const z of [-1, 1]) eyes.push([L * 0.45, b * 2.05, z * b * 0.33, b * 0.075]);
    for (let i = 0; i < 9; i++) P.push(cone([lerp(-L * 0.25, L * 0.2, i / 8), b * 1.75, 0], [lerp(-L * 0.27, L * 0.17, i / 8), b * (1.95 + 0.5 * Math.sin(i * 0.4)), 0], b * 0.1, b * 0.04, b * 0.12));
  } else if (plan === "burrow") {
    const b = L * 0.085;
    H = L * 0.3;
    P.push(...chain(curve([[-L * 0.5, b * 0.2, L * 0.06, b * 0.25], [-L * 0.25, b * 0.75, -L * 0.04, b * 0.85], [0, b, L * 0.02, b * 1.02], [L * 0.22, b * 1.35, 0, b * 1.05], [L * 0.38, b * 2.1, 0, b * 0.85], [L * 0.47, b * 2.3, 0, b * 0.6]], 5), k * 0.5));
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * 6.283;
      P.push(cone([L * 0.47, b * 2.3 + Math.sin(a) * b * 0.45, Math.cos(a) * b * 0.45], [L * 0.54, b * 2.3 + Math.sin(a) * b * 0.62, Math.cos(a) * b * 0.62], b * 0.17, b * 0.05, b * 0.12));
    }
    for (let i = 0; i < 16; i++) P.push(cone([lerp(-L * 0.35, L * 0.3, i / 15), b * 0.4, -b * 1.15], [lerp(-L * 0.35, L * 0.3, i / 15) + b * 0.1, b * 0.05, -b * 1.45], b * 0.13, b * 0.05, b * 0.12), cone([lerp(-L * 0.35, L * 0.3, i / 15), b * 0.4, b * 1.1], [lerp(-L * 0.35, L * 0.3, i / 15) + b * 0.1, b * 0.05, b * 1.4], b * 0.13, b * 0.05, b * 0.12));
  } else if (plan === "spindle") {
    const b = L * 0.1;
    H = L * 0.3;
    const y = L * 0.3;
    P.push(...chain(curve([[-L * 0.42, y, 0, b * 0.16], [-L * 0.22, y, 0, b * 0.55], [0, y + b * 0.1, 0, b * 1.02], [L * 0.2, y + b * 0.05, 0, b * 0.95], [L * 0.36, y, 0, b * 0.6], [L * 0.45, y - b * 0.08, 0, b * 0.28]], 4), k));
    const pairs = Math.max(1, sp.legs / 2);
    for (let i = 0; i < pairs; i++) for (const z of [-1, 1]) {
      const x = lerp(L * 0.16, -L * 0.2, pairs > 1 ? i / (pairs - 1) : 0), w = L * (0.2 - 0.035 * i);
      P.push(tri([x + L * 0.05, y - b * 0.3, z * b * 0.7], [x - L * 0.06, y - b * 0.35, z * b * 0.7], [x - L * 0.1, y - b * (0.9 - 0.5 * Math.sin(phase + i)), z * (b * 0.7 + w)], L * 65e-4, L * 0.03));
    }
    P.push(tri([-L * 0.38, y, 0], [-L * 0.52, y + L * 0.13, 0], [-L * 0.46, y, 0], L * 6e-3, L * 0.02), tri([-L * 0.38, y, 0], [-L * 0.52, y - L * 0.1, 0], [-L * 0.46, y, 0], L * 6e-3, L * 0.02), tri([L * 0.06, y + b * 0.8, 0], [-L * 0.12, y + b * 0.7, 0], [-L * 0.1, y + b * 1.9, 0], L * 6e-3, L * 0.025));
    if (sp.eyes) for (let i = 0; i < Math.max(1, sp.eyes >> 1); i++) for (const z of [-1, 1]) eyes.push([L * (0.38 - 0.05 * i), y + b * 0.18, z * b * (0.5 + 0.12 * i), b * 0.09]);
  } else if (plan === "sheet") {
    const y = L * 0.32;
    H = L * 0.35;
    amt = 0.25;
    const nx = 9, nz = 11, W = L * 0.55, pt = (i, j) => {
      const u = i / nx, v = j / nz * 2 - 1, e = Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 1.7)), x = lerp(-0.36, 0.4, u) * L * e - Math.abs(v) * L * 0.08, z = v * W;
      return [x, y + Math.sin(phase + Math.abs(v) * 2.6 + u * 1.2) * L * 0.09 * Math.abs(v) ** 1.2, z];
    };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i, j + 1), d = pt(i + 1, j + 1);
      P.push(tri(a, b, d, L * 8e-3, L * 0.03), tri(a, d, c, L * 8e-3, L * 0.03));
    }
    P.push(ball([L * 0.03, y, 0], 1, [L * 0.34, L * 0.055, L * 0.14], L * 0.08));
    P.push(...chain([[-L * 0.3, y, 0, L * 0.022], [-L * 0.6, y + L * 0.03, L * 0.03, L * 0.012], [-L * 0.95, y - L * 0.02, 0, L * 5e-3]], L * 0.01));
    for (const z of [-1, 1]) P.push(cone([L * 0.33, y, z * L * 0.07], [L * 0.45, y - L * 0.03, z * L * 0.09], L * 0.022, L * 8e-3, L * 0.02));
    if (sp.eyes) for (const z of [-1, 1]) eyes.push([L * 0.27, y + L * 0.035, z * L * 0.09, L * 0.012]);
  } else if (plan === "bell") {
    const R = L * 0.3, y = L * 0.78;
    H = L;
    amt = 0.3;
    const n = 28, m = 7, sq = 1 + 0.12 * Math.sin(phase), pt = (i, j) => {
      const a = i / n * 6.2832, t = j / m * 1.75, w = 1 + 0.05 * Math.cos(a * 13) * (j / m) ** 2;
      return [Math.cos(a) * Math.sin(t) * R * sq * w, y + Math.cos(t) * R * 0.85 - (1 - sq) * R, Math.sin(a) * Math.sin(t) * R * sq * w];
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i, j + 1), d = pt(i + 1, j + 1);
      P.push(tri(a, b, d, L * 7e-3, L * 0.03), tri(a, d, c, L * 7e-3, L * 0.03));
    }
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * 6.283;
      P.push(...chain(curve([[Math.cos(a) * R * 0.18, y + R * 0.35, Math.sin(a) * R * 0.18, L * 0.03], [Math.cos(a + 0.3) * R * 0.3, y - R * 0.4, Math.sin(a + 0.3) * R * 0.3, L * 0.026], [Math.cos(a + 0.9) * R * 0.28, y - R * 1.4, Math.sin(a + 0.9) * R * 0.28, L * 0.014], [Math.cos(a + 1.4) * R * 0.4, y - R * 2.3, Math.sin(a + 1.4) * R * 0.4, L * 5e-3]], 4), L * 0.02));
    }
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * 6.283, q = pt(i * n / 20, m), l = J(0.8, 1.8);
      P.push(...chain(curve([[...q, L * 6e-3], [q[0] * 1.05, q[1] - R * l * 0.5, q[2] * 1.05 + Math.sin(phase + i) * R * 0.08, L * 45e-4], [q[0] * 0.95 + R * 0.1, q[1] - R * l, q[2] * 0.95, L * 3e-3]], 3), L * 4e-3));
    }
  } else if (plan === "ribbonfish") {
    const y = L * 0.2;
    H = L * 0.3;
    const c = [];
    for (let i = 0; i <= 22; i++) {
      const u = i / 22;
      c.push([lerp(-0.5, 0.46, u) * L, y + Math.sin(u * 7 + phase) * L * 0.035, Math.sin(u * 8.5 + phase) * L * 0.055, L * 0.05 * Math.min(1, 0.25 + u * 1.6) * (u > 0.92 ? 0.75 : 1)]);
    }
    for (let i = 0; i < 22; i++) {
      const a = c[i], b = c[i + 1];
      P.push(cone(a.slice(0, 3), b.slice(0, 3), a[3] * 0.36, b[3] * 0.36, L * 0.012));
      for (const s of [-1, 1]) {
        P.push(tri([a[0], a[1] - a[3] * 1.1 * s, a[2]], [b[0], b[1] - b[3] * 1.1 * s, b[2]], [b[0], b[1], b[2]], L * 35e-4, L * 0.012), tri([a[0], a[1] - a[3] * 1.1 * s, a[2]], [a[0], a[1], a[2]], [b[0], b[1], b[2]], L * 35e-4, L * 0.012));
      }
    }
    const h = c.at(-1);
    head([h[0] - L * 0.01, h[1], h[2]], [1, -0.05], L * 0.075, 0);
  } else if (plan === "arms") {
    const n = sp.legs, b = L * 0.12;
    H = L * 0.4;
    P.push(ball([-L * 0.08, b * 2.1, 0], 1, [b * 1.7, b * 1.25, b * 1.15], k), ball([L * 0.07, b * 1.5, 0], 1, [b * 0.85, b * 0.75, b * 0.85], k));
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * 6.283, c = Math.cos(a), s = Math.sin(a), w = J(-0.35, 0.35);
      P.push(...chain(curve([[L * 0.07 + c * b * 0.4, b * 1.2, s * b * 0.4, b * 0.42], [L * 0.07 + c * L * 0.16, b * 0.75 + J(0, b * 0.7), s * L * 0.16, b * 0.3], [L * 0.07 + Math.cos(a + w) * L * 0.3, b * 0.25, Math.sin(a + w) * L * 0.3, b * 0.18], [L * 0.07 + Math.cos(a + w * 2.4) * L * 0.42, b * 0.3, Math.sin(a + w * 2.4) * L * 0.42, b * 0.08]], 5), k * 0.35));
    }
    if (sp.eyes) for (const z of [-1, 1]) eyes.push([L * 0.12, b * 2.02, z * b * 0.55, b * 0.13]);
  } else if (plan === "wing") {
    const b = L * 0.1, y = L * 0.5;
    H = L;
    P.push(...chain(curve([[-L * 0.36, y, 0, b * 0.15], [-L * 0.15, y, 0, b * 0.6], [L * 0.08, y + b * 0.1, 0, b * 0.85], [L * 0.24, y + b * 0.25, 0, b * 0.5]], 4), k));
    head([L * 0.25, y + b * 0.28, 0], [1, -0.15], L * 0.14, 1);
    const pairs = sp.legs / 2;
    for (let w = 0; w < pairs; w++) for (const z of [-1, 1]) {
      const f = Math.sin(phase + w * 0.7) * 0.35 + 0.18, x0 = L * (0.12 - 0.22 * w), S = L * (0.85 - 0.2 * w), el = [x0 + L * 0.08, y + S * 0.45 * Math.sin(f + 0.3), z * S * 0.42], tip = [x0 - L * 0.1, y + S * 0.95 * Math.sin(f), z * S], tr = [x0 - L * 0.24, y + S * 0.55 * Math.sin(f), z * S * 0.62], t2 = [x0 - L * 0.2, y, z * b * 0.5], sh = [x0, y + b * 0.3, z * b * 0.5];
      P.push(cone(sh, el, b * 0.24, b * 0.13, k * 0.5), cone(el, tip, b * 0.13, b * 0.04, b * 0.1), cone(el, tr, b * 0.07, b * 0.03, b * 0.05), tri(sh, el, t2, L * 5e-3, L * 0.012), tri(el, tr, t2, L * 5e-3, L * 0.012), tri(el, tip, tr, L * 5e-3, L * 0.012));
    }
  } else if (plan === "bag") {
    const R = L * 0.32, y = L * 0.72;
    H = L;
    P.push(ball([0, y, 0], 1, [R * 1.35, R * 0.85, R * 0.9], k));
    for (let i = 0; i < 7; i++) {
      const a = (i / 6 - 0.5) * 2;
      P.push(cone([a * R * 1.05, y - R * 0.62 + Math.abs(a) * R * 0.35, 0], [a * R * 1.15, y - R * 0.75 + Math.abs(a) * R * 0.35, 0], R * 0.12, R * 0.09, k));
    }
    P.push(ball([0, y - R * 0.88, 0], 1, [R * 0.6, R * 0.2, R * 0.26], k * 1.2));
    for (let i = 0; i < 9; i++) {
      const x = (i / 8 - 0.5) * R * 1.1, z = J(-0.15, 0.15) * R, l = J(0.6, 1.5) * R;
      P.push(...chain(curve([[x, y - R * 0.95, z, R * 0.04], [x - R * 0.12, y - R * 0.95 - l * 0.5, z + J(-0.1, 0.1) * R, R * 0.028], [x + R * 0.05, y - R * 0.95 - l, z, R * 0.012]], 3), R * 0.03));
    }
    P.push(tri([-R * 1.1, y + R * 0.1, 0], [-R * 1.85, y + R * 0.6, 0], [-R * 1.7, y - R * 0.2, 0], L * 5e-3, L * 0.03));
    if (sp.eyes) for (const z of [-1, 1]) eyes.push([R * 0.5, y - R * 0.85, z * R * 0.2, R * 0.045]);
  }
  let bb = [1e9, -1e9];
  for (const p of P) {
    bb[0] = Math.min(bb[0], p.c[0] - p.R);
    bb[1] = Math.max(bb[1], p.c[0] + p.R);
  }
  const D = skinDisp(sp.skin, L, amt), shell = plan === "shell" ? ((x, y, z) => {
    const lg = L * 0.15;
    if (y < lg * 0.82) return D(x, y, z) * 0.8;
    const c = cell(x * 7 / L, y * 5 / L, z * 7 / L);
    const ring = Math.min(0.3, c[1] - c[0]) / 0.3;
    return L * (0.016 * ring + 8e-4 * Math.sin(c[0] * 40) * ring + 0.012 * (fbm(x * 30 / L, y * 30 / L, z * 30 / L, 3) - 0.5) - 0.01);
  }) : plan === "spindle" || plan === "wing" ? ((x, y, z) => {
    // (A fin or a wing is too thin to carry the whole of it.)
    const middle = plan === "wing" ? 0.5 : 0.3;
    return D(x, y, z) * (Math.abs(z) < 0.085 && Math.abs(y - middle) < 0.1 && x > -0.34 ? 1 : 0.12);
  }) : D;
  const skin = mesh(P, Math.max(L / res, (bb[1] - bb[0]) / (res * 1.6)), shell, painter(base, seed, L, H, sp.skin));
  return { skin, eyes, rough: ROUGH[sp.skin] };
};

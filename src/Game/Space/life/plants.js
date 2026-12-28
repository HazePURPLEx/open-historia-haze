/*! Open Historia — what is rooted on other worlds, as it stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One is made from the same words that tell of it (runtime/space/age/life.js): its plan and its colour. About one tall, the ground at y 0. Pure, and worked
// out in lifeWorker.js.
import { chain, curve, mix, rng } from "./animals.js";
import { ball, cone, fbm, mesh, noise, tri } from "./skin.js";

const LEAF = {
  black: [0.075, 0.08, 0.09], "dark brown": [0.2, 0.12, 0.08], "deep red": [0.36, 0.08, 0.07], "dark olive": [0.2, 0.21, 0.1], "rust brown": [0.42, 0.2, 0.09], "deep green": [0.09, 0.23, 0.12], green: [0.17, 0.36, 0.13], "yellow green": [0.42, 0.45, 0.13], ochre: [0.55, 0.39, 0.13],
  "blue green": [0.1, 0.32, 0.29], "silver grey": [0.5, 0.52, 0.5], "pale blue green": [0.42, 0.56, 0.52], straw: [0.6, 0.51, 0.32], "ash grey": [0.36, 0.36, 0.35], white: [0.72, 0.72, 0.68],
}, WOOD = [0.27, 0.19, 0.13], TRUNK = 1, TURN = Math.PI * 2;
const at = (a, far, y) => [Math.cos(a) * far, y, Math.sin(a) * far];
// A leaf from `from` to `to`, `wide` across the middle and lying flat to `way`.
const leaf = (from, to, wide, way) => { const middle = from.map((v, n) => (v + to[n]) / 2), left = middle.map((v, n) => v + way[n] * wide), right = middle.map((v, n) => v - way[n] * wide); return [tri(from, left, to, 0.004, 0.006), tri(from, to, right, 0.004, 0.006)]; };

const PLANS = {
  crown: (J, P) => {
    P.push(...chain(curve([[0, 0, 0, 0.07], [J(-0.03, 0.03), 0.3, 0.02, 0.042], [J(-0.05, 0.05), 0.62, 0, 0.034]], 4), 0.03, TRUNK));
    for (let n = 0; n < 5; n += 1) P.push(cone([0, 0.03, 0], at(n * TURN / 5 + 0.4, 0.13, 0), 0.03, 0.012, 0.04, TRUNK));
    for (let n = 0; n < 11; n += 1) { const a = n * TURN / 11, far = J(0.24, 0.36); P.push(cone([0, 0.56, 0], at(a, far, 0.78), 0.02, 0.009, 0.02, TRUNK), ball(at(a, far, J(0.78, 0.84)), 1, [0.13, 0.05, 0.13], 0.03)); }
    P.push(ball([0, 0.86, 0], 1, [0.24, 0.07, 0.24], 0.04));
  },
  fan: (J, P) => {
    P.push(...chain(curve([[0, 0, 0, 0.045], [0.01, 0.25, 0, 0.032], [0, 0.42, 0, 0.026]], 4), 0.02, TRUNK));
    for (let f = 0; f < 4; f += 1) { const up = 0.36 + f * 0.09, turn = f * 0.9, wide = J(0.34, 0.44) * (1 - f * 0.12), rays = 11; let last = null; for (let n = 0; n <= rays; n += 1) { const a = (n / rays - 0.5) * 2.5, out = Math.sin(a) * wide, tip = [out * Math.cos(turn), up + Math.cos(a) * wide * 0.95, out * Math.sin(turn)]; P.push(cone([0, up, 0], tip, 0.01, 0.005, 0.008)); if (last) P.push(tri([0, up, 0], last, tip, 0.004, 0.008)); last = tip; } }
  },
  spire: (J, P) => {
    P.push(...chain([[0, 0, 0, 0.05], [0.005, 0.5, 0, 0.032], [0, 1, 0, 0.006]], 0.02, TRUNK));
    for (let row = 0; row < 4; row += 1) for (let n = 0; n < 11; n += 1) { const a = n * TURN / 11 + row * 0.35, y = 0.34 - row * 0.075, far = 0.13 + row * 0.045; P.push(...leaf(at(a, 0.02, y), at(a, far, y - J(0.12, 0.18)), 0.032, [-Math.sin(a), 0, Math.cos(a)])); }
  },
  ball: (J, P) => {
    P.push(cone([0, 0, 0], [0, 0.2, 0], 0.13, 0.09, 0.06, TRUNK), ball([0, 0.52, 0], 1, [0.36, 0.34, 0.36], 0.05));
    for (let n = 0; n < 9; n += 1) P.push(...leaf(at(n * TURN / 9, 0.03, 0.84), at(n * TURN / 9 + 0.2, J(0.17, 0.24), J(0.93, 1.02)), 0.025, [-Math.sin(n * TURN / 9), 0, Math.cos(n * TURN / 9)]));
  },
  feather: (J, P) => {
    for (let n = 0; n < 9; n += 1) {
      const a = n * TURN / 9 + J(-0.2, 0.2), far = J(0.18, 0.42), tall = J(0.7, 1), line = curve([[0, 0, 0, 0.016], [...at(a, far * 0.3, tall * 0.55), 0.011], [...at(a, far * 0.75, tall * 0.95), 0.007], [...at(a, far * 1.25, tall * 0.9), 0.003]], 6); P.push(...chain(line, 0.008, TRUNK));
      for (let m = 5; m < line.length; m += 1) for (const side of [-1, 1]) { const long = 0.1 * Math.sin((m / line.length) * Math.PI) + 0.015, from = line[m].slice(0, 3); P.push(cone(from, [from[0] - Math.sin(a) * side * long + Math.cos(a) * long * 0.5, from[1] + 0.015, from[2] + Math.cos(a) * side * long + Math.sin(a) * long * 0.5], 0.008, 0.003, 0.006)); }
    }
  },
  arch: (J, P) => {
    let from = [-0.75, 0, J(-0.1, 0.1)]; for (let n = 0; n < 4; n += 1) { const wide = J(0.3, 0.5), high = J(0.45, 0.85), to = [from[0] + wide, 0, J(-0.22, 0.22)], line = curve([[...from, 0.032], [from[0] + wide * 0.18, high * 0.75, from[2], 0.026], [from[0] + wide * 0.5, high, (from[2] + to[2]) / 2, 0.022], [from[0] + wide * 0.85, high * 0.7, to[2], 0.022], [...to, 0.03]], 5); P.push(...chain(line, 0.02, TRUNK)); for (let m = 4; m < line.length - 4; m += 1) for (const side of [-1, 1]) P.push(...leaf(line[m].slice(0, 3), [line[m][0] + J(-0.05, 0.05), line[m][1] + J(0.03, 0.09), line[m][2] + side * J(0.07, 0.12)], 0.02, [1, 0, 0])); from = to; }
  },
  mat: (J, P) => { for (let n = 0; n < 46; n += 1) { const a = J(0, TURN), far = Math.sqrt(J(0, 1)) * 0.62, big = J(0.07, 0.15); P.push(ball(at(a, far, 0.01), 1, [big, big * J(0.45, 0.8), big], 0.05)); } },
  ribbon: (J, P) => {
    for (let n = 0; n < 9; n += 1) { const a = n * TURN / 9, far = J(0.02, 0.2), [x, , z] = at(a, far, 0), tall = J(0.65, 1), wide = J(0.022, 0.04), bend = J(0, TURN), turn = J(0, TURN); let last = null; for (let m = 0; m <= 18; m += 1) { const t = m / 18, w = wide * Math.sin(Math.min(1, t * 5 + 0.25) * Math.PI / 2) * (1 - t ** 4), c = [x + Math.sin(t * 6 + bend) * 0.06 * t + 0.12 * t * t, t * tall, z + Math.cos(t * 5 + bend) * 0.05 * t], side = [Math.cos(turn + t * 2) * w, 0, Math.sin(turn + t * 2) * w], now = [c.map((v, k) => v - side[k]), c.map((v, k) => v + side[k])]; if (last) P.push(tri(last[0], last[1], now[1], 0.004, 0.006), tri(last[0], now[1], now[0], 0.004, 0.006)); last = now; } }
  },
  reef: (J, P) => {
    P.push(ball([0, 0, 0], 1, [0.36, 0.13, 0.32], 0.06, TRUNK));
    const grow = (from, a, up, long, thick, deep) => { const to = [from[0] + Math.cos(a) * Math.cos(up) * long, from[1] + Math.sin(up) * long, from[2] + Math.sin(a) * Math.cos(up) * long]; P.push(cone(from, to, thick, thick * 0.78, 0.02)); if (deep < 3) for (let n = 0; n < (deep ? 2 : 3); n += 1) grow(to, a + J(-1.2, 1.2), Math.min(1.5, up + J(-0.35, 0.45)), long * J(0.66, 0.86), thick * 0.72, deep + 1); else P.push(ball(to, thick * 1.25, [1, 1, 1], 0.015)); };
    for (let n = 0; n < 6; n += 1) grow(at(n * TURN / 6, 0.15, 0.06), n * TURN / 6 + J(-0.3, 0.3), J(0.8, 1.25), J(0.2, 0.28), 0.045, 0);
  },
  tube: (J, P) => { P.push(ball([0, 0, 0], 1, [0.3, 0.07, 0.26], 0.06, TRUNK)); for (let n = 0; n < 15; n += 1) { const a = n * 2.4, far = 0.055 * Math.sqrt(n), [x, , z] = at(a, far, 0), tall = J(0.4, 1) * (1 - far), thick = J(0.032, 0.05), lean = far * 0.5, top = [x + Math.cos(a) * lean, tall, z + Math.sin(a) * lean]; P.push(cone([x, 0, z], top, thick * 0.8, thick, 0.012)); for (let m = 0; m < 10; m += 1) { const b = m * TURN / 10, edge = [top[0] + Math.cos(b) * thick * 1.15, tall + thick * 0.9, top[2] + Math.sin(b) * thick * 1.15]; P.push(ball(edge, thick * 0.34, [1, 1, 1], 0.01)); } } },
};

/** One of the rooted kinds: { skin (skin.js mesh), eyes: none, rough }. */
export const plantBody = (one, { seed = 1, res = 120 } = {}) => {
  const dice = rng(seed), J = (from, to) => from + (to - from) * dice(), P = []; PLANS[one.plan](J, P);
  const base = LEAF[one.colour] || LEAF.green, other = mix(base, [0.6, 0.55, 0.4], 0.35), lumpy = ["mat", "reef", "crown"].includes(one.plan) ? 0.03 : 0.006;
  let long = 0; for (const p of P) long = Math.max(long, Math.abs(p.c[0]) + p.R, p.c[1] + p.R, Math.abs(p.c[2]) + p.R);
  const skin = mesh(P, long * 1.5 / res, (x, y, z) => lumpy * (fbm(x * 26, y * 26, z * 26, 3) - 0.45), (x, y, z, n, light, tag) => {
    const own = tag === TRUNK && one.plan !== "reef" && one.plan !== "tube" ? WOOD : base, mottled = mix(own, own === base ? other : [0.12, 0.09, 0.07], Math.max(0, Math.min(1, (fbm(x * 9 + 3, y * 9, z * 9, 3) - 0.45) * 5)) * 0.6), much = (0.75 + 0.5 * noise(x * 60, y * 60, z * 60)) * light; return mottled.map((v) => v ** 1.4 * much);
  });
  return { skin, eyes: [], rough: one.medium === "water" ? 0.45 : 0.85 };
};

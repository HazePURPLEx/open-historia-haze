/*! Open Historia — what shows that a street of people's lies under a dome on another world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Suits that hang ready by a door, a wall that food and air grow on, the pipes the air comes through, and a screen with the ships that come in. furnish.js says where. `on`: its onWall. Metres.
import { KIND } from "../walk/shapes.js";

const { panel, metal, paint, lamp, tinted, sign, cloth } = KIND, DARK = "#1c2229", STEEL = "#8b9096", WHITE = "#e8eaec", CLOTH = "#c9c4b8", ORANGE = "#e8772e", BLUE = "#5cb3f2", COOL = "#e6f0f4";
/** Half of what a rack or a growing wall takes along the wall: it covers one window of the ground floor, as a door does. */
export const RACK = 1.3;
const soft = (v, e) => Math.sign(v) * Math.abs(v) ** e;

// A rounded lump by its middle and halves; `q` under 1 makes it squarer.
const lump = (on, b, u, y, o, w, h, d, kind, hex, { q = 0.8, nu = 12, nv = 7 } = {}) => b.sheet((s, t) => { const a = s * Math.PI * 2, e = t * Math.PI - Math.PI / 2, r = soft(Math.cos(e), q); return on.P(u + w * r * soft(Math.cos(a), q), y + h * soft(Math.sin(e), q), o + d * r * soft(Math.sin(a), q)); }, nu, nv, kind, hex, { skin: (s, t) => [s * (w + d) * 3, t * h * 2] });

// One suit on its hook: boots, legs, a hard chest with its box of air, arms, a ring at the neck and a helmet with a gold pane. `lean`: no two hang alike.
const suit = (on, b, u, o, coat, lean) => {
  const bar = (p, q, r, kind, hex, r2 = r) => on.bar(p, q, r, kind, hex, { sides: 9, r2 });
  for (const s of [-1, 1]) {
    const hip = [u + s * 0.095, 0.98, o], knee = [u + s * (0.115 + lean * 0.02), 0.60, o + 0.035], foot = [u + s * 0.115, 0.27, o + 0.01];
    bar(hip, knee, 0.098, cloth, CLOTH, 0.082); bar(knee, foot, 0.080, cloth, CLOTH, 0.088); lump(on, b, knee[0], 0.60, o + 0.075, 0.075, 0.085, 0.045, panel, WHITE); bar([foot[0], 0.36, o + 0.012], [foot[0], 0.40, o + 0.013], 0.094, paint, coat); lump(on, b, foot[0], 0.225, o + 0.045, 0.078, 0.085, 0.155, paint, "#4b4f52", { q: 0.6 }); lump(on, b, foot[0], 0.155, o + 0.045, 0.085, 0.022, 0.165, paint, DARK, { q: 0.5 });
    const top = [u + s * 0.235, 1.50, o], elbow = [u + s * (0.315 + 0.02 * lean), 1.20, o + 0.02 + 0.03 * lean * s], hand = [u + s * 0.325, 0.93, o + 0.09 + 0.04 * lean];
    lump(on, b, top[0], top[1], o, 0.095, 0.095, 0.10, cloth, CLOTH); bar(top, elbow, 0.076, cloth, CLOTH, 0.064); bar(elbow, hand, 0.066, cloth, CLOTH, 0.056); lump(on, b, elbow[0], elbow[1], elbow[2], 0.070, 0.072, 0.072, panel, WHITE); const mid = top.map((v, n) => v + (elbow[n] - v) * 0.42), far = top.map((v, n) => v + (elbow[n] - v) * 0.55); bar(mid, far, 0.079, paint, coat); bar(hand, hand.map((v, n) => v - (n === 1 ? 0.035 : 0)), 0.066, metal, STEEL); lump(on, b, hand[0], hand[1] - 0.105, hand[2] + 0.01, 0.042, 0.085, 0.055, paint, "#53575a");
  }
  lump(on, b, u, 1.00, o, 0.185, 0.13, 0.125, cloth, CLOTH); lump(on, b, u, 1.29, o, 0.215, 0.30, 0.140, cloth, CLOTH, { q: 0.62, nu: 18, nv: 10 }); lump(on, b, u, 1.37, o + 0.105, 0.165, 0.150, 0.055, panel, WHITE, { q: 0.45, nu: 24 }); bar([u, 1.085, o], [u, 1.125, o], 0.186, metal, "#5b6064");
  on.box(u, o + 0.165, 0.075, 0.018, 1.27, 1.39, paint, DARK); on.box(u - 0.03, o + 0.185, 0.030, 0.004, 1.33, 1.375, sign, BLUE); on.box(u + 0.035, o + 0.185, 0.010, 0.004, 1.34, 1.365, sign, "#7ddc6a"); on.box(u + 0.105, o + 0.158, 0.035, 0.006, 1.42, 1.48, paint, coat); on.bar([u - 0.07, 1.30, o + 0.165], [u - 0.19, 1.16, o + 0.10], 0.013, paint, DARK, { sides: 8 });
  bar([u, 1.565, o], [u, 1.61, o], 0.145, metal, STEEL); lump(on, b, u, 1.775, o, 0.158, 0.185, 0.170, panel, WHITE, { q: 0.92, nu: 22, nv: 12 }); lump(on, b, u, 1.785, o + 0.050, 0.134, 0.125, 0.140, tinted, "#b98a3c", { q: 0.86, nu: 20, nv: 10 }); for (const s of [-1, 1]) lump(on, b, u + s * 0.158, 1.77, o, 0.022, 0.050, 0.050, paint, coat);
  on.bar([u, 1.95, o], [u, 2.10, o - 0.02], 0.012, metal, STEEL, { sides: 8 });
};
/** Three suits in a lit rack at the wall. */
export const suits = (on, b, u, coat, luck) => {
  const { box, P } = on; box(u, 0.03, RACK, 0.03, 0, 3.66, panel, "#7c8286", { luck }); for (const s of [-1, 1]) { box(u + s * (RACK - 0.05), 0.31, 0.05, 0.31, 0, 2.42, panel, WHITE, { luck }); box(u + s * (RACK - 0.05), 0.625, 0.022, 0.006, 0.3, 2.3, paint, coat); } for (const s of [-0.41, 0.41]) box(u + s, 0.25, 0.018, 0.19, 0.12, 2.32, metal, "#5b6064");
  box(u, 0.31, RACK, 0.31, 0, 0.12, metal, "#54595d"); for (let n = 0; n < 5; n += 1) box(u, 0.14 + n * 0.1, RACK - 0.12, 0.018, 0.12, 0.128, metal, DARK); box(u, 0.31, RACK, 0.31, 2.32, 2.46, panel, WHITE, { luck }); box(u, 0.632, RACK, 0.012, 2.35, 2.43, paint, coat); for (const s of [-0.82, 0, 0.82]) box(u + s, 0.42, 0.24, 0.03, 2.295, 2.32, lamp, COOL);
  for (const s of [-1, 1]) on.bar([u + s * 0.62, 2.46, 0.2], [u + s * 0.62, 3.6, 0.2], 0.085, metal, STEEL, { sides: 12 }); box(u, 0.075, 0.36, 0.02, 2.72, 3.36, paint, DARK);
  [-0.82, 0, 0.82].forEach((s, n) => { if (n === Math.floor(luck * 7) % 5) { on.bar([u + s, 1.95, 0.31], [u + s, 2.32, 0.30], 0.012, metal, STEEL, { sides: 8 }); return; } suit(on, b, u + s, 0.30, coat, ((luck * 13 + n * 0.37) % 1) * 2 - 1); }); // (One is out in his now and then.)
  const [ax, , az] = P(u - RACK, 0, 0), [bx, , bz] = P(u + RACK, 0, 0), [cx, , cz] = P(u + RACK, 0, 0.62), [dx, , dz] = P(u - RACK, 0, 0.62); b.hold([[ax, az], [bx, bz], [cx, cz], [dx, dz]]);
  return { advert: ((c) => [c[1], c[0], c[3], c[2]])(on.advertAt(u, 0.10, 0.33, 2.75, 3.33)[0]), light: P(u, 2.1, 0.95) };
};

/** Trays with something green in them under lamps; `plant(x, y, z, r)` sets it there. */
export const growing = (on, b, u, luck, plant) => {
  const { box, P } = on; box(u, 0.035, RACK, 0.035, 0, 3.66, panel, "#8e9498", { luck }); for (const s of [-1, 1]) box(u + s * (RACK - 0.04), 0.22, 0.04, 0.22, 0, 3.5, metal, "#5b6064");
  for (let n = 0; n < 4; n += 1) {
    const y = 0.32 + n * 0.80; box(u, 0.23, RACK - 0.08, 0.17, y, y + 0.17, panel, WHITE, { luck: luck * 0.5 + n * 0.1 }); box(u, 0.23, RACK - 0.11, 0.14, y + 0.17, y + 0.175, KIND.trodden, "#3d3128"); box(u, 0.405, RACK - 0.08, 0.006, y + 0.015, y + 0.045, sign, BLUE); on.bar([u - RACK + 0.1, y - 0.05, 0.1], [u + RACK - 0.1, y - 0.05, 0.1], 0.022, metal, STEEL, { sides: 8 });
    if (n) box(u, 0.30, RACK - 0.16, 0.022, y - 0.025, y - 0.004, lamp, COOL); for (let k = 0; k < 6; k += 1) { const own = (luck * 97 + n * 0.31 + k * 0.618) % 1, [x, , z] = P(u - RACK + 0.30 + k * 0.40, 0, 0.25); plant(x, y + 0.24, z, 0.17 + 0.09 * own); }
  }
  box(u, 0.30, RACK, 0.24, 3.5, 3.56, panel, WHITE, { luck }); box(u, 0.30, RACK - 0.16, 0.022, 3.475, 3.5, lamp, COOL);
  const at = [[-RACK, 0], [RACK, 0], [RACK, 0.44], [-RACK, 0.44]].map(([w, o]) => { const p = P(u + w, 0, o); return [p[0], p[2]]; }); b.hold(at); return { light: P(u, 2.2, 1.0) };
};

/** A white tray on feet with earth in it, for what grows beside a door. */
export const tray = (on, u, o, luck) => { const { box } = on; for (const q of [-0.42, 0.42]) box(u + q, o, 0.05, 0.17, 0, 0.09, metal, DARK); box(u, o, 0.54, 0.22, 0.09, 0.40, panel, WHITE, { luck }); box(u, o, 0.50, 0.18, 0.40, 0.405, KIND.trodden, "#3d3128"); box(u, o, 0.545, 0.225, 0.30, 0.35, paint, ORANGE); };

/** Two pipes the air comes through, from the ground to the roof, with a wheel to shut them and a dial. */
export const airPipes = (on, b, u, high, luck) => {
  const { box, bar } = on; for (const [s, hex, r] of [[-0.15, WHITE, 0.105], [0.13, "#9aa0a4", 0.075]]) { bar([u + s, 0.16, 0.17], [u + s, high + 0.5, 0.17], r, panel, hex, { sides: 16 }); bar([u + s, 0, 0.17], [u + s, 0.16, 0.17], r + 0.035, metal, "#5b6064", { sides: 16 }); for (let y = 2.35; y < high; y += 2.4) { bar([u + s, y, 0.17], [u + s, y + 0.07, 0.17], r + 0.03, metal, "#6a7075", { sides: 16 }); box(u + s, 0.05, 0.03, 0.05, y + 0.1, y + 0.16, metal, DARK); } for (const y of [0.62, 1.95]) bar([u + s, y, 0.17], [u + s, y + 0.13, 0.17], r + 0.003, paint, s < 0 ? ORANGE : BLUE, { sides: 16 }); }
  // (The wheel, on a stub of pipe.)
  bar([u - 0.15, 1.28, 0.2], [u - 0.15, 1.28, 0.40], 0.026, metal, STEEL, { sides: 10 }); for (let n = 0; n < 20; n += 1) { const at = (k) => { const a = (k / 20) * Math.PI * 2; return [u - 0.15 + Math.cos(a) * 0.13, 1.28 + Math.sin(a) * 0.13, 0.40]; }; bar(at(n), at(n + 1), 0.014, paint, ORANGE, { sides: 8 }); } for (let n = 0; n < 4; n += 1) { const a = (n / 4) * Math.PI * 2 + luck; bar([u - 0.15, 1.28, 0.40], [u - 0.15 + Math.cos(a) * 0.13, 1.28 + Math.sin(a) * 0.13, 0.40], 0.010, paint, ORANGE, { sides: 6 }); }
  bar([u + 0.13, 1.45, 0.22], [u + 0.13, 1.45, 0.30], 0.062, metal, DARK, { sides: 18 }); b.sheet((s, t) => { const a = s * Math.PI * 2, r = 0.052 * (1 - t); return on.P(u + 0.13 + Math.cos(a) * r, 1.45 + Math.sin(a) * r, 0.303); }, 18, 1, sign, "#cfd8da", { both: true }); const a = 0.6 + luck * 1.8; bar([u + 0.13, 1.45, 0.308], [u + 0.13 + Math.cos(a) * 0.04, 1.45 + Math.sin(a) * 0.04, 0.308], 0.004, paint, "#a02412", { sides: 4 });
};

/** A screen on two feet with the ships that come in, to be read from both sides. Its middle, and which way it looks. */
export const arrivals = (b, { x, z, turn }) => {
  const c = Math.cos(turn), s = Math.sin(turn), P = (u, y, o) => [x + u * c + o * s, y, z - u * s + o * c], box = (u, o, w, d, y0, y1, kind, hex, more = {}) => { const [px, , pz] = P(u, 0, o); b.box(px, pz, w, d, y0, y1, kind, hex, { turn: -turn, ...more }); };
  box(0, 0, 1.42, 0.40, 0, 0.10, metal, "#54595d", { r: 0.1 }); for (const q of [-1, 1]) { box(q * 1.18, 0, 0.11, 0.17, 0.10, 3.36, panel, WHITE, { r: 0.05 }); box(q * 1.18, 0, 0.114, 0.174, 0.55, 0.95, paint, ORANGE, { r: 0.05 }); for (const o of [-1, 1]) box(q * 1.18, o * 0.174, 0.018, 0.004, 1.2, 3.1, sign, BLUE); }
  box(0, 0, 1.08, 0.105, 0.95, 3.22, paint, DARK); box(0, 0, 1.36, 0.22, 3.36, 3.46, panel, WHITE, { r: 0.06 }); box(0, 0, 1.07, 0.07, 0.55, 0.62, metal, STEEL);
  for (const q of [1, -1]) b.advert([P(-q * 1.02, 1.01, q * 0.112), P(q * 1.02, 1.01, q * 0.112), P(q * 1.02, 3.16, q * 0.112), P(-q * 1.02, 3.16, q * 0.112)], 5, "#5fb6e8");
  b.hold([P(-1.3, 0, -0.3), P(1.3, 0, -0.3), P(1.3, 0, 0.3), P(-1.3, 0, 0.3)].map((p) => [p[0], p[2]])); return [1, -1].map((q) => P(0, 2.2, q * 1.1));
};

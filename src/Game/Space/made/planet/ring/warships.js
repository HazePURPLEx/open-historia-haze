/*! Open Historia — the Liss' ships of war and their watch posts: the shapes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A people whose every weapon is light. So a ship of theirs is a lens with wings: two long shells of pearl that open towards the bow, between them a crystal as long as the ship, before it hoops of gold that gather its light, a hoop
// for its drive and fans of shell for wings, all of it from the ring's own clay. No barrels, no turrets. One length here is 10 metres; the bow is at -z.
import { rgb } from "../../noise.js";
import { AMBER, CREAM, createClay, GLOW, GOLD, IS, less, mix, PEARL, SHADE, shadeIn, TURN } from "./clay.js";
import { hoop } from "./kit.js";

/** `long` from stern to bow, `wide` half its hull, `wing` how far its fans reach, `sweep` how far back, `ring` its drive's hoop, `hoops` how many gather its light. `size`: how much of ten metres a length is, for the shapes were drawn before anybody had to fight them. */
export const SHIPS_OF_WAR = Object.freeze({
  lance: { long: 62, wide: 5.6, wing: 21, sweep: 20, ring: 8.2, hoops: 4, size: 0.65 },
  warden: { long: 33, wide: 4.2, wing: 17, sweep: 13, ring: 5.2, hoops: 3, size: 0.7 },
  wing: { long: 11, wide: 1.5, wing: 6.4, sweep: 5.5, ring: 0, hoops: 1, size: 0.4 },
});
const tint = (hex, k) => rgb(hex).map((v) => v * k);
export const warship = (kind, fine) => {
  const n = createClay(fine), { long, wide, wing, sweep, ring, hoops } = SHIPS_OF_WAR[kind], Z = (v) => mix(long * 0.40, -long * 0.42, v), W = (v) => wide * (0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, 0.16 + v * 0.80)) ** 0.8) * (1 - 0.80 * Math.max(0, v - 0.45) ** 1.35 * 1.6), k = wide / 5;
  // (Two shells, one over the other: they lie together behind and open like a beak.)
  for (const s of [1, -1]) {
    const gape = (v) => s * wide * (0.10 + 0.62 * Math.max(0, (v - 0.35) / 0.65) ** 1.6), at = (u, v, o = 1) => { const a = mix(0.05, Math.PI - 0.05, u), w = Math.max(0.04, W(v)); return [Math.cos(a) * w * o, gape(v) + s * Math.sin(a) ** 0.8 * w * (s > 0 ? 0.74 : 0.60) * o, Z(v)]; }, tip = (v) => at(v, 1);
    n.skin((u, v) => at(u, v), 18, 22, (u, v) => tint(PEARL, 0.80 + 0.20 * Math.abs(Math.sin(u * Math.PI * 5)) - 0.05 * v), IS.plates, { from: (v) => [0, 0, Z(v)], skin: (u, v) => [v * long * 0.8, 800 + u * wide * 2.4] }); n.skin((u, v) => at(u, v, 0.90), 12, 16, (u, v) => tint(CREAM, 0.35 + 0.5 * v), IS.haze, { from: (v) => [0, s * 99, Z(v)], skin: (u, v) => [u * 5, v] });
    for (const u of [0, 1]) n.edge((v) => at(u, v, 1.01), (v) => k * (0.34 - 0.12 * v), 22, GOLD, IS.metal, 5); n.edge(tip, k * 0.2, 8, GOLD, IS.metal, 4); n.edge((v) => at(0.5, 0.06 + v * 0.94, 1.02), (v) => k * (0.36 - 0.2 * v), 18, GOLD, IS.metal, 5); if (fine > 0.2) for (const u of [0.27, 0.73]) n.lit((v) => at(u, 0.16 + v * 0.62, 1.012), k * 0.30, 14, GLOW, [1, 0, 0]);
  }
  // (Between them, all along it, windows; where they open, the crystal.)
  n.skin((u, v) => { const a = u * TURN, w = W(v * 0.62) * 0.90; return [Math.cos(a) * w, Math.sin(a) * w * 0.30, Z(v * 0.62)]; }, 14, 12, SHADE, IS.panes, { from: (v) => [0, 0, Z(v * 0.62)], skin: (u, v) => [v * long * 0.62, 100 + u * wide * 4] });
  const z0 = Z(0.5), z1 = Z(1) - long * 0.09, thick = [[0, 0.10], [0.16, 0.34], [0.72, 0.24], [1, 0.01]]; for (let f = 0; f < 6; f += 1) for (let q = 0; q < 3; q += 1) { const [a, b] = [(f / 6) * TURN, ((f + 1) / 6) * TURN], [t0, r0] = thick[q], [t1, r1] = thick[q + 1]; n.skin((u, v) => { const r = mix(r0, r1, v) * wide, c = mix(Math.cos(a), Math.cos(b), u) * r, d = mix(Math.sin(a), Math.sin(b), u) * r; return [c, d, mix(z0, z1, mix(t0, t1, v))]; }, 1, 1, "#7ff2ea", IS.crystal, { from: () => [0, 0, mix(z0, z1, (t0 + t1) / 2)], rough: true, skin: () => [f, q] }); }
  for (let h = 0; h < hoops; h += 1) { const z = mix(Z(0.70), z1, h / Math.max(1, hoops - 0.4)), r = wide * (0.95 - 0.16 * h); n.edge((v) => [Math.cos(v * TURN) * r, Math.sin(v * TURN) * r, z], k * 0.42, 26, GOLD, IS.metal, 6); n.lit((v) => [Math.cos(v * TURN) * r * 0.93, Math.sin(v * TURN) * r * 0.93, z], k * 0.30, 22, GLOW, [0, 0, 1]); for (const s of [1, -1]) n.edge((v) => { const a = s * Math.PI / 2 + 0.0, y = mix(wide * 0.1, r, v); return [Math.cos(a) * y, Math.sin(a) * y, mix(z + long * 0.05, z, v)]; }, k * 0.22, 2, PEARL, IS.shell, 5); }
  // (Its wings: fans, each rib from where it joins to the edge.)
  for (const s of [1, -1]) {
    const RIBS = 7, at = (u, v, o = 0) => { const fan = Math.abs(Math.sin(u * RIBS * Math.PI)), root = [s * wide * 0.80, 0, mix(-long * 0.10, long * 0.30, u)], tip = [s * (wide * 0.8 + wing * (1 - 0.55 * u ** 1.5) * (1 + 0.05 * fan)), wing * 0.10 * (1 - u) - wing * 0.02, mix(-long * 0.02, long * 0.30, u) + sweep * (1 - 0.35 * u)], q = v ** 0.92; return [mix(root[0], tip[0], q), root[1] + (tip[1] + wing * 0.10 * Math.sin(v * Math.PI) + k * 0.35 * fan * v) + o, mix(root[2], tip[2], q)]; };
    n.skin((u, v) => at(u, v, k * 0.2), 30, 9, (u, v) => tint(PEARL, 0.76 + 0.24 * Math.abs(Math.sin(u * RIBS * Math.PI)) - 0.06 * v), IS.shell, { from: () => [0, -99, 0] }); n.skin((u, v) => at(u, v, -k * 0.2), 26, 8, (u, v) => tint(CREAM, (0.4 + 0.4 * Math.abs(Math.sin(u * RIBS * Math.PI))) * (0.6 + 0.4 * v)), IS.haze, { from: () => [0, 99, 0], skin: (u, v) => [u * RIBS, v] });
    n.edge((v) => at(v, 1), k * 0.34, 34, GOLD, IS.metal, 5); n.edge((v) => at(0, v), k * 0.42, 8, PEARL, IS.shell, 6); n.edge((v) => at(1, v), k * 0.26, 8, GOLD, IS.metal, 5); if (fine > 0.2) for (let r = 1; r < RIBS; r += 1) n.edge((v) => at(r / RIBS, 0.1 + 0.9 * v, k * 0.3), k * 0.15, 6, GOLD, IS.metal, 4); n.lit((v) => at(0.02 + 0.96 * v, 0.94, k * 0.36), k * 0.26, 26, GLOW, [0, 0, 1]);
    // (At each tip a small lens of its own.)
    n.skin((u, v) => { const p = at(0.02, 1), a = u * TURN, r = k * 0.75 * Math.sin(Math.PI * Math.max(0.02, Math.min(0.98, v))) ** 0.7; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2] + mix(k * 2, -k * 4.4, v)]; }, 6, 4, "#7ff2ea", IS.crystal, { from: (v) => { const p = at(0.02, 1); return [p[0], p[1], p[2] + mix(k * 2, -k * 4.4, v)]; }, skin: (u) => [Math.floor(u * 6), 9] });
  }
  if (ring) { const c = createTurned(n, long * 0.36); hoop(c, ring, ring * 0.62, ring * 0.17, { crest: false, cells: 20 }); for (const a of [0.25, 0.75, 1.25, 1.75]) n.edge((v) => [Math.cos(a * Math.PI) * mix(W(0.06) * 0.7, ring * 0.93, v), Math.sin(a * Math.PI) * mix(W(0.06) * 0.6, ring * 0.93, v), long * 0.36], k * 0.42, 2, PEARL, IS.shell, 6); }
  n.sheet((u, v) => { const a = u * TURN, r = W(0) * 0.62 * v; return [Math.cos(a) * r, Math.sin(a) * r * 0.7, Z(0) + 0.05 * k]; }, less(14, fine, 6), 1, GLOW, IS.light); n.edge((v) => [Math.cos(v * TURN) * W(0) * 0.8, Math.sin(v * TURN) * W(0) * 0.62, Z(0)], k * 0.4, 16, GOLD, IS.metal, 5);
  return shadeIn(n.done(), long / 45);
};
// (A hoop is made round x; a ship's stands round z.)
const createTurned = (n, z0) => { const way = (at) => (...q) => { const [x, y, z] = at(...q); return [-z, y, x + z0]; }; return { ...n, fine: n.fine, sheet: (at, ...more) => n.sheet(way(at), ...more), edge: (line, ...more) => n.edge(way(line), ...more), skin: (at, nu, nv, hue, kind, more = {}) => n.skin(way(at), nu, nv, hue, kind, { ...more, from: way(more.from || (() => [0, 0, 0])) }), lit: (line, ...more) => n.lit(way(line), ...more) }; };

/** A watch post: a great lens in a hoop with three long sails of shell, far out over the ring. It looks along -z. In the ring's own lengths. */
export const post = (fine) => {
  const n = createClay(fine), c = createTurned(n, 0); hoop(c, 13, 6, 2.0, { crest: false, cells: 24 });
  n.skin((u, v) => { const a = u * TURN, e = (v - 0.5) * 2, r = 9.6 * Math.sqrt(Math.max(0, 1 - e * e)); return [Math.cos(a) * r, Math.sin(a) * r, e * 2.6]; }, 24, 8, "#aef6f0", IS.vault, { from: () => [0, 0, 0] }); n.edge((v) => [Math.cos(v * TURN) * 9.9, Math.sin(v * TURN) * 9.9, 0], 0.5, 30, GOLD, IS.metal, 6);
  for (let q = 0; q < 6; q += 1) { const a = (q / 6) * TURN, b = ((q + 1) / 6) * TURN; for (const [z0, r0, z1, r1] of [[7, 0.05, 2, 1.9], [2, 1.9, -9, 1.2], [-9, 1.2, -13, 0.03]]) n.skin((u, v) => { const r = mix(r0, r1, v); return [mix(Math.cos(a), Math.cos(b), u) * r, mix(Math.sin(a), Math.sin(b), u) * r, mix(z0, z1, v)]; }, 1, 1, "#7ff2ea", IS.crystal, { from: () => [0, 0, 0], rough: true, skin: () => [q, z0] }); }
  for (let q = 0; q < 3; q += 1) {
    const a = Math.PI / 2 + (q / 3) * TURN, on = ([r, w, z]) => [Math.cos(a) * r - Math.sin(a) * w, Math.sin(a) * r + Math.cos(a) * w, z], sail = (u, v, o = 0) => { const wide = 7.6 * Math.sin(Math.PI * (0.12 + 0.86 * v)) ** 0.8 + 0.1; return on([15 + 34 * v, (u - 0.5) * 2 * wide, 3 + 13 * v * v + 1.6 * (2 * u - 1) ** 2 + o]); };
    n.skin((u, v) => sail(u, v, 0.15), 18, 14, (u, v) => tint(PEARL, 0.80 + 0.20 * Math.abs(Math.sin(u * 5 * Math.PI)) - 0.05 * v), IS.shell, { from: () => [0, 0, 99] }); n.skin((u, v) => sail(u, v, 0.4), 14, 12, (u, v) => tint(CREAM, 0.45 + 0.4 * v), IS.haze, { from: () => [0, 0, -99], skin: (u, v) => [u * 5, v] });
    for (const u of [0, 1]) n.edge((v) => sail(u, v), 0.42, 20, GOLD, IS.metal, 5); n.edge((v) => sail(0.5, v, -0.1), (v) => 0.7 - 0.5 * v, 14, GOLD, IS.metal, 5); n.lit((v) => sail(0.5, 0.05 + v * 0.8, -0.8), 0.6, 12, GLOW, on([0, 1, 0]));
    n.edge((v) => on([mix(9.8, 13, v), 0, 0]), 0.6, 2, PEARL, IS.shell, 6);
    // (Where its people live: a drum of windows behind each foot.)
    n.skin((u, v) => { const t = u * TURN; return on([17 + Math.cos(t) * 2.4, Math.sin(t) * 2.4, mix(3, 11, v)]); }, 16, 4, SHADE, IS.panes, { from: (v) => on([17, 0, mix(3, 11, v)]), skin: (u, v) => [u * 15, v * 8] }); n.skin((u, v) => { const t = u * TURN, e = v * 1.57; return on([17 + Math.cos(t) * 2.6 * Math.cos(e), Math.sin(t) * 2.6 * Math.cos(e), 11 + Math.sin(e) * 1.6]); }, 14, 4, PEARL, IS.shell, { from: () => on([17, 0, 10]) }); n.edge((v) => on([17 + Math.cos(v * TURN) * 2.6, Math.sin(v * TURN) * 2.6, 11]), 0.3, 18, GOLD, IS.metal, 5); n.lit((v) => on([17 + Math.cos(v * TURN) * 2.62, Math.sin(v * TURN) * 2.62, 3.4]), 0.3, 16, AMBER, [0, 0, 1]);
  }
  return shadeIn(n.done());
};

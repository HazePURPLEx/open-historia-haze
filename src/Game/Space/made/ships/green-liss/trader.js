/*! Open Historia — the cargo ship of the green Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Trader", after the owner's picture (docs/design/races/ships/green-liss.md): a green back over a cage of wooden ribs, in it three large round pods of amber brown, each with a bronze belt and a clasp, a small glazed head in front, and round
// drives at the stern on several heights. Its length isn't written there: 125 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { ball, husk } from "../soft.js";
import { AMBER, BRONZE, drive, GLASS, IRON, LAMP, LEAF, MOSS, ROUND, TINT, wood, woods } from "./parts.js";

const PODS = [-20, 4, 27], R = 17.4, Y = -4, END = 46;
const back = (z) => { const t = (z + 46) / (END + 46), k = Math.sin(Math.PI * Math.min(1, Math.max(0, 0.16 + 0.68 * t))) ** 0.55; return { x: 0, y: 2, w: 17.5 * k, up: 15.2 * k, low: 4 }; };
const shape = (c) => {
  for (const z of PODS) {
    ball(c, [0, Y, z], [R * 1.06, R, 12.2], AMBER, HULL.stone, { nu: 30, nv: 16 }); const ring = (y, a, k = 1) => [Math.cos(a) * R * 1.07 * k, Y + y, z + Math.sin(a) * 12.4 * k]; c.line(Array.from({ length: c.less(30, 10) }, (_, k, n = c.less(30, 10)) => ring(0, (k / n) * 6.2832)), 0.55, BRONZE, { closed: true, over: 0 });
    c.both((s) => { c.block([s * (R * 1.08), Y, z], [1.8, 4, 3.6], BRONZE, { kind: HULL.edge, cut: 0.5 }); c.line(Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * 1.2; return [s * Math.cos(a) * R * 1.07, Y + Math.sin(a) * R * 1.01, z]; }), 0.5, IRON); });
  }
  const b = husk(c, 1, back, -46, END, { square: 0.8, lean: 1 }); b.part(0.155, 0.345, LEAF, HULL.pearl, { nu: 16, nv: 26 }); b.part(0.12, 0.155, MOSS, HULL.pearl, { nu: 3, nv: 26 }); b.part(0.345, 0.38, MOSS, HULL.pearl, { nu: 3, nv: 26 }); b.part(0.12, 0.38, IRON, HULL.plate, { out: -1.2, nu: 10, nv: 14 }); for (const a of [0.14, 0.36]) b.part(a - 0.008, a + 0.008, LAMP, HULL.panes, { from: -34, to: 30, out: 0.2, nu: 1, nv: 20, skin: (u, v) => [v * 64, u * 1.7] }); b.cap(END, IRON, HULL.plate); b.cap(-46, IRON, HULL.plate);
  // The spine of wood, and the ribs that come out of it, go round the pods and meet under them.
  wood(c, [[0, 16, -46, 2], [0, 18.2, -30, 3.4], [0, 18.6, -8, 3.8], [0, 18.4, 18, 3.6], [0, 16.5, 40, 3], [0, 13, 50, 1.6]], { step: 6 }); for (const [z, top, r] of [[-33, -24, 2.3], [-8, -12, 1.9], [15.6, 12, 1.9], [39, 34, 2.1]]) woods(c, [[0, 18, top, r * 1.5], [9, 17, (top + z) / 2 + 1, r * 1.1], [17.6, 8, z, r], [19.6, -4, z, r * 0.9], [14.6, -17, z, r * 0.9], [0, -22.6, z, r]], ROUND); wood(c, [[0, -22.6, -36, 1.2], [0, -23, 0, 1.6], [0, -22.6, 42, 1.2]]);
  c.both((s) => { for (const [z0, z1] of [[-33, -8], [-8, 15.6], [15.6, 39]]) { c.line([[s * 19.4, Y, z0], [s * 18.8, Y, z1]], 0.5, BRONZE); } for (const z of [-33, -8, 15.6, 39]) c.block([s * 20.6, Y, z], [2, 4.4, 3.4], BRONZE, { kind: HULL.edge, cut: 0.5 }); });
  // (Works on its back.)
  for (const [x, y, z, w, h, d] of [[6, 17.3, -2, 5, 2.6, 9], [-6, 17.3, 6, 5, 2.6, 9], [0, 20.2, -40, 6, 3, 8], [9, 12.5, -36, 5, 3, 7], [-9, 12.5, -36, 5, 3, 7]]) c.block([x, y, z], [w, h, d], IRON, { cut: 0.6, slim: 0.2, rims: true, r: 0.14, rim: BRONZE }); c.bar([0, 21, 0], [0, 31, 0], 0.22, IRON, HULL.edge, 4); c.bar([0, 21, 2.4], [0, 26, 2.4], 0.16, IRON, HULL.edge, 4);
  // The head: green cheeks, glass in bronze frames, and a neck of machines.
  c.block([0, 1.5, -46], [18, 17, 9], IRON, { cut: 3, rims: true, r: 0.3, rim: BRONZE }); c.works(1, 26, [-51, -40], [-6, 9], () => 8.6, IRON, 91, { size: 0.6, deep: 1 }); c.works(-1, 26, [-51, -40], [-6, 9], () => 8.6, IRON, 92, { size: 0.6, deep: 1 });
  const head = (z, flat, top, wide, mid, low) => ({ z, at: [[wide, mid], [wide * 0.86, mid + (top - mid) * 0.7], [flat, top], [-flat, top], [-wide * 0.86, mid + (top - mid) * 0.7], [-wide, mid], [-wide * 0.66, low], [wide * 0.66, low]] }), H = [head(-65, 2.6, 2.4, 4.4, -1.4, -5), head(-60, 4.4, 6.6, 7.6, -0.8, -6.4), head(-53, 5, 8.4, 8.8, 0, -6.6), head(-47, 5, 8.4, 8.4, 0.6, -6)];
  c.body(H, LEAF, HULL.pearl, { rims: [0, 2, 3, 5], r: 0.18, rim: BRONZE }); const lit = { sway: 0.5, skin: (p) => [p[0] + p[2], p[1] * 0.4 + 1] }, on = (j, k, o = 0.16) => { const [x, y] = H[j].at[k]; return [x + Math.sign(x) * o, y + (k > 1 && k < 4 ? o : 0), H[j].z - (j ? 0 : o)]; };
  c.face([on(0, 0), on(0, 1), on(0, 2), on(0, 3), on(0, 4), on(0, 5)], GLASS, HULL.glazed, [0, 0, -56], lit); for (const k of [0, 1, 2, 3, 4]) c.face([on(0, k), on(1, k), on(1, k + 1), on(0, k + 1)], GLASS, HULL.glazed, [0, 0, -56], lit); for (const j of [0, 1]) c.line([0, 1, 2, 3, 4, 5].map((k) => on(j, k, 0.2)), 0.26, BRONZE, { over: 0 }); for (let k = 0; k < 6; k += 1) c.line([on(0, k, 0.2), on(1, k, 0.2)], 0.22, BRONZE, { over: 0 }); c.line([on(0, 0, 0.2), on(0, 5, 0.2)], 0.22, BRONZE); for (const s of [1, -1]) c.round([s * 7.6, -6.6], [[-60, 0.8], [-59.9, 1.5], [-52, 1.5]], 12, BRONZE, HULL.edge);
  // The stern: drives above, beside and below.
  c.block([0, 2, 46], [26, 20, 12], IRON, { cut: 5, rims: true, r: 0.3, rim: BRONZE }); c.both((s) => { c.works(s, 24, [41, 52], [-7, 11], () => 12.6, IRON, 95 + s, { size: 0.7, deep: 1.2 }); for (const [x, y, r, z1, arm] of [[8.5, 15, 5, 60.5, true], [18, 6, 5.6, 61.5, true], [14, -7.5, 4.2, 57, false]]) { drive(c, [s * x, y], r, 43, z1); if (arm) c.block([s * (x + 0.6), y + 1.4, 45], [r * 2.3, r * 2.1, 11], LEAF, { kind: HULL.pearl, cut: r * 0.6, slim: 0.35, rims: true, r: 0.16, rim: BRONZE }); } });
  return c;
};
export const TRADER = Object.freeze({ long: 126, name: "Trader", grain: 2, shape, engines: [1, -1].flatMap((s) => [[8.5, 15, 5, 60.5], [18, 6, 5.6, 61.5], [14, -7.5, 4.2, 57]].map(([x, y, r, z]) => ({ at: [s * x, y, z], r: r * 0.76, long: 1, tint: TINT }))), lamps: [{ at: [0, 31, 0], size: 0.24, tint: [1, 0.75, 0.35] }], half: [21, 20, 58], guns: {} });

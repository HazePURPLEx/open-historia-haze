/*! Open Historia — the cargo ship of the violet Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Trader", a blockade runner, after the owner's picture (docs/design/races/ships/violet-liss.md): an angular armoured body with a small glazed bridge at its nose, long black boxes with silver straps on its flanks that can be taken off, and the
// violet band across its middle and over its back. Its length isn't written there: 115 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { BLACK, DEEP, GLASS, NEON, plated, SILVER, slit, STEEL, TINT } from "./parts.js";

const row = (z, flat, top, shoulder, high, wide, mid, low, keel) => ({ z, at: [[0, top], [flat, top], [shoulder, high], [wide, mid], [wide * 0.7, low], [0, keel]] }), DRIVES = [[9, 11, 54], [14, 1, 56], [9, -6, 53]];
const shape = (c) => {
  const b = plated(c, [row(-56, 4, 2, 6, 0, 7.5, -5, -11, -11.5), row(-49, 5, 5.5, 8.5, 3, 11.5, -5, -12.5, -13), row(-22, 6, 14, 12, 7, 14.5, -5, -13, -13.5), row(2, 7, 18.5, 13, 9, 14.5, -5, -13, -13.5), row(30, 7.5, 18, 13, 9, 14, -5, -12, -12.5), row(46, 6, 12, 10, 7, 11, -4, -9, -9)], { edges: [1, 2, 3], r: 0.2 });
  for (const s of [1, -1]) b.band(s, [[4.4, -37, -19], [3, -32, -12], [2, -22, 4], [1, -8, 31], [0, -3, 35]], 0.35);
  // The bridge: a small head on the nose, violet glass in black frames.
  const head = (z, w, low, top) => ({ z, at: [[w, low], [w * 1.12, (low + top) / 2], [w * 0.72, top], [-w * 0.72, top], [-w * 1.12, (low + top) / 2], [-w, low]] }), H = [head(-57.5, 3.4, 1.4, 5.4), head(-53, 5, 2.4, 9.2), head(-43, 5.4, 4, 10.4), head(-37, 4.6, 5, 10)]; c.body(H, BLACK, HULL.pearl, { rims: [1, 2, 3, 4], ends: [false, false], r: 0.16, rim: SILVER });
  const lit = { sway: 0.95, skin: (p) => [p[0] + p[2], p[1] * 0.3] }, on = (j, k, o = 0.1) => { const [x, y] = H[j].at[k]; return [x + Math.sign(x) * o, y + (k === 2 || k === 3 ? o : 0), H[j].z - (j ? 0 : o)]; }; c.face([0, 1, 2, 3, 4, 5].map((k) => on(0, k)), GLASS, HULL.glazed, [0, 5, -48], lit); for (const k of [0, 1, 2, 3, 4]) c.face([on(0, k), on(1, k), on(1, k + 1), on(0, k + 1)], k === 2 ? BLACK : GLASS, k === 2 ? HULL.pearl : HULL.glazed, [0, 5, -48], lit); for (let k = 0; k < 6; k += 1) c.line([on(0, k, 0.14), on(1, k, 0.14)], 0.16, STEEL, { over: 0 }); for (const j of [0, 1]) c.line([0, 1, 2, 3, 4, 5].map((k) => on(j, k, 0.14)), 0.18, j ? SILVER : STEEL, { closed: !j, over: 0 }); c.line([[0, 1.5, -57.7], [0, 5.5, -57.7]], 0.16, STEEL);
  c.block([0, -5, -57], [13, 8, 4], DEEP, { cut: 1.2, rims: true, ends: [true, false], r: 0.18, rim: SILVER }); c.panesAhead(-5, 5, -7.4, -59.2, 1.2, NEON);
  c.both((s) => {
    // The boxes, their straps, and what holds them.
    for (const [z, d] of [[-1, 29], [30, 29]]) { c.block([s * 25, -3, z], [15, 15, d], BLACK, { kind: HULL.pearl, cut: 2.2, rims: true, ends: [true, true], r: 0.18, rim: SILVER }); for (const e of [-7, 7]) { c.block([s * 25, -3, z + e], [16.2, 16.2, 1.7], SILVER, { kind: HULL.edge, cut: 2.5 }); c.block([s * 25, 5.4, z + e], [3.4, 1.6, 3.4], STEEL, { cut: 0.4, rims: true, r: 0.1, rim: SILVER }); } c.face([[s * 20, -8.6, z - d / 2 - 0.1], [s * 30, -8.6, z - d / 2 - 0.1], [s * 30, -8, z - d / 2 - 0.1], [s * 20, -8, z - d / 2 - 0.1]], NEON, HULL.light, [s * 25, -3, z]); c.block([s * 20, -3, z - d / 2 - 0.3], [0.5, 9, 0.5], STEEL, { cut: 0.1 }); }
    c.block([s * 16, -1, 14.5], [8, 9, 46], DEEP, { cut: 1 }); for (const z of [-18, 46]) c.block([s * 17, 0, z], [5, 4, 5], STEEL, { cut: 0.6, rims: true, r: 0.12, rim: SILVER }); c.block([s * 19.2, 0, -18], [0.8, 1.8, 1.8], NEON, { kind: HULL.light, cut: 0.3 }); c.panes(s, 11.9, -7.6, -47, -41, 1.2, NEON, 0.3); c.armour(s, [[-46, -1.5], [-44, 1.2], [-35, 1.8], [-36.5, -1.5]], () => 13.4, 1.4, STEEL, { kind: HULL.pearl, r: 0.12, rim: SILVER });
    for (const [x, y, z] of DRIVES) slit(c, [s * x, y, z], [10, 4.6, 24]);
  });
  c.block([0, 19.4, 24], [9, 2.4, 22], DEEP, { kind: HULL.pearl, cut: 0.7, slim: 0.3, rims: true, r: 0.14, rim: SILVER }); c.panesAhead(-3, 3, 18.9, 13, 1.1, NEON); return c;
};
export const TRADER = Object.freeze({ long: 115, name: "Trader", grain: 2, shape, engines: [1, -1].flatMap((s) => DRIVES.map(([x, y, z]) => ({ at: [s * x, y, z], r: 1, long: 1.5, tint: TINT }))), lamps: [1, -1].map((s) => ({ at: [s * 19.8, 0, -18], size: 0.2, tint: TINT })), half: [32, 15, 56], guns: {} });

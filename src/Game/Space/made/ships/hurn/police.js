/*! Open Historia — the small fighting ship of the Hurn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Police", a pursuit interceptor, after the owner's picture (docs/design/races/ships/hurn.md): a short broad wedge with a framed canopy and two pale chevrons on its nose, two armoured arms that reach ahead with a gun in each, short bent
// wings, and one very large engine on each side under its horn. Its length isn't written there: 22 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { barrel, BONE, BRONZE, FIRE, horn, IRON, IRON_DARK, IRON_PALE, slab, strokes, TINT } from "./parts.js";

const ENGINE = { x: 3.5, y: 1.25, r: 1.95, from: 1.2, to: 11 }, GUN = { x: 3.05, y: -0.45, z: -9.9 };
// (The nose: how wide its flat top is, how high that and its edge lie, at z.)
const nose = (z) => { const t = Math.min(1, Math.max(0, (z + 8.6) / 5)); return { flat: 0.45 + 0.45 * t, top: 0.15 + 0.95 * t, edge: 0.95 + 0.85 * t, low: -0.25 + 0.35 * t }; };
const onNose = (x, z) => { const { flat, top, edge, low } = nose(z), a = Math.abs(x); return a < flat ? top : top + (low - top) * Math.min(1, (a - flat) / (edge - flat)); };

const shape = (c) => {
  const row = (z) => { const { flat, top, edge, low } = nose(z); return { z, at: [[edge, low], [flat, top], [-flat, top], [-edge, low], [-edge * 0.7, low - 0.75], [edge * 0.7, low - 0.75]] }; };
  c.body([row(-8.6), row(-6.2), row(-3.6)], IRON, HULL.plate, { rims: [0, 3], ends: [true, false], r: 0.06, rim: BRONZE }); c.body([row(-3.6), { ...row(-3.6), z: 4.5 }], IRON_DARK);
  c.block([0, -0.32, -8.72], [1.1, 0.34, 0.5], IRON_DARK, { cut: 0.08 }); for (const s of [1, -1]) c.line([[s * nose(-8.6).flat, 0.15, -8.6], [s * nose(-3.6).flat, 1.1, -3.6]], 0.045, IRON_DARK);
  // Two chevrons that point ahead, over its flat top and down its cheeks.
  for (const z0 of [-7.5, -6.55]) for (const s of [1, -1]) { const w = 0.5, slope = 0.95, lift = 0.085, put = (x, z) => [s * x, onNose(x, z) + lift, z], xs = [0, 0.25, 0.5, nose(z0 + 0.6).flat, 1.0, 1.25]; for (let k = 0; k + 1 < xs.length; k += 1) { const [a, b] = [xs[k], xs[k + 1]]; c.face([put(a, z0 + a * slope), put(b, z0 + b * slope), put(b, z0 + b * slope + w), put(a, z0 + a * slope + w)], BONE, HULL.stone, [0, -3, z0]); } }
  // The canopy: dark glass in a frame, and behind it a back that carries on to the engines.
  const glass = [[-5.0, 0.55, 0.86, 0.95], [-3.3, 0.62, 1.95, 1.25], [-1.2, 0.68, 2.15, 1.35]].map(([z, w, top, foot]) => ({ z, at: [[foot, 0.55 + (z + 5) * 0.1], [w, top], [-w, top], [-foot, 0.55 + (z + 5) * 0.1]] })); c.body(glass, "#1a1c20", HULL.glazed);
  for (const { z, at } of glass) c.line(at.map(([x, y]) => [x, y, z]), 0.07, IRON_PALE, { over: 0 }); for (const k of [0, 1, 2, 3]) c.line(glass.map(({ z, at }) => [...at[k], z]), 0.07, k % 3 ? IRON_PALE : BRONZE, { over: 0 }); c.line([[0, 0.9, -5], [0, 1.99, -3.3]], 0.05, IRON_PALE);
  c.body([{ z: -1.2, at: [[1.5, 0.5], [0.8, 2.25], [-0.8, 2.25], [-1.5, 0.5]] }, { z: 1.5, at: [[1.7, 0.4], [0.95, 2.35], [-0.95, 2.35], [-1.7, 0.4]] }, { z: 5.5, at: [[1.5, 0.3], [0.7, 1.9], [-0.7, 1.9], [-1.5, 0.3]] }], IRON, HULL.plate, { rims: [1, 2], ends: [true, true], r: 0.06, rim: BRONZE });
  c.block([0, 2.45, 1.3], [0.9, 0.4, 2.6], IRON_PALE, { slim: 0.3, rims: true, r: 0.035, rim: BRONZE }); c.block([0, 0.5, 4.6], [5.4, 1.3, 3.6], IRON_DARK, { cut: 0.4 }); c.block([0, -0.3, 1.5], [3.4, 0.9, 7], IRON_DARK, { cut: 0.3 });

  c.both((s) => {
    c.works(s, 14, [-0.8, 4.4], [0.6, 1.9], (z, y) => 1.62 - Math.max(0, y - 0.5) * 0.42, IRON_DARK, 31 + s, { size: 0.16, deep: 0.16 });
    // The arm: open towards the ship in front, where its gun lies.
    const arm = (z, x0, x1, low, top) => ({ z, at: [[s * x1, (low + top) / 2 - 0.1], [s * (x1 - 0.3), top], [s * x0, top * 0.9], [s * x0, low], [s * (x1 - 0.25), low]] });
    c.body([arm(-11, 3.75, 4.15, -0.95, -0.45), arm(-8.4, 3.65, 4.75, -1.15, 0.25), arm(-6.2, 3.55, 5.0, -1.2, 0.55)], IRON, HULL.plate, { rims: [0, 1, 2], ends: [true, false], r: 0.06, rim: BRONZE });
    c.body([arm(-6.2, 2.5, 5.0, -1.2, 0.55), arm(-3.4, 2.5, 5.05, -1.15, 0.8), arm(-0.4, 2.9, 4.5, -0.85, 0.45)], IRON, HULL.plate, { rims: [0, 1, 2], ends: [true, true], r: 0.06, rim: BRONZE }); slab(c, [[s * 2.45, 0.1, -8.1], [s * 3.9, 0.3, -8.1], [s * 4.2, 0.72, -6], [s * 2.45, 0.66, -6]], 0.12, IRON_PALE, { r: 0.05 });
    c.block([s * 2.5, -0.9, -7.4], [0.16, 0.7, 2.6], IRON, { rims: true, r: 0.03, rim: BRONZE }); c.block([s * 5.0, 0.0, -2.6], [0.24, 0.7, 1.3], IRON_DARK, { cut: 0.08, rims: true, r: 0.035, rim: BRONZE }); c.panes(s, 4.72, -0.72, -7.9, -6.6, 0.34);
    const { x, y, z } = GUN; c.round([s * x, y], [[z + 1.2, 0.17], [-6.1, 0.2]], 10, IRON_PALE); c.round([s * x, y], [[z, 0.22], [z + 1.2, 0.2]], 10, IRON_PALE, HULL.edge); c.round([s * x, y], [[-7.9, 0.34], [-7.1, 0.34]], 10, IRON_DARK); c.round([s * x, y], [[-7.1, 0.32], [-6.3, 0.36]], 10, FIRE, HULL.crust, { sway: 1, grain: 9 });
    for (const [z0, w] of [[-3.3, 0.5], [-1.5, 0.42]]) c.bar([s * 1.2, -0.1, z0 + 0.5], [s * 3.2, -0.2, z0], w, IRON_DARK, HULL.plate, 6);
    // The wing: out and a little up, then bent down.
    const root = [[1.4, 1.25, -3.3], [4.0, 2.0, -2.2], [4.7, 1.95, 0.9], [1.6, 1.3, 1.9]], tip = [[4.0, 2.0, -2.2], [6.9, 0.55, 0.2], [7.2, 0.4, 2.3], [4.7, 1.95, 0.9]]; slab(c, root.map(([a, b, d]) => [s * a, b, d]), 0.3, IRON); slab(c, tip.map(([a, b, d]) => [s * a, b, d]), 0.26, IRON_PALE);
    // (The four strokes, on its flat part.)
    for (const one of strokes(0, 0, 1)) c.face(one.map(([a, b]) => { const px = 2.35 + b * 1.05, pz = -1.35 + a * 1.1; return [s * px, 1.27 + (px - 1.4) * 0.29 + 0.05 + Math.max(0, pz - 0.5) * 0.01, pz]; }), BONE, HULL.stone, [s * 3, -3, 0]);
    barrel(c, [s * ENGINE.x, ENGINE.y], ENGINE.r, ENGINE.from, ENGINE.to); horn(c, [s * ENGINE.x, ENGINE.y], ENGINE.r, 0.4, 8.6, { lean: s * 0.18 }); c.block([s * 4.6, -0.9, 4.6], [1.1, 0.5, 5.4], IRON, { slim: 0.4, back: 0.5, rims: true, r: 0.05, rim: BRONZE });
  });
  return c;
};
export const POLICE = Object.freeze({
  long: 22, name: "Police", grain: 6, shape, engines: [1, -1].map((s) => ({ at: [s * ENGINE.x, ENGINE.y, ENGINE.to], r: ENGINE.r * 0.66, long: 1.1, tint: TINT })), lamps: [1, -1].map((s) => ({ at: [s * 7, 0.4, 2], size: 0.14, tint: [1, 0.35, 0.1] })),
  half: [5.8, 2.1, 10.5], guns: { bolt: [[GUN.x, GUN.y, GUN.z, 0], [-GUN.x, GUN.y, GUN.z, 0]] },
});

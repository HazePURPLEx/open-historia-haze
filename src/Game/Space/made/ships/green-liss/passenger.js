/*! Open Historia — the passenger ship of the green Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Passenger", after the owner's picture (docs/design/races/ships/green-liss.md): a rounded green roof over tall arched windows in frames of grown wood, warm light, seats and small trees behind them, a bronze door in the middle of the side, a front
// that is one curved window, and two bronze turbines low on each side. Its length isn't written there: 48 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { ball, husk, sheet } from "../soft.js";
import { BRONZE, DARK, drive, GLASS, IRON, LAMP, LEAF, MOSS, ROUND, TINT, wood, woods } from "./parts.js";

const NOSE = -23, END = 21, soft = (t) => Math.sin((Math.min(1, Math.max(0, t)) * Math.PI) / 2), size = (z) => { const t = (z - NOSE) / (END - NOSE), n = soft(t / 0.26) ** 0.42, e = 1 - 0.45 * Math.max(0, (t - 0.7) / 0.3) ** 2; return { x: 0, y: 0, w: 1.6 + 5 * n * e, up: 1.6 + 5 * soft(t / 0.44) ** 0.6 * e, low: 1 + 2.4 * n * e }; };
// The windows: where each begins and ends, and the door.
const ARCHES = [[-18.6, -12.4], [-11.8, -6.8], [-3, 2.2], [2.9, 7.4], [8.1, 12.2], [12.9, 16]], DOOR = [-6.2, -3.6], LOW = 0.012, HIGH = 0.15;
const shape = (c) => {
  const h = husk(c, 1, size, NOSE, END, { square: 0.72, lean: 1.15 }), sides = [(a) => a, (a) => 0.5 - a];
  h.part(0.157, 0.343, LEAF, HULL.pearl, { nu: 18, nv: 34 }); for (const q of sides) { h.part(q(-0.04), q(0.006), MOSS, HULL.pearl, { nu: 4, nv: 34 }); h.part(q(0.006), q(0.157), IRON, HULL.pearl, { nu: 5, nv: 34, out: -0.05 }); h.part(q(-0.25), q(-0.04), MOSS, HULL.pearl, { nu: 8, nv: 34 }); } h.cap(END, MOSS, HULL.pearl); h.cap(NOSE, MOSS, HULL.pearl);
  for (const q of sides) {
    // The front window goes round the nose, without light behind it.
    h.part(q(0.014), q(0.15), GLASS, HULL.glazed, { from: NOSE + 0.02, to: -18.9, nu: 4, nv: 8, out: 0.06, sway: 0.5, skin: (u, v) => [v * 5.2, u * 3] }); for (const z of [-22.3, -21, -19.9]) c.line([0, 0.25, 0.5, 0.75, 1].map((k) => h.at(q(LOW + (HIGH - LOW) * k), z, 0.09)), 0.06, BRONZE, { over: 0 });
    for (const [z0, z1] of ARCHES) {
      const arch = (v) => LOW + (HIGH - LOW) * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, v))) ** 0.45); sheet(c, (u, v) => { const z = z0 + (z1 - z0) * v; return h.at(q(LOW + (arch(v) - LOW) * u), z, 0.05); }, c.less(4, 2), c.less(10, 4), "#d3a468", HULL.bay, () => [0, 0, (z0 + z1) / 2], { sway: () => 0.2, skin: (u, v) => [v * 3, u * 2.4] });
      // (In front of the light: seats, and a small tree.)
      if (c.fine > 0.6) { const many = Math.round((z1 - z0) / 1.5); for (let k = 0; k < many; k += 1) { const z = z0 + (k + 0.3) * ((z1 - z0) / many), on = (a0, a1, d, hue) => c.face([[z, a0], [z + d, a0], [z + d, a1], [z, a1]].map(([p, a]) => h.at(q(a), p, 0.1)), hue, HULL.stone, [0, 0, z]); on(LOW, LOW + 0.022, 1, "#4a3a2c"); on(LOW, LOW + 0.04, 0.3, "#5a4634"); } const z = z0 + (z1 - z0) * 0.72, p = h.at(q(0.085), z, 0.02); c.bar(h.at(q(LOW), z, 0.08), p, 0.05, "#4a3222", HULL.stone); for (const [up, on, r] of [[0, 0, 0.42], [0.35, 0.4, 0.34], [0.5, -0.3, 0.38], [-0.3, -0.5, 0.3]]) ball(c, [p[0], p[1] + up, p[2] + on], [0.14, r, r], MOSS, HULL.stone, { nu: 6, nv: 6 }); }
      for (const t of [0.33, 0.66]) c.line([0, 0.5, 1].map((k) => h.at(q(LOW + (arch(t) - LOW) * k), z0 + (z1 - z0) * t, 0.09)), 0.05, BRONZE, { over: 0 });
      // Its frame of wood.
      const s = q(0) === 0 ? 1 : -1, put = (v, r) => { const z = z0 + (z1 - z0) * v, [x, y] = h.at(q(arch(v)), z, 0.1); return [x, y, z, r]; }, foot = (z, r) => [...h.at(q(LOW), z, 0.1), r]; void s; wood(c, [foot(z0 - 0.2, 0.34), put(0.02, 0.26), put(0.2, 0.22), put(0.5, 0.2), put(0.8, 0.22), put(0.98, 0.26), foot(z1 + 0.2, 0.34)], { step: 3, sides: 6, ...ROUND });
    }
    h.part(q(-0.03), q(0.125), BRONZE, HULL.edge, { from: DOOR[0], to: DOOR[1], out: 0.16, nu: 4, nv: 3 }); h.part(q(-0.018), q(0.095), IRON, HULL.plate, { from: DOOR[0] + 0.5, to: DOOR[1] - 0.5, out: 0.24, nu: 4, nv: 3 }); h.part(q(0.104), q(0.112), LAMP, HULL.light, { from: DOOR[0] + 0.8, to: DOOR[1] - 0.8, out: 0.24, nu: 1, nv: 2 }); h.part(q(-0.085), q(-0.06), LAMP, HULL.panes, { from: -21.4, to: -17.4, out: 0.06, nu: 1, nv: 6, skin: (u, v) => [v * 10, u * 1.7] });
  }
  // The long limbs: one over the windows, one under them, and the branches up over its roof at the stern.
  const along = (a, r, z0, z1, n = 9) => Array.from({ length: n }, (_, k) => { const z = z0 + ((z1 - z0) * k) / (n - 1), [x, y] = h.at(a, z, 0.06); return [x, y, z, r * (0.75 + 0.25 * Math.sin(k * 2.1))]; }); woods(c, along(0.158, 0.42, -22.6, 20.4, 11), ROUND); woods(c, along(0.004, 0.36, -22.8, 20, 11), ROUND); const roof = (a, z, r) => [...h.at(a, z, 0.1), r]; woods(c, [roof(0.157, 7, 0.34), roof(0.18, 10, 0.4), roof(0.205, 13.5, 0.36), roof(0.25, 17, 0.4)]); woods(c, [roof(0.157, 18, 0.34), roof(0.18, 16.5, 0.3), roof(0.205, 13.5, 0.3)]);
  h.part(0.175, 0.195, LAMP, HULL.panes, { from: 15, to: 19, out: 0.05, nu: 1, nv: 5, skin: (u, v) => [v * 9, u * 1.7] }); for (const [z, a] of [[-13, 0.25], [-1, 0.25], [9, 0.19], [9, 0.31]]) { const [x, y] = h.at(a, z, 0); c.block([x, y + 0.02, z], [1.5, 0.3, 2.6], IRON, { cut: 0.1, rims: true, r: 0.05, rim: BRONZE }); } c.bar([0, 5.6, 1], [0, 7.2, 1], 0.07, IRON, HULL.edge, 4);
  // The turbines, on short arms of wood, and the drives at the stern.
  c.both((s) => {
    for (const [z, x] of [[-10.6, 7.6], [4.4, 8]]) { const y = -4, at = [s * x, y]; const k = 1.32, turn = (rings, ...more) => c.round(at, rings.map(([d, r]) => [z + d * k, r * k]), ...more); turn([[-2.9, 1.12], [-2.88, 1.36], [-2.2, 1.44], [1.4, 1.36], [3, 0.9], [4.2, 0.5]], 20, BRONZE, HULL.edge); turn([[-2.3, 0.01], [-2.31, 1.16], [-2.9, 1.14]], 16, DARK, HULL.dark); turn([[-2.95, 0.06], [-2.5, 0.34], [-2.3, 0.36]], 10, BRONZE, HULL.edge); if (c.fine > 0.6) for (let n = 0; n < 11; n += 1) { const a = (n / 11) * 6.2832, on = (r, d) => [at[0] + Math.cos(a) * r * k, y + Math.sin(a) * r * k, z + d * k]; c.bar(on(0.3, -2.52), on(1.14, -2.46), 0.08, BRONZE, HULL.edge, 3); } for (const d of [-1.6, 0.7]) turn([[d, 1.3], [d + 0.01, 1.53], [d + 0.35, 1.53], [d + 0.36, 1.3]], 20, IRON); c.block([s * x, y + 1.3 * k, z + 1], [1.7, 0.8, 4.5], LEAF, { kind: HULL.pearl, cut: 0.25, slim: 0.4 }); wood(c, [[s * 4, -1.6, z + 0.6, 0.5], [s * 5.2, -2.2, z + 0.4, 0.38], [s * (x - 0.6), -2.9, z + 0.2, 0.42]]); }
    drive(c, [s * 2.1, 1.6], 1.35, 18.6, 24.4);
  });
  return c;
};
export const PASSENGER = Object.freeze({ long: 47.4, name: "Passenger", grain: 3.5, shape, engines: [1, -1].map((s) => ({ at: [s * 2.1, 1.6, 24.4], r: 1, long: 1.2, tint: TINT })), lamps: [{ at: [0, 7.3, 1], size: 0.14, tint: [1, 0.75, 0.35] }], half: [9.4, 5.4, 22], guns: {} });

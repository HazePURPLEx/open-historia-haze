/*! Open Historia — made worlds: homes to buy, as one sees them from far off, and what of them is solid © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Near by a home is drawn all of it, shaped and lit beforehand (inside/insides.js `homes`); so the first net of each shape here is empty, and the next takes over where that one ends (box.near in scripts/space-age/made-worlds/inside/homes.py).
// Metres, the way in at -z; x runs the other way than in homes.py.
import { createNet, OF } from "./net.js";
import { along, bent, wall } from "./solids.js";

const less = (many, fine, least) => Math.max(least, Math.round(many * Math.sqrt(fine))), both = (rows) => rows.flatMap((one) => [one, Array.isArray(one) ? [-one[0], ...one.slice(1)] : { ...one, x: -one.x, turn: -(one.turn || 0) }]), turned = (rows) => rows.map((one) => (Array.isArray(one) ? [-one[0], ...one.slice(1)] : { ...one, x: -one.x, turn: -(one.turn || 0) }));
const PEARL = "#f4efe4", GOLD = "#d9b56a", GLOW = "#8ff4ee", WARM = "#ffcf8f";
/** How far one sees all of a home: as insides.js has it. */
export const HOME_NEAR = 150;
const nothing = () => createNet().bar([0, -3, 0], [0, -3.1, 0], 0.01, 0.01, 3, PEARL).done();
/** Only from far off: `make` for what comes after it. */
const later = (make) => (fine) => (fine > 0.99 ? nothing() : make(fine));

/** The house with the bent roof: its shell, the lit glass at both ends, light along the rims. */
const W = 5.2, SPRING = 2.35, HIGH = 5.15, bow = (u, o) => { const a = Math.PI * (1 - Math.max(0, Math.min(1, (u - 0.14) / 0.72))), c = Math.cos(a), x = Math.sign(c) * Math.abs(c) ** 0.74 * (W + o); return u < 0.14 ? [x, (SPRING * u) / 0.14] : u > 0.86 ? [x, (SPRING * (1 - u)) / 0.14] : [x, SPRING + (HIGH + o - SPRING) * Math.max(0, Math.sin(a)) ** 0.86]; };
const lip = (u, e) => { const k = Math.max(0, Math.min(1, (bow(u, 0)[1] - 0.4) / (HIGH - 0.4))) ** 1.5; return e < 0 ? -6.95 - 1.75 * k : 7.15 + 2.1 * k; };
const shore = (fine) => {
  const n = createNet(), M = less(24, fine, 8); n.sheet((u, v) => { const [x, y] = bow(u, 0.45); return [x, y, lip(u, -1) + (lip(u, 1) - lip(u, -1)) * v]; }, M, 1, PEARL, OF.shell, { face: (u) => { const a = Math.PI * (1 - u); return [Math.cos(a), Math.sin(a), 0]; } });
  for (const e of [-1, 1]) {
    n.sheet((u, v) => { const [x, y] = bow(u, 0.45 * v); return [x, y, lip(u, e)]; }, M, 1, PEARL, OF.shell, { face: () => [0, 0, e] }); n.sheet((u, v) => { const [x, y] = bow(u, -0.12 + 0.1 * v); return [x, y, lip(u, e) + e * 0.02]; }, M, 1, GLOW, OF.light, { face: () => [0, 0, e] }); n.sheet((u, v) => { const [x, y] = bow(u, -0.02); return [x * v, y * v, e < 0 ? -6.2 : 6.4]; }, M, 1, WARM, OF.lamp, { face: () => [0, 0, e] });
    n.sheet((u, v) => { const [x, y] = bow(u, -0.02); return [x, y, (e < 0 ? -6.2 : 6.4) + (lip(u, e) - (e < 0 ? -6.2 : 6.4)) * v]; }, M, 1, "#e6d5b4", OF.shell, { face: (u) => { const a = Math.PI * (1 - u); return [-Math.cos(a), -Math.sin(a), 0]; } }); n.bar([-5.1, 3.02, e < 0 ? -6.24 : 6.44], [5.1, 3.02, e < 0 ? -6.24 : 6.44], 0.1, 0.1, 4, GOLD, OF.metal);
  }
  return n.done();
};
const lounger = (x, z, a) => along([x - Math.sin(a), z - Math.cos(a)], [x + Math.sin(a), z + Math.cos(a)], 0.76), seat = (x, z) => [x, z, 0.42];
const SHORE = [
  // Its walls, the glass at both ends beside the open doors, the long beds outside, the two by the way in.
  ...both([wall(5.2, -6.95, 5.65, 7.15), wall(1.3, -6.3, 5.2, -6.1), wall(2.66, 6.3, 5.2, 6.5), wall(5.85, -6.9, 6.8, 7.1), along([2.4, -7.35], [4.6, -7.6], 0.72)]),
  // As homes.py has them: kitchen and its island, the round table, the screen, the bed, the bath, sofa and seats, plants; then what stands behind the house.
  ...turned([wall(-5.2, -5.7, -4.52, -1.74), wall(-2.56, -4.92, -1.54, -2.52), ...[-4.35, -3.72, -3.09].map((z) => [-1.12, z, 0.2]), [2.75, -3.85, 0.82], ...[0, 1, 2, 3].map((n) => { const a = (n * Math.PI) / 2 + 0.78; return seat(2.75 + Math.cos(a) * 1.22, -3.85 + Math.sin(a) * 1.22); }), along([5.2, -1.42], [3.2, -1.7], 0.2), along([3.2, -1.7], [2.43, -0.68], 0.2), wall(2.95, -0.24, 5.2, 1.8), [4.72, -0.64, 0.27], [4.72, 2.2, 0.27], wall(2.14, -0.02, 2.56, 1.58), [3.55, 4.55, 1.1], [2.02, 5.35, 0.28],
    ...bent((t) => { const a = (0.5 - t) * 1.6; return [-2.75 - Math.sin(a) * 2, 2.6 - Math.cos(a) * 2]; }, 6, 0.86), [-2.7, 3.1, 0.62], seat(-4.2, 4.3), seat(-1.4, 4.35), ...[[4.62, -5.55], [4.65, -2.15], [4.75, 3.05], [4.78, 5.85], [-4.7, 5.75], [-4.72, 1.0]].map(([x, z]) => [x, z, 0.28]), lounger(-5.6, 11.4, -0.42), lounger(5.6, 11.4, 0.42), [5.0, 9.6, 0.31], [-5.0, 9.4, 0.47]]),
];
/** As kitLiss.js has them. */
export const homeShapes = () => ({ "home-shore": [later(shore), [HOME_NEAR, 420, 1500, 5000], true, SHORE] });

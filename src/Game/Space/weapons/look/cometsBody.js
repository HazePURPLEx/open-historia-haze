/*! Open Historia — what drives the Comet Rain, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Round each comet lies a belt of armour on pylons sunk in the ice, and on the side it is driven from stands an engine as large as a town block, held by four heavy struts. All of it is shape (forge.js).
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { forge, IS, way } from "./forge.js";

/** The three: where the middle of each is, how large, and how it leans. `OUT`: the way their engines lie. */
export const COMETS = Object.freeze([{ at: [0.12, -0.08, 0.35], r: 0.4, lean: 0.5 }, { at: [-0.72, 0.5, -0.5], r: 0.2, lean: 0.2 }, { at: [0.86, 0.6, -0.9], r: 0.17, lean: 0.9 }]);
export const OUT = way.unit([-0.62, 0.42, 0.62]), BACK = 1.74;
// (They are 3,000 metres from end to end.)
const METRE = 2.4 / 3000, TURN = Math.PI * 2, made = new Map(), { less, unit, cross } = way, CALM = { panes: 0, vents: 0, machines: 0, layers: 0 };

const nozzle = (F, p, along, k, fine) => {
  const G = F.frame(p, Math.abs(along[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], along), many = fine ? 28 : 14, wall = (a, z, q) => F.on(G, Math.cos(a) * q, Math.sin(a) * q, z);
  F.turned(p, along, [[-0.3 * k, 1.04 * k, IS.works], [0, 1.04 * k, IS.plate], [0.14 * k, 0.9 * k, IS.works], [0.18 * k, 0.78 * k, IS.bright], [0.26 * k, 0.78 * k, IS.plate], [0.8 * k, 0.96 * k, IS.works], [0.86 * k, 1.02 * k, IS.bright], [0.92 * k, 1.02 * k, IS.works], [0.92 * k, 0.92 * k, IS.works]], { many });
  for (let n = 0; n < many; n += 1) { const a = (n / many) * TURN, b = ((n + 1) / many) * TURN, m = (a + b) / 2, into = [0, 1, 2].map((i) => -G.X[i] * Math.cos(m) - G.Y[i] * Math.sin(m)); F.quad(wall(a, 0.92 * k, 0.92 * k), wall(b, 0.92 * k, 0.92 * k), wall(b, 0.45 * k, 0.74 * k), wall(a, 0.45 * k, 0.74 * k), { is: IS.hot, dims: [0.25, 0.25, 1, 1], out: into }); F.quad(F.on(G, 0, 0, 0.45 * k), wall(a, 0.45 * k, 0.74 * k), wall(m, 0.45 * k, 0.74 * k), wall(b, 0.45 * k, 0.74 * k), { is: IS.flame, luck: 0.3, out: along }); }
};
const drive = (F, { at, r }, fine) => {
  const Z = OUT, X = unit(cross([0, 1, 0], Z)), Y = cross(Z, X), put = (x, y, z) => [0, 1, 2].map((k) => at[k] + r * (X[k] * x + Y[k] * y + Z[k] * z)), to = (a) => [0, 1, 2].map((k) => X[k] * Math.cos(a) + Y[k] * Math.sin(a)), no = (v) => v.map((n) => -n), spot = (a, q, z) => put(Math.cos(a) * q, Math.sin(a) * q, z), size = r / METRE, small = 0.5 + r;
  const plate = Math.max(60, size * 0.4), TRENCH = { size: 60, long: 2, gap: 4, high: [3, 18], is: IS.works, bare: 0.08, dim: 0.9, what: { panes: 0.16, vents: 0.12, machines: 0.34, layers: 0.1 } }, PALE = { size: 300, is: IS.steel, city: 0, gap: 4, high: [4, 7], what: CALM }, DARK = { size: plate, is: IS.blue, what: { panes: 0.4 } }, sides = 32, w = 0.055, h = 0.1;
  // The belt, and the pylons it stands on.
  const cuts = Array.from({ length: sides + 1 }, (_, n) => { const a = (n / sides) * TURN, q = 1.36; return [[q + w, -h * 0.6], [q + w, -h * 0.2], [q + w * 0.5, -h * 0.18], [q + w * 0.5, h * 0.18], [q + w, h * 0.2], [q + w, h * 0.6], [q + w * 0.3, h], [q - w, h * 0.7], [q - w, -h * 0.7], [q + w * 0.3, -h]].map(([o, z]) => spot(a, o, z)); });
  for (let n = 0; n < sides; n += 1) { const a = ((n + 0.5) / sides) * TURN, p = n % 8 < 3 ? PALE : DARK; F.loft([cuts[n], cuts[n + 1]], [p, { ...TRENCH, out: Z }, { ...TRENCH, out: to(a) }, { ...TRENCH, out: no(Z) }, p, DARK, { size: plate, what: { panes: 0.5 } }, { ...TRENCH }, { size: plate, what: { panes: 0.5 } }, DARK], [null, null]); }
  F.pipe(Array.from({ length: sides + 1 }, (_, n) => spot((n / sides) * TURN, 1.36 + w * 0.8, 0)), size * 0.012, { is: IS.fire });
  const post = (from, end, wide, thin, is = IS.plate) => { const along = less(end, from), G = F.frame(from, Math.abs(unit(along)[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], along), long = way.size(along) / METRE; F.block(G, 0, 0, wide, wide, 0, long, { cut: (wide - thin) / 2, is }); for (const t of [0.24, 0.5, 0.74]) { const k = wide + (thin - wide) * t; F.block(G, 0, 0, k * 1.22, k * 1.22, long * t, long * t + wide * 0.35, { is: IS.works, under: true, dim: 1.2 }); } };
  for (let n = 0; n < 8; n += 1) { const a = ((n + 0.5) / 8) * TURN; post(spot(a, 1.33, 0), spot(a, 0.55, 0), size * 0.13, size * 0.09); const T = F.frame(spot(a, 1.36 + w, 0), Z, to(a)); F.block(T, 0, 0, size * 0.16, size * 0.2, -4, size * 0.07, { is: IS.blue }); F.block(T, 0, 0, size * 0.1, size * 0.13, size * 0.07, size * 0.15, { is: IS.city }); if (n % 2) F.mast(F.at(T, 0, 0, size * 0.14), size * 0.3); else F.gun(F.at(T, 0, 0, size * 0.15), size * 0.05); for (const s of [-1, 1]) F.block(F.frame(spot(a + s * 0.13, 1.36 + w, h * 0.4), to(a + Math.PI / 2 + s * 0.13), to(a)), 0, 0, size * 0.018, h * 0.3 * size, -8, 5, { is: IS.red, cut: 1 }); }
  // The engine: a block with eight sides, in steps, on struts from the belt.
  const step = [[0.62, 1.0], [0.6, 1.16], [0.46, 1.24], [0.46, 1.42], [0.54, 1.46], [0.5, BACK - 0.06]].map(([q, z]) => Array.from({ length: 8 }, (_, k) => spot(((k + 0.5) / 8) * TURN, q, z)));
  for (let n = 1; n < step.length; n += 1) F.loft([step[n - 1], step[n]], Array.from({ length: 8 }, (_, k) => (n === 2 || n === 4 ? { ...TRENCH } : n === 3 ? { size: plate * 0.7, what: { panes: 0.8 }, city: 0.6 } : k % 2 ? PALE : DARK)), [n === 1 ? { ...TRENCH } : null, n === step.length - 1 ? { ...TRENCH, dim: 0.7 } : null]);
  for (let n = 0; n < 4; n += 1) { const a = ((n + 0.5) / 4) * TURN; post(spot(a, 1.36, 0.02), spot(a, 0.5, 1.1), size * 0.19, size * 0.13, IS.blue); const D = spot(a + TURN / 8, 0.62, 1.2); F.turned(D, Z, [[-size * 0.1, size * 0.05, IS.works], [-size * 0.06, size * 0.12, IS.works], [0, size * 0.13, IS.steel], [size * 0.12, size * 0.13, IS.works], [size * 0.13, size * 0.145, IS.fire], [size * 0.16, size * 0.145, IS.works], [size * 0.17, size * 0.13, IS.plate], [size * 0.32, size * 0.13, IS.works], [size * 0.37, size * 0.07, IS.works], [size * 0.37, 1]], { many: fine ? 20 : 12 }); }
  nozzle(F, put(0, 0, BACK - 0.06), Z, size * 0.24, fine); for (let n = 0; n < 6; n += 1) nozzle(F, spot(((n + 0.5) / 6) * TURN, 0.36, BACK - 0.06), Z, size * 0.09, fine);
  F.mast(F.frame(spot(TURN / 4, 0.5, 1.36), Z, Y), size * 0.42 * small);
};
export const cometsShape = (fine) => { if (!made.has(fine)) { const F = forge({ metre: METRE, dice: sameDice(58), fine }); for (const one of COMETS) drive(F, one, fine); made.set(fine, F.done()); } return made.get(fine); };

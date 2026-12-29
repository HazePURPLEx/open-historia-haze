/*! Open Historia — what the city of the Ordin is built from: towers in measured steps, squares of cut trees, lamps © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Plates laid over plates with their corners cut off, as on the machines themselves. Every square has four like sides.
import { builder } from "../shapes.js";
import { HUES, KEPT_KIND } from "./look.js";
import { HEIGHTS, SQUARE } from "./plan.js";

const { plate, wall, light, leaf, door, bark } = KEPT_KIND, HALF = SQUARE / 2, BASE = 13;
/** A square with its corners cut off, seen from above. */
const cut = (w, k, x = 0, z = 0, d = w) => [[x + w, z - d + k], [x + w, z + d - k], [x + w - k, z + d], [x - w + k, z + d], [x - w, z + d - k], [x - w, z - d + k], [x - w + k, z - d], [x + w - k, z - d]];
/** The same thing on all four sides: `make(at, turn)`, `at(x, out, y)` a point x along the side and `out` from the middle. */
const sides = (make) => { for (let n = 0; n < 4; n += 1) { const a = (n * Math.PI) / 2, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); make((x, out, y) => [x * c + out * s, y, x * s - out * c], n); } };
// (u runs against x, as the rooms behind the windows are worked out by.)
const face = (b, at, x0, x1, out, y0, y1, kind, hex, more = {}) => b.quad([at(x0, out, y0), at(x1, out, y0), at(x1, out, y1), at(x0, out, y1)].reverse(), kind, hex, { both: true, on: [[-x0, y1], [-x1, y1], [-x1, y0], [-x0, y0]], ...more });
const box = (b, at, x, out, w, d, y0, y1, kind, hex, luck = 0) => { const [p, q] = [at(x - w, out - d, 0), at(x + w, out + d, 0)]; return b.box((p[0] + q[0]) / 2, (p[2] + q[2]) / 2, Math.abs(q[0] - p[0]) / 2, Math.abs(q[2] - p[2]) / 2, y0, y1, kind, hex, { luck }); };

/** The foot of a tower: an arcade all round, with an open door in every fourth bay, one of them in the middle. */
const foot = (b, low) => {
  if (low) { b.block(cut(HALF, 5), 0, BASE, plate, HUES.dark, { luck: 0.2, top: plate, lid: HUES.plate }); sides((at) => face(b, at, -HALF + 5, HALF - 5, HALF + 0.05, BASE - 1.5, BASE - 1.2, light, HUES.light, { luck: 0.2 })); return; }
  b.walls(cut(HALF - 5, 5), 0, BASE - 2.6, plate, HUES.dark, { luck: 0.4 }).flat(cut(HALF, 5), BASE - 2.6, plate, HUES.plate, { down: true }).walls(cut(HALF, 5), BASE - 2.6, BASE, plate, HUES.plate, { luck: 0.2 }).flat(cut(HALF, 5), BASE, plate, HUES.plate, {}).walls(cut(HALF + 0.5, 5.2), BASE - 1.9, BASE - 1.55, plate, HUES.dark, {});
  sides((at) => {
    for (let n = 0; n <= 11; n += 1) { const x = -49.5 + n * 9; box(b, at, x, HALF - 1.1, 0.75, 1.1, 0, BASE - 2.6, plate, HUES.plate, 0.3); box(b, at, x, HALF - 1.1, 0.95, 1.3, 0, 0.5, plate, HUES.dark, 0.1); box(b, at, x, HALF + 0.04, 0.05, 0.05, 1.1, BASE - 3.3, light, HUES.light, 0.2); }
    face(b, at, -HALF + 5, HALF - 5, HALF + 0.04, BASE - 0.95, BASE - 0.80, light, HUES.light, { luck: 0.7 });
    for (let n = 0; n < 11; n += 1) { const x = -45 + n * 9; if ((n - 5) % 4 !== 0) { face(b, at, x - 3.2, x + 3.2, HALF - 4.94, 0.6, 7.6, wall, HUES.plate, { luck: 0.5 }); continue; }
      const out = HALF - 4.9; b.quad([at(x - 1.8, out, 0.06), at(x + 1.8, out, 0.06), at(x + 1.8, out, 4.9), at(x - 1.8, out, 4.9)], door, HUES.door, { luck: 0.5, both: true, on: [[3.6, 0], [0, 0], [0, 4.9], [3.6, 4.9]] }); for (const s of [-1, 1]) box(b, at, x + s * 2.05, out + 0.12, 0.25, 0.35, 0, 5.4, plate, HUES.pale, 0.3); box(b, at, x, out + 0.12, 1.8, 0.35, 4.9, 5.4, plate, HUES.pale, 0.3); box(b, at, x, out + 0.5, 1.9, 0.9, 0, 0.06, plate, HUES.pale, 0.3); }
  });
};
const tower = (high, level, low) => {
  const b = builder(), w = 26, top = high - 10; foot(b, low);
  // (Its body: a dark core, and before it four broad shields that end one step below its head.)
  b.walls(cut(w, 7), BASE, top, wall, HUES.plate, { luck: 0.3 }); const crown = [[w, 7, top, top + 3], [w - 4, 7, top + 3, top + 6], [w - 9, 6, top + 6, high]]; for (const [r, k, y0, y1] of crown) b.block(cut(r, k), y0, y1, plate, HUES.dark, { luck: 0.6, top: plate, lid: HUES.plate });
  sides((at) => {
    const s0 = top - 16; box(b, at, 0, w + 1.2, 12, 1.2, BASE, s0, plate, HUES.plate, 0.2); face(b, at, -12, -2.4, w + 2.46, BASE + 6, s0 - 4, wall, HUES.plate, { luck: 0.7 }); face(b, at, 2.4, 12, w + 2.46, BASE + 6, s0 - 4, wall, HUES.plate, { luck: 0.7 });
    // (One line of light from the ground to the top, exactly in the middle.)
    face(b, at, -0.32, 0.32, w + 2.5, BASE + 1, s0, light, HUES.light, { luck: 0.7 }); face(b, at, -0.32, 0.32, w + 0.06, s0, top, light, HUES.light, { luck: 0.7 }); face(b, at, -w + 7, w - 7, w + 0.05, top + 0.6, top + 1.0, light, HUES.light, { luck: 0.7 });
    if (level > 1) { const y = BASE + (high - BASE) * 0.42; box(b, at, 0, w + 4.4, 8.5, 2, BASE, y, plate, HUES.dark, 0.4); face(b, at, -8.5, 8.5, w + 6.46, y - 1.4, y - 1.0, light, HUES.light, { luck: 0.7 }); }
    if (low) return; for (const s of [-1, 1]) { for (const x of [12, 18.6]) box(b, at, s * x, w + 0.9, 0.5, x > 15 ? 1.1 : 2.1, BASE, x > 15 ? top - 6 : s0 + 5, plate, HUES.dark, 0.5); box(b, at, s * 2.0, w + 2.7, 0.35, 0.6, BASE, s0 + 2, plate, HUES.dark, 0.5); }
    for (let y = BASE + 40; y < s0; y += 40) box(b, at, 0, w + 1.4, 12.8, 1.5, y, y + 1.1, plate, HUES.dark, 0.5);
  });
  for (const [q, y] of [[w - 5.2, top + 6], [w - 10, high]]) sides((at) => b.quad([at(-q + 5, q - 0.25, y + 0.06), at(q - 5, q - 0.25, y + 0.06), at(q - 5, q + 0.25, y + 0.06), at(-q + 5, q + 0.25, y + 0.06)], light, HUES.light, { luck: 0.7, both: true }));
  b.box(0, 0, 1.1, 1.1, high, high + 14, plate, HUES.dark, {}); b.box(0, 0, 0.7, 0.7, high + 14, high + 16.4, light, HUES.light, { luck: 0.9 }); return { shapes: [b.done()] };
};
/** A square of trees, each cut to the same cube. */
const wood = (low) => { const b = builder(), at = cut(HALF, 0.01); if (!low) b.box(0, 0, HALF, HALF, 0, 0.35, plate, HUES.pale, { luck: 0.3, top: leaf, lid: HUES.leaf }); else b.flat(at, 0.35, leaf, HUES.leaf, {}); for (let i = -4; i <= 4; i += 1) for (let j = -4; j <= 4; j += 1) { b.box(i * 12, j * 12, 3.7, 3.7, 4.2, 11.6, leaf, HUES.leaf, { r: low ? 0 : 0.35 }); if (!low) b.box(i * 12, j * 12, 0.22, 0.22, 0.3, 4.3, bark, HUES.bark, {}); } if (!low) sides((s) => face(b, s, -HALF, HALF, HALF + 0.03, 0.12, 0.2, light, HUES.light, { luck: 0.2 })); return { shapes: [b.done()] }; };
export const towers = () => HEIGHTS.map((high, level) => [tower(high, level, false), tower(high, level, true)]);
export const woods = () => [wood(false), wood(true)];
/** A lamp: a slim post, bent once, with a bar of light. */
export const lamp = (low) => { const b = builder(); b.box(0, 0.5, 0.14, 0.2, 0, 8.6, plate, HUES.dark, { luck: 0.2 }); b.box(0, -0.5, 0.14, 1.2, 8.6, 8.85, plate, HUES.dark, { luck: 0.2 }); b.box(0, -0.8, 0.08, 0.85, 8.5, 8.6, light, HUES.light, { luck: 0.9 }); if (!low) { b.box(0, 0.5, 0.42, 0.46, 0, 0.3, plate, HUES.pale, {}); b.box(0, 0.28, 0.05, 0.03, 1, 7.6, light, HUES.light, { luck: 0.2 }); } return { shapes: [b.done()] }; };

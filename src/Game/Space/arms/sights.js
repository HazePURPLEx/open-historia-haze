/*! Open Historia — three more kinds of sight for the weapons in the hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The other two are pieces.js's `dotSight` and `tubeSight`. All of them: (b, glass, f0 at the eye, f1, y the top of the rail, what of) => the height of the middle, where one looks through.
import { soft } from "./kit.js";
import { bolts, both, joint, lamp } from "./pieces.js";

const frame = (points, r) => soft(points, r), six = (w, h, mid, cut) => [[-w + cut, mid - h], [w - cut, mid - h], [w, mid], [w - cut, mid + h], [-w + cut, mid + h], [-w, mid]];
/** Slim and open: a six-sided frame that stands on a low, pointed foot, with a line of light round the glass. */
export const openSight = (b, glass, f0, f1, y, { stuff, ring, light }) => {
  const mid = y + 32, at = f0 + (f1 - f0) * 0.42, foot = (f, w, h) => ({ f, ring: [[-w, y - 1], [w, y - 1], [w, y + h * 0.5], [w * 0.55, y + h], [-w * 0.55, y + h], [-w, y + h * 0.5]] });
  b.of(stuff).skin([foot(f0, 7, 5), foot(f0 + 16, 13, 9), foot(at + 16, 14, 11), foot(f1 - 8, 9, 7), foot(f1 + 10, 3, 4)]); b.of(ring).along(six(19, 18.4, mid, 8), at - 5, at + 7, { b: 1.3, holes: [six(16, 15.2, mid, 7)] }).along([[-8, y + 6], [8, y + 6], [11, mid - 17], [-11, mid - 17]], at - 4, at + 6, { b: 1 });
  b.of(light).along(six(16.1, 15.3, mid, 7), at - 3, at - 1.8, { b: 0, holes: [six(15.1, 14.3, mid, 6.6)] });
  for (const s of [-1, 1]) b.of(stuff).side([[at + 7, mid + 10], [at + 7, mid - 11], [f1 - 4, y + 5], [f1 + 6, y + 5], [at + 16, mid + 1]], Math.min(s * 15.6, s * 17.6), Math.max(s * 15.6, s * 17.6), { b: 0.7 }); lamp(b, [[f1 - 8, y + 3.4], [at + 14, y + 4], [at + 14, y + 2.4], [f1 - 8, y + 1.8]], 10.6, light, 0.8);
  glass.push([at, mid, 15.4, 14.6, 2]); return mid;
};
/** Heavy and square: an open box of iron, two bands round it, and a slit with fire in it on each flank. */
export const boxSight = (b, glass, f0, f1, y, { stuff, ring, light }) => {
  const mid = y + 27, box = (w, h, r) => frame([[-w, mid - h], [w, mid - h], [w, mid + h], [-w, mid + h]], r), hole = [box(14, 13.4, 2.4)];
  b.of(stuff).along(box(19.4, 18.6, 4), f0 + 4, f1 - 4, { b: 1.4, holes: hole }).along(frame([[-13, y - 1], [13, y - 1], [13, mid - 17], [-13, mid - 17]], 1.5), f0 + 14, f1 - 14, { b: 1.2 }); for (const [a, c] of [[f0, f0 + 13], [f1 - 15, f1]]) b.of(ring).along(box(21.4, 20.6, 5), a, c, { b: 1.8, holes: hole }); bolts(b, [[f0 + 6.5, mid + 12], [f0 + 6.5, mid - 12], [f1 - 7.5, mid + 12], [f1 - 7.5, mid - 12]], 21.4, 2.2);
  lamp(b, frame([[f0 + 24, mid + 3], [f1 - 26, mid + 3], [f1 - 26, mid - 3], [f0 + 24, mid - 3]], 1), 19.4, light, 1.6); b.of(ring).along(frame([[-3, mid + 18], [3, mid + 18], [2, mid + 26], [-2, mid + 26]], 0.8), f1 - 12, f1 - 6, { b: 0.6 });
  glass.push([f0 + 5, mid, 14, 13.4, 2.4], [f1 - 6, mid, 14, 13.4, 2.4]); return mid;
};
/** Polished: a great ring with a glass in it, a small ring with cross wires in front, a bar under both. */
export const ringSight = (b, glass, f0, f1, y, { stuff, ring }) => {
  const mid = y + 32, a = f0 + 14, c = f1 - 10, hoop = (f, r, thick, long) => b.turn([[f - long, r], [f - long, r + thick * 0.7], [f - long * 0.6, r + thick], [f + long * 0.6, r + thick], [f + long, r + thick * 0.7], [f + long, r], [f - long, r]], { y: mid, many: 64 });
  b.of(stuff); hoop(a, 18, 3.4, 5.5); hoop(c, 11, 2.2, 3); b.of(ring); hoop(a, 17.4, 4.6, 2);
  b.of(stuff).turn([[f0 - 2, 0.1], [f0 - 2, 3], [f0, 4.6], [c + 8, 4.6], [c + 12, 3], [c + 12, 0.1]], { y: y + 7, many: 28 }); for (const [f, r] of [[a, 18], [c, 11]]) b.of(stuff).turn([[f - 6, 4], [f - 5, 6.4], [f + 5, 6.4], [f + 6, 4]], { y: y + 7, many: 28 }).moved(([x, h, z]) => [x, y + 8 - z, -f + h], (one) => one.turn([[0, 3.4], [mid - r - y - 8, 2.4]], { many: 16 }));
  b.of(stuff).along([[-9, y - 1], [9, y - 1], [6, y + 5], [-6, y + 5]], a - 10, c + 8, { b: 1 }); for (const turn of [0, 1]) b.of(ring).along(turn ? [[-11, mid - 0.35], [11, mid - 0.35], [11, mid + 0.35], [-11, mid + 0.35]] : [[-0.35, mid - 11], [0.35, mid - 11], [0.35, mid + 11], [-0.35, mid + 11]], c - 0.4, c + 0.4, { b: 0 });
  for (const s of [-1, 1]) b.of(stuff).moved(([x, h, z]) => [s * (21 - z), mid + h, -a + x], (one) => one.turn([[0, 4], [4, 4], [5, 3], [5, 0.1]], { many: 20 }));
  glass.push([a, mid, 17.6, 17.6, 17.6]); return mid;
};
/** Bare: two plates that stand side by side, a third laid across them, and one cold line. */
export const slabSight = (b, glass, f0, f1, y, { stuff, ring, light }) => {
  const mid = y + 24; both(17, 5, (x0, x1) => b.of(stuff).side(frame([[f0 + 6, y - 1], [f1 - 4, y - 1], [f1 - 18, mid + 15], [f0, mid + 15]], 2), x0, x1, { b: 1.2 })); b.of(ring).side(frame([[f0 - 3, mid + 14], [f1 - 14, mid + 14], [f1 - 22, mid + 19], [f0 - 3, mid + 19]], 1.5), -24, 24, { b: 1.3 }); b.of(ring).side(frame([[f0 + 4, y - 1], [f1, y - 1], [f1 - 6, y + 9], [f0 + 4, y + 9]], 1.5), -18, 18, { b: 1 });
  lamp(b, [[f0 + 12, mid + 1.4], [f1 - 22, mid + 1.4], [f1 - 21, mid - 1.4], [f0 + 12, mid - 1.4]], 22, light, 1); joint(b, [[f0 + 20, y + 6], [f0 + 20, mid - 5]], 22, 0.7); bolts(b, [[f0 + 12, y + 7], [f1 - 14, y + 7]], 22, 2.2);
  glass.push([f0 + 16, mid - 1, 17, 14, 1]); return mid;
};

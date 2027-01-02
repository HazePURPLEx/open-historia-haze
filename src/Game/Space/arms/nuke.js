/*! Open Historia — the nuclear launcher and its warhead, as they look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Our own: a short fat tube for the shoulder whose mouth is a cradle of four claws, and in them a round warhead with its core alight behind slits. Millimetres, as models.js has them.
import { builder, KIND, soft } from "./kit.js";
import { bolts, bore, both, dotSight, facing, GLOW, gripOf, guardOf, joint, lamp, ribs, screws, setIn, slots, triggerOf } from "./pieces.js";

// The middle of its tube, how round the warhead is, and where its middle sits.
const Y = 104, R = 84, F = 292;
const SHELL = { color: "#b9b7ad", rough: 0.46, metal: 0.25, kind: KIND.metal, wear: 0.55 }, FRAME = { color: "#2f3236", rough: 0.46, metal: 0.65, kind: KIND.metal, wear: 0.75 }, HOOP = { color: "#6a6f74", rough: 0.32, metal: 0.92, kind: KIND.metal, wear: 0.4 }, BAND = { color: "#d8761a", rough: 0.5, metal: 0.1, kind: KIND.metal, wear: 0.4 }, HULL = { color: "#3c4a44", rough: 0.42, metal: 0.55, kind: KIND.metal, wear: 0.5 }, SIGN = { color: "#e0b31f", rough: 0.55, metal: 0, kind: KIND.metal, wear: 0.3 }, INK = { color: "#141414", rough: 0.7, metal: 0, kind: KIND.metal, wear: 0 }, CORE = GLOW("#8fe6ff"), READY = GLOW("#ff9a2e");
const arc = (f, y, r0, r1, a0, a1, many = 9) => [...Array.from({ length: many }, (_, n) => { const a = a0 + ((a1 - a0) * n) / (many - 1); return [f + Math.cos(a) * r1, y + Math.sin(a) * r1]; }), ...Array.from({ length: many }, (_, n) => { const a = a1 - ((a1 - a0) * n) / (many - 1); return [f + Math.cos(a) * r0, y + Math.sin(a) * r0]; })];
/** The sign for what is in it: a yellow disc with three leaves, on both flanks. */
const leaves = (b, f, y, r, w) => { both(w - 0.6, 1.0, (x0, x1) => b.of(SIGN).side(arc(f, y, 0.1, r, 0, 6.2832, 33).slice(0, 33), x0, x1, { b: 0.3 })); for (let n = 0; n < 3; n += 1) { const a = 1.5708 + n * 2.0944; both(w - 0.6, 1.3, (x0, x1) => b.of(INK).side(arc(f, y, r * 0.27, r * 0.86, a - 0.5236, a + 0.5236), x0, x1, { b: 0 })); } both(w - 0.6, 1.3, (x0, x1) => b.of(INK).side(arc(f, y, 0.1, r * 0.17, 0, 6.2832, 17).slice(0, 17), x0, x1, { b: 0 })); };

/** The warhead, its middle at `f`. `flies`: with the ring that keeps it straight behind it and its engine alight, round 0. */
export const warheadOf = ({ flies = false, f = 0, y = 0 } = {}) => {
  const b = builder(), ball = (a0, a1, r, many = 9) => Array.from({ length: many }, (_, n) => { const a = a0 + ((a1 - a0) * n) / (many - 1); return [f + Math.cos(a) * r, Math.max(0.1, Math.sin(a) * r)]; }), turn = (stuff, spots) => b.of(stuff).turn(spots, { y, many: 56 });
  // Its core, and round it a hull in three pieces with a gap between each two.
  turn(CORE, ball(0.35, 2.8, R - 7, 25)); turn(HULL, [...ball(0.02, 0.98, R), [f + Math.cos(0.98) * (R - 9), Math.sin(0.98) * (R - 9)]]); turn(HULL, [[f + Math.cos(1.10) * (R - 9), Math.sin(1.10) * (R - 9)], ...ball(1.10, 2.02, R, 11), [f + Math.cos(2.02) * (R - 9), Math.sin(2.02) * (R - 9)]]); turn(HULL, [[f + Math.cos(2.14) * (R - 9), Math.sin(2.14) * (R - 9)], ...ball(2.14, 3.0, R)]);
  turn(BAND, [[f + 9, R - 1], [f + 9, R + 1.2], [f - 9, R + 1.2], [f - 9, R - 1]]); turn(HOOP, [[f + R + 15, 0.1], [f + R + 15, 5], [f + R + 11, 9], [f + R - 1, 11], [f + R - 5, 17], [f + R - 7, 17]]); for (const g of [0.98, 1.10, 2.02, 2.14]) turn(HOOP, [[f + Math.cos(g) * R + 1.4, Math.sin(g) * R - 1], [f + Math.cos(g) * R + 1.4, Math.sin(g) * R + 1.3], [f + Math.cos(g) * R - 1.4, Math.sin(g) * R + 1.3], [f + Math.cos(g) * R - 1.4, Math.sin(g) * R - 1]]);
  if (flies) {
    turn(HULL, [[f - R + 5, 30], [f - R - 60, 26], [f - R - 96, 34], [f - R - 98, 24]]); turn(FRAME, [[f - R - 50, 74], [f - R - 50, 78], [f - R - 104, 78], [f - R - 104, 74]]); turn(CORE, [[f - R - 96, 0.1], [f - R - 96, 23]]);
    for (let n = 0; n < 3; n += 1) { const a = n * 2.0944 + 1.5708, c = Math.cos(a), s = Math.sin(a); b.moved(([x, h, z]) => [c * x - s * h, y + s * x + c * h, z], (one) => one.of(FRAME).side([[f - R - 54, 24], [f - R - 58, 76], [f - R - 100, 76], [f - R - 92, 26]], -2, 2, { b: 0.8 })); }
  }
  return b;
};
export const NUKE = () => {
  const b = builder(), glass = [], hoop = (f0, f1, r, stuff, inner = 48) => b.of(stuff).turn([[f0, inner], [f0, r - 1.6], [f0 + 1.6, r], [f1 - 1.6, r], [f1, r - 1.6], [f1, inner]], { y: Y, many: 64 });
  // The tube: short and fat, wider towards the mouth.
  hoop(-236, 40, 62, SHELL); hoop(-250, -224, 68, FRAME); hoop(-130, -112, 65, HOOP); hoop(34, 60, 67, FRAME); b.of(FRAME).turn([[60, 48], [60, 64], [120, 72], [176, 74], [186, 72], [186, 60]], { y: Y, many: 64 }); hoop(92, 104, 73.5, BAND, 60); hoop(174, 192, 78, HOOP, 60); b.of("bore").turn([[186, 60], [150, 46], [-250, 46]], { y: Y, many: 48 });
  // Four claws that hold the warhead, each on a joint.
  for (let n = 0; n < 4; n += 1) { const a = n * 1.5708 + 0.7854, c = Math.cos(a), s = Math.sin(a); b.moved(([x, h, z]) => [c * x - s * h, Y + s * x + c * h, z], (one) => { one.of(FRAME).side(soft([[146, 70], [150, 92], [196, 104], [262, 104], [318, 96], [336, 80], [324, 78], [300, 87], [262, 92], [214, 88], [190, 72]], 5), -11, 11, { b: 2.6 }); one.of(HOOP).side(soft([[176, 84], [184, 97], [198, 94], [192, 80]], 5), -13, 13, { b: 1.4 }); one.of("rubber").side(soft([[232, 91], [292, 88], [292, 85.4], [232, 85.4]], 1.4), -8, 8, { b: 0.6 }); one.of(READY).side(soft([[214, 104.4], [246, 105.4], [246, 103.6], [214, 102.6]], 0.8), -3, 3, { b: 0 }); }); }
  // On its flanks: the sign, a window with the works in it, a light, seams.
  leaves(b, -40, Y, 34, 62); setIn(b, soft([[-140, Y + 24], [-206, Y + 24], [-206, Y - 24], [-140, Y - 24]], 6), 61, { frame: FRAME, floor: "dark", bar: HOOP, bars: 5, wide: 5 }); lamp(b, soft([[30, Y + 28], [6, Y + 28], [6, Y + 22], [30, Y + 22]], 1.6), 58, CORE, 1.4); for (const s of [-1, 1]) facing(b, [146, Y], HOOP, [[70, 15], [77, 14.6], [78.4, 13], [78.4, 7], [76.6, 6.4], [76.6, 0.1]].map(([out, r]) => [out * s, r]));
  // The block under it that carries grip, handle and rest.
  b.of(FRAME).side(soft([[196, 34], [196, 12], [182, 0], [-60, 0], [-66, 16], [-240, 26], [-240, 46], [190, 46]], 6), -21, 21, { b: 3 }); joint(b, [[92, 44], [92, 2]], 21, 1.2); screws(b, [[176, 20], [120, 26], [16, 22], [-120, 32]], 21, 4); slots(b, [[-13, -3], [13, -3], [13, 3], [-13, 3]], [[60, 32], [60, 22], [60, 12]], 21, 2); bolts(b, [[-222, 36], [-84, 32]], 21, 3);
  b.of("polymer").side(soft([[212, 30], [212, 4], [204, -6], [104, -6], [96, 4], [92, 30]], 5), -25, 25, { b: 4.5 }); b.of("grip").side(soft([[198, 22], [198, 2], [110, 2], [110, 22]], 4), -26.4, 26.4, { b: 1.4 });
  b.of("polymer").side(soft([[-196, 40], [-200, 4], [-216, -46], [-250, -50], [-268, -40], [-268, 60], [-250, 66]], 8), -19, 19, { b: 5 }); b.of("rubber").side(soft([[-262, 62], [-262, -48], [-282, -46], [-288, -34], [-288, 50], [-280, 60]], 6), -23, 23, { b: 5 }); ribs(b, -287, -36, 48, 20);
  // A rail over it and the sight.
  b.of(FRAME).along(soft([[-15, Y + 56], [15, Y + 56], [15, Y + 72], [-15, Y + 72]], 2), -120, 70, { b: 1.4 }).rail(-116, 66, Y + 71, 11); const mid = dotSight(b, glass, -12, Y + 79, "black");
  gripOf(b, 6); guardOf(b, 2); bore(b, -240, Y, 44);
  return { body: b, parts: { rocket: warheadOf({ f: F, y: Y }), trigger: triggerOf(4) }, glass, muzzle: [F + R, Y], sight: [mid, -76], dot: "#8fe6ff", eject: null, down: null, hold: "under", fore: [150, -6], /* (The next one is set in from above and before it, not pushed through from behind.) */ loads: [0, 0.30, -0.16] };
};

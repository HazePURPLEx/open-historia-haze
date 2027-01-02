/*! Open Historia — the world breaker, the one weapon that is made to destroy a world, as it looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Our own: a heavy block for the shoulder, and before it three long claws that hold nothing but a small sun. While it charges the sun grows (`star`) and the golden wheel round the claws turns faster (`wheel`): hold.js moves both. Millimetres, as models.js has them.
import { builder, KIND, soft } from "./kit.js";
import { bolts, both, GLOW, gripOf, guardOf, joint, lamp, ribs, screws, setIn, slots, triggerOf } from "./pieces.js";

// The line it shoots along, where the sun stands on it, and where the wheel does.
const Y = 108, SUN = 452, WHEEL = 236;
const HULL = { color: "#22242a", rough: 0.42, metal: 0.7, kind: KIND.metal, wear: 0.7 }, BONE = { color: "#c9c0ab", rough: 0.5, metal: 0.05, kind: KIND.polymer, wear: 0.4 }, GOLD = { color: "#b9883a", rough: 0.3, metal: 0.95, kind: KIND.metal, wear: 0.35 }, STEEL = { color: "#7d8187", rough: 0.3, metal: 0.92, kind: KIND.metal, wear: 0.3 }, FIRE = GLOW("#ffc069"), HEART = GLOW("#fff0cf");
// The same piece a number of times round the line it shoots along.
const round = (b, many, from, work) => { for (let n = 0; n < many; n += 1) { const a = from + (n * 6.2832) / many, c = Math.cos(a), s = Math.sin(a); b.moved(([x, h, z]) => [c * x - s * h, Y + s * x + c * h, z], work); } };

export const BREAKER = () => {
  const b = builder(), star = builder(), wheel = builder(), up = builder(), glass = [], hoop = (to, f0, f1, r, inner, stuff) => to.of(stuff).turn([[f0, inner], [f0, r - 2], [f0 + 2, r], [f1 - 2, r], [f1, r - 2], [f1, inner], [f0, inner]], { y: Y, many: 64 });
  // The block on his shoulder: dark, with plates of bone over it and a window on its flank where the fire is kept.
  b.of(HULL).side(soft([[170, Y + 50], [176, Y + 20], [176, Y - 40], [150, Y - 66], [-150, Y - 62], [-236, Y - 40], [-246, Y - 30], [-246, Y + 30], [-220, Y + 52]], 12), -46, 46, { b: 9 });
  both(44, 7, (x0, x1) => b.of(BONE).side(soft([[150, Y + 40], [158, Y + 16], [60, Y + 2], [-70, Y + 2], [-120, Y + 18], [-206, Y + 20], [-206, Y + 42]], 6), x0, x1, { b: 2.4 })); both(44, 6, (x0, x1) => b.of(BONE).side(soft([[120, Y - 30], [96, Y - 54], [-130, Y - 52], [-196, Y - 34], [-196, Y - 22], [-120, Y - 26]], 5), x0, x1, { b: 2.2 }));
  lamp(b, soft([[126, Y + 6], [112, Y - 16], [-66, Y - 16], [-100, Y + 2], [-76, Y - 6], [56, Y - 8]], 3), 46, FIRE, 1.6); bolts(b, [[140, Y + 30], [-196, Y + 31], [-60, Y + 30], [-176, Y - 30], [84, Y - 44]], 51, 3.4); joint(b, [[20, Y + 41], [20, Y + 4]], 51, 1.2); joint(b, [[-120, Y + 41], [-120, Y + 20]], 51, 1.2);
  setIn(b, soft([[-212, Y + 10], [-240, Y + 10], [-240, Y - 20], [-212, Y - 16]], 4), 45, { frame: HULL, floor: "dark", bar: STEEL, bars: 4, wide: 3 });
  // The collar the claws grow out of.
  hoop(b, 160, 196, 64, 20, HULL); hoop(b, 192, 206, 58, 20, GOLD); b.of(STEEL).turn([[200, 0.1], [212, 20], [212, 46], [200, 54]].reverse(), { y: Y, many: 48 }); b.of(FIRE).turn([[204, 24], [214, 24], [214, 34], [204, 34], [204, 24]], { y: Y, many: 48 });
  // Three claws, two above and one below: each one bends out, runs on, and closes again before the sun.
  round(b, 3, Math.PI, (one) => {
    one.of(HULL).side(soft([[168, 40], [178, 66], [236, 82], [380, 92], [470, 88], [560, 52], [576, 36], [552, 42], [462, 70], [380, 74], [250, 62], [200, 40]], 7), -12, 12, { b: 3.4 });
    one.of(BONE).side(soft([[252, 86], [376, 98], [466, 94], [520, 72], [516, 66], [464, 84], [380, 88], [256, 78]], 4), -15, 15, { b: 2.6 });
    one.of(GOLD).side(soft([[556, 50], [584, 30], [572, 30], [546, 44]], 2), -8, 8, { b: 1.4 }); one.of(FIRE).side(soft([[262, 63.5], [380, 73], [456, 69], [456, 66.6], [380, 70.6], [262, 61]], 1), -4, 4, { b: 0 });
    one.of(STEEL).side(soft([[224, 86], [234, 94], [248, 92], [246, 80], [230, 76]], 4), -17, 17, { b: 1.8 });
  });
  // The golden wheel that runs round them.
  hoop(wheel, WHEEL - 9, WHEEL + 9, 112, 100, GOLD); hoop(wheel, WHEEL - 12, WHEEL + 12, 106, 101, HULL); round(wheel, 9, 0.2, (one) => { one.of(HULL).block(-11, 11, 108, 119, WHEEL - 11, WHEEL + 11, 2.4); one.of(FIRE).block(-5, 5, 118, 120, WHEEL - 6, WHEEL + 6, 0); });
  // The sun between them.
  star.of(HEART).turn(Array.from({ length: 23 }, (_, n) => { const a = (n / 22) * Math.PI; return [SUN - Math.cos(a) * 30, Math.max(0.1, Math.sin(a) * 30)]; }), { y: Y, many: 40 });
  // What he holds it by.
  b.of(HULL).side(soft([[168, 48], [168, 20], [150, 2], [-60, 2], [-66, 30], [-60, 50]], 6), -19, 19, { b: 3 }); screws(b, [[150, 26], [30, 30], [-44, 26]], 19, 4); slots(b, [[-13, -3], [13, -3], [13, 3], [-13, 3]], [[100, 32], [100, 22], [100, 12]], 19, 2);
  b.of("polymer").side(soft([[172, 24], [170, 0], [160, -10], [70, -10], [60, 2], [56, 26]], 5), -24, 24, { b: 4.5 }); b.of("grip").side(soft([[160, 18], [158, -2], [76, -2], [74, 18]], 4), -25.4, 25.4, { b: 1.4 });
  b.of("rubber").side(soft([[-238, Y + 40], [-238, Y - 76], [-262, Y - 74], [-270, Y - 60], [-270, Y + 30], [-260, Y + 40]], 7), -27, 27, { b: 6 }); ribs(b, -269, Y - 62, Y + 26, 23); b.of("rubber").block(-20, 20, Y + 50, Y + 57, -210, -96, 3);
  b.of(HULL).along(soft([[-16, Y + 46], [16, Y + 46], [16, Y + 62], [-16, Y + 62]], 2), -60, 120, { b: 1.4 }).rail(-54, 114, Y + 61, 12);
  // Its sight: a ring on two struts, so high that the whole of a moon stands in it over the wheel, and nothing in it but four short strokes and a point. It lies folded until he aims.
  const mid = Y + 190, ring = (r0, r1, f0, f1, stuff) => up.of(stuff).turn([[f0, r0], [f0, r1], [f1, r1], [f1, r0], [f0, r0]], { y: mid, many: 72 }); ring(31, 35, -66, -54, HULL); ring(30.4, 31, -61, -59, FIRE); for (const a of [0, 1.5708, 3.1416, 4.7124]) { const c = Math.cos(a), s = Math.sin(a); up.moved(([x, h, z]) => [c * x - s * h, mid + s * x + c * h, z], (one) => one.of(GOLD).block(-0.7, 0.7, 25, 32, -62, -58, 0)); }
  for (const side of [-1, 1]) up.of(HULL).along(soft([[side * 17 - 3, Y + 58], [side * 17 + 3, Y + 58], [side * 21 + 2.4, mid - 24], [side * 21 - 2.4, mid - 24]].sort((p, q) => Math.atan2(p[1] - Y - 110, p[0] - side * 19) - Math.atan2(q[1] - Y - 110, q[0] - side * 19)), 1), -68, -52, { b: 1 }); b.of(HULL).block(-24, 24, Y + 60, Y + 66, -84, -36, 2);
  gripOf(b, 6); guardOf(b, 2);
  return { body: b, parts: { trigger: triggerOf(4), wheel, star, up }, glass, muzzle: [SUN + 30, Y], sight: [mid, -60], dot: "#ffd9a0", eject: null, down: null, hold: "under", fore: [114, -10], /** What turns and what grows, and round which line and where: [f, y]. */ turns: [WHEEL, Y], grows: [SUN, Y], /** And the hinge of what stands up as he aims. */ folds: [-60, Y + 68] };
};

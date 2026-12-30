/*! Open Historia — the cutter somebody mines with on foot, as it looks in the hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A tool and no weapon: it is in no shop, hurts nobody, and is made like the weapons beside it only so that the same hands can hold it (models.js, hold.js). Millimetres.
import { builder, soft } from "./kit.js";
import { bore, GLOW, gripOf, guardOf, screws, triggerOf } from "./pieces.js";

const OCHRE = Object.freeze({ color: "#b07a22", rough: 0.5, metal: 0.2, kind: 0, wear: 0.9 }), LIGHT = "#bfe9ff", TURN = Math.PI * 2;
export const CUTTER = () => {
  const b = builder(), Y = 40, round = (n, draw) => { for (let k = 0; k < n; k += 1) { const a = (k / n) * TURN + TURN / 8, c = Math.cos(a), s = Math.sin(a); b.moved(([x, y, z]) => [c * x - s * y, Y + s * x + c * y, z], () => draw(k)); } };
  // The housing: painted sheet, worn to the metal at its edges, on a dark frame.
  b.of("dark").along(soft([[-20, 12], [20, 12], [27, 22], [27, 56], [18, 68], [-18, 68], [-27, 56], [-27, 22]], 4), -96, 214, { b: 3 });
  b.of(OCHRE).side(soft([[196, 62], [208, 50], [208, 26], [186, 16], [60, 16], [40, 24], [-34, 24], [-34, 62]], 5), -30, 30, { b: 2.4 }); b.side(soft([[-44, 62], [-44, 20], [-88, 14], [-96, 26], [-96, 54], [-86, 62]], 5), -29, 29, { b: 2.4 });
  b.of("bore"); for (let n = 0; n < 6; n += 1) for (const s of [-1, 1]) { const f = 78 + n * 17; b.side(soft([[f, 28], [f + 8, 28], [f + 14, 50], [f + 6, 50]], 2), s > 0 ? 29.4 : -30.6, s > 0 ? 30.6 : -29.4, { b: 0 }); }
  screws(b, [[192, 54], [50, 54], [-24, 32], [-24, 56], [-82, 48], [-54, 48]], 30, 3.4); b.of("mark").side(soft([[6, 34], [36, 34], [36, 37], [6, 37]], 0.6), -30.4, 30.4, { b: 0 }); b.side(soft([[6, 41], [28, 41], [28, 44], [6, 44]], 0.6), -30.4, 30.4, { b: 0 });
  // The barrel: thick rings that carry the heat away, and before it three claws round the lens.
  b.of("steel").turn([[204, 19], [404, 19]], { y: Y, many: 36 }); for (let n = 0; n < 9; n += 1) b.of(n % 3 === 1 ? "copper" : "dark").turn([[218 + n * 17, 18], [218 + n * 17, 29], [220 + n * 17, 31], [228 + n * 17, 31], [230 + n * 17, 29], [230 + n * 17, 18]], { y: Y, many: 36 });
  b.of("black").turn([[368, 18], [368, 30], [374, 34], [402, 34], [410, 30], [410, 21], [398, 19]], { y: Y, many: 40 }); b.of("brass").turn([[408, 24], [412, 23], [412, 20], [404, 20]], { y: Y, many: 40 }); b.of(GLOW(LIGHT)).turn([[401, 0.1], [403, 9], [404, 19]].reverse(), { y: Y, many: 32 });
  round(3, () => { b.of("steel").side(soft([[384, 30], [420, 33], [456, 20], [462, 11], [456, 11], [424, 24], [386, 24]], 3), -6, 6, { b: 1.6 }); b.of("dark").side(soft([[380, 29], [402, 31], [402, 39], [380, 38]], 3), -8, 8, { b: 1.6 }); });
  // Two flasks beneath, with a strap round them, and the hose that feeds the head.
  for (const s of [-1, 1]) { b.moved(([x, y, z]) => [x + s * 15, y, z], () => { b.of("steel").turn([[92, 0.1], [94, 9], [102, 14], [226, 14], [234, 9], [236, 5], [246, 5], [246, 0.1]], { y: -2, many: 28 }); b.of("red").turn([[196, 14.2], [208, 14.2], [208, 13], [196, 13]].map(([f, r]) => [f, r + 0.3]), { y: -2, many: 28 }); }); }
  b.of("rubber").side(soft([[120, 16], [134, 16], [134, -19], [120, -19]], 2), -31, 31, { b: 2 }); b.side(soft([[176, 16], [190, 16], [190, -19], [176, -19]], 2), -31, 31, { b: 2 });
  const HOSE = [[244, -2], [280, -6], [318, -4], [350, 6], [372, 16]]; for (let n = 0; n < HOSE.length - 1; n += 1) { const [f0, y0] = HOSE[n], [f1, y1] = HOSE[n + 1], a = Math.atan2(y1 - y0, f1 - f0), long = Math.hypot(f1 - f0, y1 - y0) + 3, c = Math.cos(a), s = Math.sin(a); b.moved(([x, y, z]) => [x, y0 + c * y + s * -z, -(f0 + c * -z - s * y)], () => { b.of("rubber").turn([[0, 6.4], [long, 6.4]], { y: 0, many: 16 }); for (let k = 4; k < long - 3; k += 7) b.of("dark").turn([[k, 6], [k, 7.6], [k + 3, 7.6], [k + 3, 6]], { y: 0, many: 16 }); }); }
  // A bar to carry it by, and the small light that says how hot it is.
  b.of("black").side(soft([[-20, 66], [-8, 96], [6, 102], [128, 102], [140, 96], [152, 66], [138, 66], [128, 88], [2, 88], [-6, 66]], 5), -7, 7, { b: 3 }); b.of("rubber").side(soft([[16, 86], [116, 86], [116, 104], [16, 104]], 4), -9, 9, { b: 4 });
  b.of("black").block(-13, 13, 66, 74, -72, -36, 2); b.of(GLOW(LIGHT)).block(-9, 9, 73.6, 74.6, -68, -40, 0);
  gripOf(b, 4); guardOf(b, 3); b.of("rubber").side(soft([[-96, 58], [-96, 14], [-108, 10], [-112, 14], [-112, 58], [-106, 63]], 4), -25, 25, { b: 4 }); bore(b, 404, Y, 5);
  return { body: b, parts: { trigger: triggerOf(4) }, muzzle: [452, Y], sight: [112, -60], dot: "", eject: null, down: null, hold: "under", fore: [150, -20], heavy: 0.55 };
};

/*! Open Historia — rifles of polished brass, wood, small blue stones and leaves, after shapes the owner found © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Shapes: "Sci-Fi Rifles Catalog" by neetu1985.com on Meshy, CC0, measured from the side and built anew, as in plain.js. Whose they are is not said here.
import { KIND, oblong, soft } from "../kit.js";
import { bolts, bore, both, coils, facing, GLOW, joint, ribs, rifle, round, sixth, tubeSight } from "../pieces.js";
import { ringSight } from "../sights.js";

const BRASS = { color: "#c79a4b", rough: 0.22, metal: 1, kind: KIND.metal, wear: 0 }, WOOD = { color: "#54341d", rough: 0.42, metal: 0, kind: KIND.wood, wear: 0 }, SCALES = { color: "#b8986a", rough: 0.3, metal: 0.2, kind: KIND.tile, wear: 0 }, STONES = { color: "#245a86", rough: 0.2, metal: 0, kind: KIND.tile, wear: 0 }, HIDE = { color: "#4a2a1b", rough: 0.7, metal: 0, kind: KIND.polymer, wear: 0.1 }, SKY = GLOW("#f28a2e");

// 11.
const broker = rifle(-31, -9, 5, (b, glass, part) => {
  b.of(BRASS).turn([[440, 24], [470, 24], [474, 18], [482, 16], [486, 20], [492, 25.5], [500, 28.6], [508, 29.6], [516, 28.6], [525, 24], [532, 17], [536, 11], [536, 8], [500, 8]], { y: 41, many: 52 }); bore(b, 524, 41, 8); b.of("dark").turn([[507, 29], [507, 30.4], [509, 30.4], [509, 29]], { y: 41, many: 52 });
  b.of(BRASS).side(soft([[474, 86], [420, 88], [380, 74], [212, 74], [212, 18], [330, 14], [350, -4], [410, -16], [440, 0], [462, 40]], 4), -27, 27, { b: 7 }); both(26.4, 4, (x0, x1) => b.of(BRASS).side(soft([[468, 86], [424, 86], [394, 48], [364, 12], [334, -2], [412, -15], [436, 2], [458, 40]], 3), x0, x1, { b: 1.8 })); both(30, 1.2, (x0, x1) => b.of(STONES).side(soft([[459, 80], [429, 80], [402, 46], [374, 12], [358, 0], [408, -8], [429, 5], [450, 42]], 2), x0, x1, { b: 0.4 }));
  both(26.4, 2, (x0, x1) => b.of(WOOD).side(soft([[372, 56], [234, 56], [222, 30], [346, 26]], 4), x0, x1, { b: 0.9 })); bolts(b, [[384, 62], [226, 64]], 27, 2.6);
  b.of(BRASS).side(soft([[326, 74], [320, 110], [286, 110], [276, 100], [110, 100], [80, 97], [74, 91], [10, 91], [-10, 80], [-12, 60], [-36, 28], [50, 20], [110, 14], [140, 20], [318, 14], [326, 40]], 4), -26, 26, { b: 5 }); both(25.4, 3, (x0, x1) => { b.of(BRASS).side(soft([[290, 108], [108, 102], [112, 82], [296, 82]], 3), x0, x1, { b: 1.4 }); b.of(WOOD).side(soft([[284, 103], [115, 98], [118, 86], [290, 86]], 3), x0 + (x0 > 0 ? 2 : -1), x1 + (x0 > 0 ? 1 : -2), { b: 0.7 }); }); bolts(b, [[60, 80], [4, 72], [90, 80]], 26, 2.6);
  // The stones that run from the receiver down over the magazine.
  both(25.4, 4, (x0, x1) => b.of(BRASS).side(soft([[196, 66], [60, 66], [30, 48], [38, 28], [112, 22], [146, 4], [238, 4], [244, 16]], 4), x0, x1, { b: 1.8 })); both(29, 1.2, (x0, x1) => b.of(SCALES).side(soft([[192, 60], [63, 60], [38, 46], [44, 34], [114, 28], [150, 10], [230, 10], [236, 16]], 3), x0, x1, { b: 0.4 }));
  part("mag", (one) => { one.of(BRASS).side(soft([[228, 12], [148, 12], [92, -126], [178, -126]], 3), -15, 15, { b: 2.6 }).side(soft([[182, -120], [90, -120], [82, -134], [86, -139], [174, -139], [181, -133]], 2.5), -17.4, 17.4, { b: 2.2 }); both(14.4, 1.3, (x0, x1) => one.of(SCALES).side(soft([[218, -4], [156, -4], [108, -114], [174, -114]], 2), x0, x1, { b: 0.4 })); });
  b.of(BRASS).side(soft([[312, 20], [306, -10], [236, -14], [222, 10]], 3), -14, 14, { b: 3 }).side(soft([[306, -8], [240, -10], [236, -34], [250, -40], [298, -26]], 4), -12, 12, { b: 4 }); both(11.6, 1, (x0, x1) => b.of(WOOD).side(soft([[296, -14], [248, -16], [246, -30], [290, -21]], 3), x0, x1, { b: 0.5 }));
  b.of("bore").side(oblong(66, 104, 70, 78, 2), 25.6, 26.1, { b: 0 }); part("bolt", (one) => { one.of("steel").side(oblong(67, 103, 71, 77, 1.5), 24.6, 27, { b: 0.6 }).turn([[74, 0.1], [74, 5.5], [76, 6.5], [82, 6.5], [84, 5.5], [84, 0.1]], { x: 33, y: 74, many: 24 }).block(26, 32, 71, 77, 75, 83, 1); });
  b.of(BRASS).side(soft([[4, 82], [-120, 82], [-120, 64], [4, 62]], 3), -14, 14, { b: 4 }).side(soft([[-16, 54], [-120, 54], [-120, 32], [-28, 30]], 3), -14, 14, { b: 4 }); b.of(WOOD).side(soft([[-114, 83], [-146, 81], [-146, -74], [-132, -80], [-118, -50]], 4), -22, 22, { b: 5 }); b.of(BRASS).side(soft([[-142, 81], [-166, 79], [-168, -68], [-142, -78]], 4), -20, 20, { b: 4.5 }); both(21.4, 1.2, (x0, x1) => { b.of(BRASS).side(soft([[-117, 60], [-142, 60], [-142, 50], [-117, 50]], 2), x0, x1, { b: 0.6 }).side(soft([[-120, -18], [-142, -18], [-142, -28], [-121, -28]], 2), x0, x1, { b: 0.6 }); }); bolts(b, [[-130, 55], [-132, -23]], 22.6, 2.4); ribs(b, -166, -60, 72, 13); b.of(BRASS).side(soft([[0, -74], [-4, -90], [-16, -98], [-124, -44], [-120, -18], [-54, -60], [-38, -68]], 3), -9, 9, { b: 3 });
  b.of(BRASS).rail(96, 214, 98.6); const eye = ringSight(b, glass, 100, 198, 106.6, { stuff: BRASS, ring: WOOD });
  return { grip: HIDE, guard: BRASS, muzzle: [536, 41], eye, dot: "#ffb060", eject: [27, 74, 86], down: [-0.4, -1], fore: [272, -34] };
});

// 17: a wheel of rings.
const wheel = rifle(-33, -6, 4, (b, glass) => {
  const nose = [[590, 5, 65, 53, 2], [560, 9, 74, 44, 4], [304, 32, 145, -32, 12]], ridge = ([f, w], y, h) => ({ f, ring: [[-w - 3, y - h], [w + 3, y - h], [w + 3, y + h], [-w - 3, y + h]] });
  b.of(WOOD).skin(nose.map(([f, w, top, low, t]) => sixth(f, w, top, 59, low, t, t))); b.of(BRASS).skin([ridge([592, 5], 59, 3.2), ridge([364, 27.4], 58, 6), ridge([352, 28.6], 58, 14), ridge([300, 32], 57, 15)]).skin([sixth(606, 5, 63, 59, 55, 2, 2), sixth(572, 9.4, 72, 59, 46, 4.6, 4.6), sixth(564, 9.6, 74, 59, 44, 5, 5)]);
  for (const [top, low] of [[1, 0], [0, 1]]) b.of(BRASS).skin([[566, 6, 74.5, 43], [306, 14, 147.5, -34.5]].map(([f, w, t, l]) => ({ f, ring: top ? [[-w, t - 5], [w, t - 5], [w, t], [-w, t]] : [[-w, l], [w, l], [w, l + 5 * low], [-w, l + 5 * low]] }))); bolts(b, [[330, 58]], 33.6, 3.4);
  // The wheel: its axis runs from right to left.
  const f0 = 208, y0 = 55, ringed = (stuff, half) => facing(b, [f0, y0], stuff, half, 88);
  ringed(BRASS, [[0, 118], [24, 118], [33, 109], [33, 95], [30, 92], [26, 92]]); ringed(STONES, [[29, 93], [29, 68]]); ringed(BRASS, [[26, 69.5], [31, 69.5], [33.4, 67], [33.4, 60], [31, 57.5], [25, 57.5]]); ringed(SKY, [[27, 58.5], [27, 49]]); ringed(BRASS, [[25, 50], [31, 50], [34, 47], [34, 36], [31, 33], [25, 33]]); ringed("dark", [[26.4, 34], [26.4, 20]]); ringed(BRASS, [[24, 22], [36, 20], [41, 16], [44, 9], [45, 0.1]]);
  for (let n = 0; n < 12; n += 1) { const a = (n + 0.5) * 0.5236; bolts(b, [[f0 + Math.cos(a) * 102, y0 + Math.sin(a) * 102]], 33, 2.8); }
  b.of(BRASS).side(soft([[112, 114], [-28, 113], [-48, 101], [-80, 101], [-92, 113], [-168, 114], [-172, 100], [-170, -14], [-144, -22], [-126, 0], [-134, 32], [-102, 55], [-20, 60], [-2, 14], [112, 10]], 5), -22, 22, { b: 6 }); both(21.4, 1.4, (x0, x1) => b.of(WOOD).side(soft([[-100, 104], [-160, 104], [-160, -8], [-144, -10], [-136, 2], [-144, 38], [-104, 66], [-30, 70], [-30, 92], [-94, 92]], 4), x0, x1, { b: 0.7 })); bolts(b, [[-150, 94], [-152, 4], [-42, 81]], 22.8, 2.8);
  // The hand of wood that holds its hub.
  both(21, 16, (x0, x1) => b.of(BRASS).side(soft([[84, 92], [2, 88], [-4, 78], [-4, 24], [4, 14], [84, 14]], 4), x0, x1, { b: 3 })); both(35, 11, (x0, x1) => { b.of(WOOD).side(soft([[214, 74], [116, 78], [106, 85], [50, 85], [40, 77], [6, 77], [2, 70], [2, 24], [8, 18], [40, 18], [48, 10], [110, 10], [126, 20], [196, 22], [214, 38]], 5), x0, x1, { b: 3 }); }); both(45, 1.6, (x0, x1) => b.of(BRASS).side(soft([[200, 61], [18, 61], [12, 55], [12, 41], [18, 35], [200, 35], [206, 41], [206, 55]], 2), x0, x1, { b: 0.9 })); both(46, 1, (x0, x1) => b.of(WOOD).side(soft([[172, 55], [40, 55], [34, 48], [40, 41], [172, 41], [178, 48]], 2), x0, x1, { b: 0.5 })); bolts(b, [[190, 48], [24, 48]], 46.6, 3);
  b.of(WOOD).side(soft([[-168, 111], [-190, 108], [-190, 2], [-168, -14]], 4), -20, 20, { b: 4.5 }); ribs(b, -188.5, 6, 104, 13); b.of(BRASS).side(soft([[4, -78], [0, -94], [-14, -102], [-152, -24], [-134, 2], [-54, -50], [-36, -68]], 3), -9, 9, { b: 3 });
  // The sight stands high enough to look over the wheel.
  for (const f of [64, 104]) b.of(BRASS).side(soft([[f + 9, 106], [f + 5, 158], [f - 5, 158], [f - 9, 106]], 2), -8, 8, { b: 2 }); b.of(BRASS).side(soft([[128, 156], [122, 164], [46, 164], [40, 156]], 2), -10, 10, { b: 2 }); const eye = ringSight(b, glass, 36, 134, 163, { stuff: BRASS, ring: WOOD });
  return { grip: HIDE, guard: BRASS, muzzle: [606, 59], eye, dot: "#ffb060", fore: [330, -26] };
});

// 7: grown, not made.
const LEAVES = ["#27472a", "#3a5128", "#4a4f27"].map((color) => ({ color, rough: 0.46, metal: 0, kind: KIND.shell, wear: 0 })), MOSS = { color: "#1c3a1f", rough: 0.6, metal: 0, kind: KIND.metal, wear: 0 }, GOLD = { color: "#a88a45", rough: 0.24, metal: 1, kind: KIND.metal, wear: 0 }, SAP = GLOW("#f2b93a");
// How wide a leaf is on its way from the stalk to the tip: slender, broad, and one with teeth.
const LEAF = [(u) => Math.sin(Math.PI * u ** 0.8) ** 0.9, (u) => Math.sin(Math.PI * u ** 0.55) ** 1.1 * (1 - 0.15 * u), (u) => Math.sin(Math.PI * u ** 0.7) * (0.86 + 0.22 * (1 - ((u * 7) % 1)))];
// One leaf from f, y towards the back: `long`, `wide`, leaning by `lean`; arched over the flank at w, its edges sunk into what it lies on, its tip free. `sort`: which of the three.
const leaf = (b, f, y, long, wide, lean, w, out, sort = 0) => {
  const c = Math.cos(lean), s = Math.sin(lean); for (const side of [-1, 1]) {
    const at = (u, v) => { const along = u * long, across = v * wide * 0.56 * LEAF[sort](u) + Math.sin(u * 3) * wide * 0.12 * (sort === 1 ? -1 : 1), rib = Math.exp(-((v * 7) ** 2)), veins = Math.cos((u * 8 - Math.abs(v) * 1.7) * 6.2832); return [side * (w - 1.3 + (out + 1.9) * (1 - v * v * 0.72) * Math.sin(Math.PI * (0.08 + u * 0.8)) ** 0.6 + out * 0.7 * u * u - rib * 0.7 + veins * 0.16 * (1 - rib)), y - along * s + across * c, -(f - along * c - across * s)]; }, way = (u, v) => { const e = 0.004, k = Math.min(0.996, Math.max(0.004, u)), a = at(k - e, v), d = at(k + e, v), g = at(k, v - e), h = at(k, v + e), p = d.map((n, i) => n - a[i]), q = h.map((n, i) => n - g[i]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) || 1, turn = Math.sign(n[0] * side) || 1; return n.map((one) => (one / l) * turn); };
    b.net(LEAVES[sort], 26, 12, (i, k) => at(i / 26, k / 6 - 1), (i, k) => way(i / 26, k / 6 - 1));
  }
};
const willow = rifle(-39, -4, 3, (b, glass) => {
  b.of(GOLD).turn([[536, 9], [560, 8.4], [660, 6.4], [662, 8], [674, 8], [676, 6.6], [676, 3.6], [650, 3.6]], { y: 75, many: 32 }); bore(b, 668, 75, 3.6); for (const f of [566, 574]) b.turn([[f, 8], [f + 1, 10], [f + 4, 10], [f + 5, 8]], { y: 75, many: 32 });
  // The two boughs, with sap between them.
  coils(b, 152, 478, 15, 77, 15, { ring: WOOD, core: SAP, wide: 0.4, thick: 4 });
  b.of(WOOD).skin([[566, 8, 84, 76, 4], [500, 13, 94, 86, 6], [440, 17, 103, 90, 8], [280, 20, 108, 92, 10]].map(([f, w, t, l, k]) => sixth(f, w, t, (t + l) / 2, l, k, w - 2))).skin([[566, 8, 74, 66, 6], [480, 13, 66, 48, 10], [380, 18, 62, 33, 14], [280, 21, 62, 28, 16]].map(([f, w, t, l, k]) => sixth(f, w, t, (t + l) / 2, l, k, w * 0.5))).skin([[572, 10, 85, 65, 6], [548, 12, 88, 62, 7]].map(([f, w, t, l, k]) => sixth(f, w, t, 75, l, k, k)));
  b.of(GOLD); for (const f of [540, 480]) b.skin([[f + 5, 0], [f - 5, 0]].map(([g]) => sixth(g, f > 500 ? 13.4 : 16.4, f > 500 ? 91 : 98, 76, f > 500 ? 59 : 47, 8, 8)));
  // The green back, and the pod under it.
  b.of(MOSS).side(soft([[372, 108], [352, 123], [20, 123], [-6, 102], [20, 94], [286, 94], [350, 97]], 5), -24, 24, { b: 7 }).side(soft([[316, 62], [168, 62], [184, 28], [206, 13], [276, 12], [292, 22]], 5), -23, 23, { b: 7 });
  for (let n = 0; n < 7; n += 1) leaf(b, 376 - n * 46, 108 + (n % 2 ? 4 : -3), 74, 27, n % 2 ? 0.1 : -0.1, 23.6 + (n % 2) * 1.4, 2.4, n % 3); for (let n = 0; n < 4; n += 1) leaf(b, 312 - n * 34, 40 + (n % 2 ? 7 : -4), 66, 30, n % 2 ? 0.16 : -0.12, 22.6 + (n % 2) * 1.4, 2.4, (n + 1) % 3);
  // The knot in the middle, and the stock.
  b.of(WOOD).side(soft([[176, 62], [150, 98], [60, 104], [22, 98], [-8, 98], [-130, 94], [-130, 52], [0, 52], [-2, 30], [40, 6], [118, 4], [130, 28]], 5), -26, 26, { b: 7, holes: [soft([[-24, 80], [-112, 80], [-112, 66], [-24, 66]], 5)] }); both(25, 7, (x0, x1) => b.of(WOOD).side(soft([[152, 76], [100, 100], [78, 104], [46, 72], [38, 42], [60, 18], [112, 12], [130, 48]], 6), x0, x1, { b: 3.4 })); both(31.4, 1.4, (x0, x1) => { b.of(GOLD).side(round(88, 56, 20, 32), x0, x1, { b: 0.7, holes: [round(88, 56, 15.6, 28)] }); }); both(31.4, 0.9, (x0, x1) => b.of(SAP).side(round(88, 56, 15.6, 28), x0, x1, { b: 0 })); leaf(b, 118, 57, 62, 24, 0, 32.4, 1.4, 1); bolts(b, [[14, 84], [18, 40]], 26, 2.6);
  b.of(GOLD).side(soft([[196, -12], [170, 6], [170, 24], [116, 20], [112, 4], [146, -12]], 4), -9, 9, { b: 4 });
  b.of(MOSS).side(soft([[-122, 98], [-148, 98], [-150, -30], [-138, -36], [-124, -4]], 4), -20, 20, { b: 5 }); leaf(b, -124, 80, 24, 26, 0.5, 19.6, 2.2); leaf(b, -124, 48, 24, 26, 0.5, 19.6, 2.2, 1); leaf(b, -126, 16, 23, 24, 0.5, 19.6, 2.2, 2); b.of(WOOD).side(soft([[-146, 96], [-170, 94], [-168, -32], [-146, -34]], 4), -20, 20, { b: 4.5 }); ribs(b, -167.5, -24, 88, 13); b.of(WOOD).side(soft([[10, -80], [6, -96], [-8, -104], [-132, -20], [-128, 10], [-44, -50], [-30, -70]], 4), -9, 9, { b: 4 });
  b.of(GOLD).rail(52, 176, 121.6); const eye = tubeSight(b, glass, 62, 160, 129.6, { r: 16, stuff: WOOD, ring: GOLD });
  return { grip: WOOD, guard: GOLD, muzzle: [676, 75], eye, scope: true, fore: [240, 12] };
});
export const COURTLY = Object.freeze({ broker, wheel, willow });

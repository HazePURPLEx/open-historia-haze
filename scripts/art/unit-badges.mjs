/*! Open Historia — draws the badges of units © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Draws the badges on a war's counters and writes them to src/Game/PoliticalMap/unitIcons.js. Every shape is ours, drawn here from
// nothing: solid white on a square of 512, facing right, straight edges and plain arcs, its parts cut 20 apart so that they still part at
// the 19 pixels a badge has on the map. To change one, change it here and run it again:
//
//   npm install --no-save paper && node scripts/art/unit-badges.mjs
//
// (paper.js joins and cuts the shapes. Only this needs it, so it isn't one of the game's packages.)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import paper from "paper/dist/paper-core.js";
paper.setup(new paper.Size(512, 512));
const { Path, CompoundPath, Point } = paper;
const CUT = 20;
// --- What they are drawn with
const poly = (...pts) => new Path({ segments: pts, closed: true, insert: false });
const box = (x, y, u, v, r = 0) => new Path.Rectangle({ from: [x, y], to: [u, v], radius: r, insert: false });
const disc = (x, y, r) => new Path.Circle({ center: [x, y], radius: r, insert: false });
const oval = (x, y, rx, ry) => new Path.Ellipse({ center: [x, y], radius: [rx, ry], insert: false });
const path = (d) => new CompoundPath({ pathData: d, insert: false });
const all = (...parts) => parts.flat().reduce((a, b) => a.unite(b, { insert: false }));
const less = (shape, ...cuts) => cuts.flat().reduce((a, b) => a.subtract(b, { insert: false }), shape);
const within = (a, b) => a.intersect(b, { insert: false });
const line = (w, ...pts) => all(pts.slice(1).map((to, n) => { const a = new Point(pts[n]), b = new Point(to), v = b.subtract(a).normalize(w / 2).rotate(90); return poly(a.add(v), b.add(v), b.subtract(v), a.subtract(v)); }), pts.slice(1, -1).map(([x, y]) => disc(x, y, w / 2)));
const flip = (shape) => { const one = shape.clone({ insert: false }); one.scale(-1, 1, [256, 256]); return one; };
const both = (...parts) => all(parts.flat().flatMap((one) => [one, flip(one)]));
const turned = (shape, by, size = 1) => { shape.rotate(by, [0, 0]); shape.scale(size, [0, 0]); return shape; };
// Put in the middle of the square, its longer side `to` long.
const fit = (shape, to = 456) => { const { width, height } = shape.bounds; shape.scale(to / Math.max(width, height)); shape.position = new Point(256, 256); return shape; };

const D = {};
D.infantry = () => fit(turned(all(
  poly([0, -34], [112, -34], [112, 22], [84, 22], [22, 84], [0, 84]),
  poly([128, -42], [338, -42], [338, 30], [128, 30]), poly([146, 28], [198, 28], [178, 112], [126, 112]), poly([232, 28], [298, 28], [316, 122], [254, 134]),
  poly([354, -36], [492, -36], [492, 22], [354, 22]), box(490, -22, 610, 8), box(572, -34, 616, 20),
  box(196, -96, 330, -58), box(224, -60, 250, -40), box(284, -60, 310, -40)), -42), 470);
D.armour = () => fit(all(
  poly([88, 210], [122, 150], [312, 150], [396, 180], [396, 216], [368, 250], [108, 250]), box(172, 112, 250, 152), box(390, 182, 548, 212), box(520, 173, 556, 221),
  poly([20, 268], [430, 268], [508, 306], [492, 328], [20, 328]),
  less(poly([20, 346], [490, 346], [444, 420], [412, 438], [100, 438], [62, 420]), [112, 184, 256, 328, 400].map((x) => disc(x, 388, 21)))), 480);
D.artillery = () => {
  const gun = turned(all(box(0, -22, 380, 22), box(356, -38, 420, 38), box(-60, -46, 96, 46), box(112, 34, 262, 62)), -38); gun.translate([170, 300]);
  const legs = all(line(38, [180, 366], [40, 440]), poly([16, 404], [48, 404], [64, 470], [10, 470]), poly([258, 364], [282, 336], [418, 434], [470, 434], [470, 470], [398, 470]));
  return fit(all(less(all(gun, legs), disc(222, 372, 104)), less(disc(222, 372, 86), disc(222, 372, 54)), disc(222, 372, 26)), 470);
};
D.air = () => {
  const half = poly([500, 256], [440, 234], [372, 222], [338, 214], [196, 44], [148, 44], [186, 196], [136, 206], [78, 126], [38, 126], [58, 222], [28, 230], [28, 256]);
  const other = half.clone({ insert: false }); other.scale(1, -1, [256, 256]);
  return fit(less(all(half, other), poly([438, 256], [404, 242], [352, 242], [334, 256], [352, 270], [404, 270]), box(20, 247, 150, 265)), 470);
};
D.helicopter = () => fit(all(
  box(96, 132, 520, 156), poly([286, 154], [330, 154], [346, 192], [270, 192]),
  less(poly([232, 206], [364, 206], [400, 240], [440, 248], [500, 290], [500, 314], [462, 332], [280, 332], [212, 296], [76, 274], [52, 274], [8, 184], [50, 184], [92, 238], [212, 236]),
    line(CUT, [340, 190], [340, 266], [428, 266], [486, 306])),
  box(222, 352, 366, 390, 8), box(280, 330, 318, 356), line(22, [414, 326], [436, 366], [520, 366])), 480);
D.drone = () => {
  const at = [[112, 126], [400, 126], [112, 386], [400, 386]];
  return fit(less(all(at.map(([x, y]) => line(40, [256, 256], [x, y])), at.map(([x, y]) => less(disc(x, y, 92), disc(x, y, 60))), at.map(([x, y]) => disc(x, y, 30)),
    poly([214, 178], [298, 178], [334, 214], [334, 298], [298, 334], [214, 334], [178, 298], [178, 214])), disc(256, 256, 44)).unite(disc(256, 256, 22), { insert: false }), 470);
};
D.missile = () => fit(turned(all(
  path("M600 0C566 -26 520 -40 466 -40V40C520 40 566 26 600 0Z"), box(246, -40, 446, 40), box(40, -40, 226, 40),
  [1, -1].map((s) => all(poly([170, 38 * s], [84, 122 * s], [8, 122 * s], [40, 38 * s]), poly([420, 38 * s], [352, 88 * s], [300, 88 * s], [320, 38 * s])))), -45), 456);
D.robot = () => all(
  less(poly([206, 26], [306, 26], [352, 74], [366, 168], [318, 254], [194, 254], [146, 168], [160, 74]), poly([130, 110], [256, 142], [382, 110], [382, 145], [256, 178], [130, 145]), box(247, 206, 265, 260)),
  less(poly([170, 276], [342, 276], [366, 306], [330, 488], [182, 488], [146, 306]), poly([196, 316], [316, 316], [288, 366], [224, 366]), line(18, [180, 420], [332, 420])),
  both(poly([126, 296], [62, 304], [20, 356], [30, 408], [138, 392]), poly([32, 428], [142, 410], [160, 488], [44, 488])));
// Somebody from the chest up. `grow`: that much wider all round, to cut one out from behind another.
const bust = (x, y, s, grow = 0) => {
  const g = grow / s, one = all(path(`M0 ${-196 - g}C${56 + g} ${-196 - g} ${80 + g} ${-156} ${76 + g} ${-104}C${72 + g} ${-52} ${40 + g} ${-10 + g} 0 ${-10 + g}C${-40 - g} ${-10 + g} ${-72 - g} -52 ${-76 - g} -104C${-80 - g} -156 ${-56 - g} ${-196 - g} 0 ${-196 - g}Z`),
    poly([-44 - g, -40], [44 + g, -40], [52 + g, 34 - g], [140 + g * 0.6, 66 - g], [184 + g, 120 - g * 0.4], [196 + g, 240], [-196 - g, 240], [-184 - g, 120 - g * 0.4], [-140 - g * 0.6, 66 - g], [-52 - g, 34 - g]));
  one.scale(s, [0, 0]); one.translate([x, y]); return one;
};
D.enhanced = () => less(bust(256, 240, 1.06), [352, 414].map((y) => poly([256, y - 44], [340, y + 16], [340, y + 50], [256, y - 10], [172, y + 50], [172, y + 16])));
D.clone = () => { const front = bust(256, 316, 0.72), gap = bust(256, 316, 0.72, 20); return fit(all(front, less(bust(134, 226, 0.72), gap, box(256, 0, 512, 512)), less(bust(378, 226, 0.72), gap, box(0, 0, 256, 512))), 476); };
D.special = () => less(path("M256 24L300 52C344 74 392 82 446 82V246C446 362 366 442 256 492C146 442 66 362 66 246V82C120 82 168 74 212 52Z"),
  poly([256, 92], [286, 146], [286, 302], [226, 302], [226, 146]), poly([168, 312], [344, 312], [344, 342], [168, 342]), box(240, 340, 272, 398), disc(256, 410, 25));
D.strong = () => {
  const horn = path("M150 176C96 176 60 144 62 92C62 66 70 44 84 26C24 62 4 118 22 170C38 218 86 240 142 234Z");
  return all(both(horn), both(poly([124, 250], [56, 262], [30, 300], [92, 316], [136, 296])),
    less(poly([170, 150], [220, 124], [292, 124], [342, 150], [366, 236], [348, 316], [326, 372], [336, 432], [300, 486], [212, 486], [176, 432], [186, 372], [164, 316], [146, 236]),
      both(poly([172, 256], [230, 288], [220, 312], [178, 292])), both(poly([206, 412], [240, 424], [232, 446], [212, 440])), line(CUT, [256, 110], [256, 214]), line(18, [190, 372], [256, 388], [322, 372])));
};
D.golem = () => all(
  less(poly([208, 30], [296, 24], [328, 64], [320, 124], [282, 146], [226, 144], [188, 116], [186, 62]), poly([206, 78], [246, 90], [246, 108], [212, 100]), poly([306, 78], [266, 90], [266, 108], [300, 100])),
  poly([162, 84], [172, 138], [130, 214], [52, 226], [28, 162], [72, 100]), poly([350, 82], [430, 94], [484, 156], [466, 228], [384, 214], [340, 138]),
  poly([190, 142], [222, 164], [248, 166], [240, 286], [168, 274], [146, 222]), poly([268, 166], [290, 164], [324, 142], [368, 222], [340, 278], [262, 286]),
  poly([44, 246], [118, 236], [126, 330], [108, 398], [36, 398], [18, 334]), poly([394, 236], [468, 248], [494, 334], [474, 398], [402, 398], [386, 330]),
  poly([172, 296], [254, 308], [340, 298], [330, 354], [256, 368], [180, 352]),
  poly([172, 370], [244, 386], [236, 488], [138, 488], [144, 424]), poly([268, 386], [342, 372], [370, 426], [374, 488], [276, 488]));
D.mask = () => all(
  less(path("M256 28C356 28 424 88 424 184C424 262 396 330 350 382L300 420H212L162 382C116 330 88 262 88 184C88 88 156 28 256 28Z"),
    both(path("M224 176C224 224 200 248 166 248C134 248 116 222 116 186C116 156 134 142 164 142H200C216 142 224 156 224 176Z")), disc(256, 378, 98)),
  less(disc(256, 392, 78), box(204, 356, 308, 374), box(204, 392, 308, 410), box(218, 428, 294, 442)),
  both(poly([72, 110], [36, 92], [36, 136], [70, 152]), poly([76, 262], [40, 284], [54, 322], [94, 304])));
D.cyborg = () => {
  const head = path("M256 24C356 24 416 92 416 188C416 236 408 262 398 300L372 404L306 488H206L140 404L114 300C104 262 96 236 96 188C96 92 156 24 256 24Z"), right = box(266, 0, 512, 512), left = box(0, 0, 246, 512);
  return all(less(within(head, left), path("M136 236C160 204 202 204 228 236C202 256 160 256 136 236Z"), box(186, 388, 250, 408)),
    less(within(head, right), disc(336, 224, 60), line(CUT, [336, 180], [336, 104], [262, 104]), line(CUT, [262, 326], [420, 326]), box(262, 388, 326, 408), line(CUT, [346, 336], [346, 420], [310, 500])), disc(336, 224, 30));
};
D.helmet = () => {
  const face = path("M396 230L408 296L436 338L410 352L412 372L398 384L400 402L388 434C380 450 352 452 318 442L306 492H138V340L130 236Z");
  const shell = path("M60 300C30 146 118 36 256 36C378 36 438 116 448 216L488 236V262H372L340 284L322 336H214L190 312L170 344H94Z"), wider = path("M60 300C30 146 118 36 256 36C378 36 438 116 448 216L488 236V282H380L358 298L338 356H204L188 342L178 364H78Z");
  return all(less(shell, less(line(CUT, [40, 210], [326, 210], [350, 224], [500, 224]), box(0, 0, 100, 512))), less(face, wider));
};
D.turret = () => fit(all(
  less(poly([112, 96], [290, 96], [330, 130], [330, 244], [290, 268], [112, 268], [84, 240], [84, 124]), disc(270, 182, 34)), disc(270, 182, 14),
  box(346, 128, 500, 158), box(346, 206, 500, 236), box(476, 118, 508, 168), box(476, 196, 508, 246), box(130, 48, 216, 80), box(20, 140, 68, 224),
  box(160, 286, 256, 322), less(poly([150, 340], [266, 340], [388, 470], [28, 470]), poly([208, 392], [258, 476], [158, 476]))), 470);
D.wolf = () => {
  const half = poly([256, 136], [208, 122], [140, 20], [108, 104], [104, 178], [40, 262], [88, 272], [62, 344], [118, 344], [126, 400], [182, 408], [212, 468], [256, 492]);
  return less(both(half), both(poly([134, 232], [226, 274], [212, 298], [160, 284]), poly([146, 82], [184, 142], [146, 168], [136, 128]), line(18, [204, 330], [212, 392], [256, 440]), disc(256, 440, 9)));
};
D.lightning = () => fit(poly([318, 20], [104, 286], [232, 286], [172, 492], [408, 206], [278, 206], [368, 20]), 470);

const n = (v) => Number(v.toFixed(1));
const out = {};
for (const [key, make] of Object.entries(D)) {
  const shape = make(); shape.reorient?.(true, true);   // holes run the other way, so they are holes under either fill rule
  out[key] = shape.pathData.replace(/-?\d*\.\d+(e-?\d+)?/g, (v) => String(n(Number(v))));
}
const FILE = process.argv[2] || fileURLToPath(new URL("../../src/Game/PoliticalMap/unitIcons.js", import.meta.url));
const was = readFileSync(FILE, "utf8"), head = was.slice(0, was.indexOf("export const UNIT_ICONS"));
writeFileSync(FILE, `${head}export const UNIT_ICONS = Object.freeze({\n${Object.entries(out).map(([key, d]) => `  ${key}: "${d}",`).join("\n")}\n});\n`);

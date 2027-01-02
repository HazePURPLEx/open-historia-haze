/*! Open Historia — the weapons somebody can carry, as they look in the hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Our own makes, after no real maker's: millimetres, 0 where the web of the thumb lies on the grip, the muzzle forwards. What moves is a part of its own.
import { Group, Mesh } from "three";
import { BLADES, PLAIN_SWORD } from "./blades.js";
import { CUTTER } from "./cutter.js";
import { SCANNER } from "./scanner.js";
import { EDGES } from "./edges.js";
import { builder, KIND, oblong, soft } from "./kit.js";
import { LASER } from "./laser.js";
import { LAUNCHER } from "./launcher.js";
import { madeArm, madeNow } from "./made.js";
import { BREAKER } from "./breaker.js";
import { NUKE } from "./nuke.js";
import { bore, dotSight, GLOW, gripOf, guardOf, screws, triggerOf } from "./pieces.js";
import { PLAIN } from "./rifles/plain.js";
import { AZURE } from "./rifles/azure.js";
import { CHARGED } from "./rifles/charged.js";
import { COURTLY } from "./rifles/court.js";
import { IRONS } from "./rifles/iron.js";
import { MIXED } from "./rifles/mixed.js";
import { MOON } from "./rifles/moon.js";
import { NIGHTLY } from "./rifles/night.js";
import { ROSE } from "./rifles/rose.js";
import { STRANGE } from "./rifles/strange.js";

const PISTOL = () => {
  const b = builder(), slide = builder(), mag = builder(), lean = 0.3;
  b.of("polymer").side(soft([[139, 9], [139, -5], [120, -7], [64, -7], [62, -29], [55, -36], [20, -35.5], [8, -30], [2, -24], [-34, -18], [-44, -4], [-50, 4], [-46, 9]], 4), -12.4, 12.4, { b: 1.8, holes: [soft([[57, -10], [55.5, -26], [51, -31], [21, -30.6], [12, -25], [13, -10]], 5)] });
  b.side(soft([[6, -8], [2, -32], [-18, -99], [-22, -106], [-64, -104], [-66, -98], [-47, -44], [-40, -20], [-45, -4]], 7), -14.6, 14.6, { b: 5 }); b.of("grip").side(soft([[-1, -36], [-18, -94], [-58, -92], [-43, -44], [-37, -30]], 5), -15.8, 15.8, { b: 2.4 });
  b.of("dark"); for (const f of [84, 98, 112, 126]) b.block(-10.5, 10.5, -8.6, -6, f, f + 6, 0.6);
  b.of("black").side(soft([[20, 4], [2, 6], [-12, 6], [-12, 2], [2, 1]], 1.5), -14.6, -12, { b: 0.6 }); b.side(soft([[40, 5], [58, 5], [58, 2], [40, 2]], 1.2), -13.8, 13.8, { b: 0.6 });
  slide.of("black").along(soft([[-12.8, 9], [12.8, 9], [13, 27], [9.4, 34.5], [-9.4, 34.5], [-13, 27]], 1.6), -38, 151, { b: 1.4, holes: [Array.from({ length: 18 }, (_, n) => [Math.cos((n / 18) * 6.2832) * 7.4, 22.5 + Math.sin((n / 18) * 6.2832) * 7.4])] });
  slide.of("dark"); for (let n = 0; n < 8; n += 1) { const f = -33 + n * 4.6; for (const s of [-1, 1]) slide.side([[f, 11], [f + 2.2, 11], [f + 6, 28], [f + 3.8, 28]], s > 0 ? 12.6 : -13.9, s > 0 ? 13.9 : -12.6, { b: 0.45 }); } for (let n = 0; n < 5; n += 1) { const f = 116 + n * 4.6; for (const s of [-1, 1]) slide.side([[f, 11], [f + 2.2, 11], [f + 6, 28], [f + 3.8, 28]], s > 0 ? 12.6 : -13.9, s > 0 ? 13.9 : -12.6, { b: 0.45 }); }
  slide.of("steel").along(soft([[2, 19], [13.4, 19], [13.4, 27.4], [9.8, 34.9], [0, 34.9], [0, 26]], 0.8), 38, 74, { b: 0.5 }); slide.of("dark").side(soft([[31, 21], [38, 21], [38, 25], [31, 25]], 1), 12.4, 14, { b: 0.4 });
  slide.of("dark").side(soft([[139, 34], [149, 34], [147, 40], [142, 40]], 0.6), -1.8, 1.8, { b: 0.4 }); for (const s of [-1, 1]) slide.side(soft([[-34, 34], [-20, 34], [-22, 40], [-33, 40.5]], 0.6), s > 0 ? 1.9 : -9, s > 0 ? 9 : -1.9, { b: 0.5 });
  slide.of(GLOW("#9fe6a0")).turn([[141.6, 0.1], [141.6, 0.9]], { y: 38, many: 10 }); for (const s of [-1, 1]) slide.turn([[-33.4, 0.1], [-33.4, 1]], { x: s * 5.2, y: 37.6, many: 10 });
  b.of("steel").turn([[70, 7], [153, 7], [154, 6.4], [154, 4.7], [120, 4.7]], { y: 22.5 }); bore(b, 153, 22.5, 4.8);
  mag.of("black").side([[-4, -30], [-22, -100], [-56, -100], [-36, -30]], -11, 11, { b: 1 }); mag.of("polymer").side(soft([[-13, -104], [-15, -112], [-66, -112], [-68, -104]], 3), -15.4, 15.4, { b: 2 }); mag.of("brass").turn([[-26, 0.1], [-26, 4.9], [-8, 4.9], [-2, 3], [0, 0.4]], { y: -26, many: 14 });
  return { body: b, parts: { slide, mag, trigger: triggerOf(-3) }, muzzle: [156, 22.5], sight: [40, -150], eject: [14, 28, 56], down: [-lean, -1], hold: "both", fore: [0, 0] };
};
const SHOTGUN = () => {
  const b = builder(), pump = builder(), bolt = builder(), Y = 44, T = 16;
  b.of("black").side(soft([[158, 58], [158, 2], [70, 0], [-4, 0], [-44, 8], [-52, 40], [-40, 60]], 5), -18, 18, { b: 3.4 }); b.of("bore").side(soft([[62, 32], [128, 32], [128, 50], [62, 50]], 3), 17.4, 18.4, { b: 0 }); bolt.of("steel").side(soft([[60, 33], [127, 33], [127, 49], [60, 49]], 2), 16.6, 18.9, { b: 0.7 }); bolt.of("dark").block(18, 30, 36, 44, 64, 76, 1.8);
  b.of("dark").side(soft([[56, -1.5], [138, -1.5], [138, 4], [56, 4]], 2), -11, 11, { b: 0.8 }); screws(b, [[26, 14], [-10, 14], [146, 14]], 18);
  b.of("black").turn([[150, 12.4], [156, 12.4], [156, 11.2], [470, 10.6], [566, 10.6], [567.4, 9.9], [567.4, 8.9], [540, 8.9]], { y: Y }); bore(b, 566, Y, 9);
  b.turn([[150, 13.4], [476, 13.4], [478, 15.4], [500, 15.4], [503, 13], [503, 0.1]], { y: T }); b.along(soft([[-6, T + 8], [6, T + 8], [6, Y - 6], [-6, Y - 6]], 1), 478, 494, { b: 0.8 });
  b.of("dark").along([[-3.4, Y + 10], [3.4, Y + 10], [2, Y + 16], [-2, Y + 16]], 545, 558, { b: 0.4 }); b.side(soft([[545, Y + 15], [559, Y + 15], [554, Y + 25], [548, Y + 25]], 0.8), -1.7, 1.7, { b: 0.4 }); b.of(GLOW("#e8641e")).turn([[547.4, 0.1], [547.4, 1.4]], { y: Y + 22, many: 10 });
  b.of("black").rail(-24, 150, 57); b.of("dark").along(soft([[-11, 64], [11, 64], [11, 70], [8, 78], [-8, 78], [-11, 70]], 2), -14, 4, { b: 1, holes: [soft([[-5, 69], [5, 69], [5, 75], [-5, 75]], 2.4)] });
  gripOf(b, 4); guardOf(b, 3); b.of("polymer").side(soft([[-38, 46], [-44, 6], [-58, -4], [-120, -14], [-300, -78], [-306, -72], [-306, 40], [-298, 46]], 9), -17, 17, { b: 7, holes: [soft([[-100, 10], [-130, -2], [-230, -36], [-240, -28], [-240, 14], [-230, 20]], 8)] }); b.of("rubber").side(soft([[-302, 48], [-304, -82], [-326, -84], [-328, 44], [-322, 49]], 6), -19, 19, { b: 5 });
  b.of("polymer").side(soft([[40, 12], [140, 12], [140, 26], [40, 26]], 3), -23, -17.6, { b: 1.2 }); for (let n = 0; n < 5; n += 1) { const f = 50 + n * 20; const up = ([x, y, z]) => [x - 28, -z * 1, -(f + y)]; b.moved(up, (c) => { c.of("brass").turn([[-4, 0.1], [-4, 11], [-2, 11], [-1.4, 10.2], [8, 10.2]], { many: 18 }); c.of("red").turn([[8, 10.2], [50, 10.2], [54, 8.4], [54.4, 0.1]], { many: 18 }); }); }
  pump.of("polymer").turn([[222, 14], [222, 21], [225, 23.4], [372, 23.4], [376, 21], [376, 14]], { y: T, many: 32 }); for (let n = 0; n < 11; n += 1) pump.of("rubber").turn([[232 + n * 12.4, 23], [233.4 + n * 12.4, 25.4], [239 + n * 12.4, 25.4], [240.4 + n * 12.4, 23]], { y: T, many: 32 }); pump.of("dark").block(-15.6, -13, T - 3, T + 4, 150, 226, 0.6).block(13, 15.6, T - 3, T + 4, 150, 226, 0.6);
  return { body: b, parts: { pump, bolt, trigger: triggerOf(3) }, muzzle: [568, Y], sight: [72, -8], eject: [20, 42, 95], hold: "under", fore: [292, T - 24], port: [96, -6] };
};
const RIFLE = () => {
  const b = builder(), mag = builder(), bolt = builder(), glass = [], Y = 42;
  b.of("black").side(soft([[172, 60], [172, 24], [150, 22], [-40, 22], [-46, 30], [-46, 54], [-38, 60]], 3), -15.5, 15.5, { b: 2.6 }); b.side(soft([[158, 25], [158, -28], [152, -34], [84, -36], [78, -30], [72, 2], [-2, 2], [-40, 6], [-48, 14], [-48, 25]], 4), -14, 14, { b: 2.4 });
  b.of("bore").side(soft([[88, 36], [148, 36], [148, 50], [88, 50]], 2), 15, 15.9, { b: 0 }); bolt.of("steel").side(soft([[86, 37], [147, 37], [147, 49], [86, 49]], 2), 14.6, 16.2, { b: 0.6 }); b.of("black").side(soft([[150, 34], [162, 40], [162, 52], [150, 54]], 2), 13, 20, { b: 1.6 });
  b.of("dark").side(soft([[4, 12], [22, 12], [22, 17], [4, 17]], 2), -17, -13, { b: 0.8 }); b.side(soft([[86, 2], [100, 2], [100, 14], [86, 14]], 3), 13, 16.6, { b: 1 }); screws(b, [[-28, 14], [44, 12]], 14, 3.2); screws(b, [[148, 14]], 14, 3.2); b.side(soft([[-46, 56], [-60, 56], [-60, 62], [-44, 63]], 1.5), -16, 16, { b: 1.2 });
  b.of("black").rail(-36, 470, 59.5);
  b.of("slate").along(soft([[-15, 62], [15, 62], [23, 52], [23, 30], [14, 20], [-14, 20], [-23, 30], [-23, 52]], 2.5), 174, 470, { b: 1.6, holes: [Array.from({ length: 16 }, (_, n) => [Math.cos((n / 16) * 6.2832) * 17, Y + Math.sin((n / 16) * 6.2832) * 17])] });
  b.of("bore"); for (let n = 0; n < 6; n += 1) for (const s of [-1, 1]) { const f = 192 + n * 46; b.side(soft([[f, 36], [f + 32, 36], [f + 32, 46], [f, 46]], 4.8), s > 0 ? 22.4 : -23.3, s > 0 ? 23.3 : -22.4, { b: 0 }); } for (let n = 0; n < 6; n += 1) b.top(soft([[-5, 192 + n * 46], [5, 192 + n * 46], [5, 224 + n * 46], [-5, 224 + n * 46]], 4.8), 19.7, 20.6, { b: 0 });
  b.of("black").turn([[440, 9], [500, 9], [500, 7.6], [560, 7.6], [561, 10.6], [566, 11], [606, 11], [609, 9.6], [609, 6], [575, 6]], { y: Y }); bore(b, 600, Y, 6); b.of("bore"); for (let n = 0; n < 6; n += 1) { const a = (n / 6) * 6.2832; b.moved(([x, y, z]) => [Math.cos(a) * x - Math.sin(a) * y, Y + Math.sin(a) * x + Math.cos(a) * y, z], (c) => c.block(-1.6, 1.6, 9.8, 11.2, 574, 600, 0)); }
  b.of("black").turn([[-210, 0.1], [-210, 14.6], [-207, 15.6], [-46, 15.6]], { y: 38 }); b.of("dark").turn([[-60, 17.5], [-50, 17.5]], { y: 38 }); b.of("polymer").side(soft([[-92, 58], [-90, 20], [-120, 16], [-220, -52], [-262, -62], [-268, -56], [-268, 56], [-258, 61]], 7), -18, 18, { b: 6, holes: [soft([[-150, 14], [-216, -32], [-240, -34], [-240, 14]], 6)] }); b.of("rubber").side(soft([[-265, 62], [-265, -66], [-280, -66], [-282, 56], [-277, 62]], 5), -19, 19, { b: 4 });
  gripOf(b, 6); guardOf(b, 2);
  mag.of("polymer").side(soft([[92, -20], [148, -20], [152, -70], [164, -120], [184, -176], [178, -184], [126, -196], [120, -190], [102, -130], [94, -76]], 5), -11.4, 11.4, { b: 2.4 }); mag.side(soft([[120, -188], [184, -174], [186, -184], [122, -199]], 3), -13.4, 13.4, { b: 1.6 }); for (let n = 0; n < 4; n += 1) mag.side([[104 + n * 5.6, -92 - n * 24], [152 + n * 7.4, -80 - n * 24], [153.4 + n * 7.4, -85 - n * 24], [105.4 + n * 5.6, -97 - n * 24]], -12.6, 12.6, { b: 0.7 });
  const mid = dotSight(b, glass, 62, 67.5); b.of("dark").side(soft([[432, 67], [462, 67], [460, 74], [436, 74]], 2), -9, 9, { b: 1 }).side(soft([[-34, 67], [-6, 67], [-8, 74], [-30, 74]], 2), -9, 9, { b: 1 });
  return { body: b, parts: { mag, bolt, trigger: triggerOf(4) }, glass, muzzle: [610, Y], sight: [mid, -52], dot: "#ff2a1c", eject: [17, 43, 118], down: [0.12, -1], hold: "under", fore: [318, 20] };
};
const LONG = () => {
  const b = builder(), mag = builder(), bolt = builder(), Y = 42, S = 98;
  b.of("tan").side(soft([[360, 30], [356, 6], [330, 0], [170, -4], [160, -14], [92, -14], [84, 0], [-4, 0], [-44, 6], [-56, 14], [-56, 34], [-40, 38], [340, 38]], 6), -21, 21, { b: 5 }); b.of("dark"); for (let n = 0; n < 5; n += 1) for (const s of [-1, 1]) b.side(soft([[196 + n * 31, 12], [218 + n * 31, 12], [218 + n * 31, 24], [196 + n * 31, 24]], 5), s > 0 ? 20.4 : -21.5, s > 0 ? 21.5 : -20.4, { b: 0.3 });
  b.of("black").turn([[-52, 0.1], [-52, 17], [-50, 18.4], [168, 18.4], [172, 16.4], [250, 14.6], [640, 11.4]], { y: Y, many: 32 }); b.of("dark"); for (let n = 0; n < 6; n += 1) { const a = (n / 6) * 6.2832 + 0.3; b.moved(([x, y, z]) => [Math.cos(a) * x - Math.sin(a) * y, Y + Math.sin(a) * x + Math.cos(a) * y, z], (c) => c.block(-2.4, 2.4, 9.6, 12.9, 280, 610, 0.8)); }
  b.of("black").along(soft([[-13, Y - 13], [13, Y - 13], [16, Y], [13, Y + 13], [-13, Y + 13], [-16, Y]], 3), 640, 716, { b: 2 }); b.of("bore"); for (let n = 0; n < 3; n += 1) for (const s of [-1, 1]) b.side(soft([[652 + n * 20, Y - 8], [664 + n * 20, Y - 8], [660 + n * 20, Y + 8], [648 + n * 20, Y + 8]], 2), s > 0 ? 13 : -16.4, s > 0 ? 16.4 : -13, { b: 0 }); bore(b, 717, Y, 5.4);
  b.of("bore").side(soft([[40, 36], [120, 36], [120, 54], [40, 54]], 3), 14, 18.2, { b: 0 }); bolt.of("steel").turn([[-74, 0.1], [-74, 10], [-70, 11.6], [-52, 11.6], [-50, 9.4], [118, 9.4]], { y: Y, x: 6, many: 24 });
  bolt.moved(([x, y, z]) => [8 + x * 0.82 + y * 0.57, Y + y * 0.82 - x * 0.57, z], (c) => { c.of("steel").side(soft([[-46, -5], [-34, -5], [-34, 5], [-46, 5]], 3), 8, 46, { b: 1.5 }); c.of("polymer").top(Array.from({ length: 14 }, (_, n) => [52 + Math.cos(n * 0.4488) * 10, -40 + Math.sin(n * 0.4488) * 10]), -10, 10, { b: 5 }); });
  b.of("black").rail(-44, 160, 59); for (const f of [6, 118]) { b.of("dark").along(soft([[-13, 66], [13, 66], [13, 74], [21, S - 6], [21, S + 6], [13, S + 20], [-13, S + 20], [-21, S + 6], [-21, S - 6], [-13, 74]], 4), f, f + 20, { b: 1.4 }); screws(b, [[f + 10, S + 14]], 13.4, 2.4); }
  b.of("black").turn([[-86, 19.6], [-84, 22.6], [-46, 22.6], [-40, 20.6], [-22, 17.4], [168, 17.4], [206, 28], [214, 30], [262, 30], [264, 29], [264, 26.6], [236, 26.6]], { y: S, many: 40 }); b.of("rubber").turn([[-88, 19.6], [-88, 23.4], [-78, 23.4], [-78, 22]], { y: S, many: 40 }); b.of("glass").turn([[-82, 0.1], [-82, 20.8]], { y: S, many: 32 }).turn([[246, 26.8], [250, 0.1]], { y: S, many: 32 });
  b.of("dark"); for (const [x, y, z] of [[0, 1, 0], [1, 0, 0]]) b.moved(([u, v, w]) => [x ? 17 - w : u, y ? S + 17 - w : S + v, y ? -(72 + v) : -(72 + u)], (c) => c.turn([[-2, 13], [9, 13], [10, 12], [20, 12], [22, 10.6], [22, 0.1]], { many: 26 }));
  gripOf(b, 4, "tan"); guardOf(b, 0, "tan"); b.of("tan").side(soft([[-50, 36], [-54, 10], [-80, 2], [-240, -20], [-262, -64], [-322, -70], [-328, 40], [-318, 48], [-190, 48], [-176, 36]], 8), -17, 17, { b: 6, holes: [soft([[-96, 24], [-110, 12], [-232, -6], [-244, 6], [-240, 26], [-196, 30], [-180, 24]], 7)] }); b.of("polymer").side(soft([[-184, 48], [-300, 48], [-300, 66], [-290, 70], [-200, 70], [-188, 62]], 7), -15, 15, { b: 6 }); b.of("rubber").side(soft([[-324, 52], [-324, -76], [-346, -78], [-348, 46], [-342, 53]], 6), -19, 19, { b: 5 }); b.of("steel").turn([[-296, 3], [-296, 9], [-290, 9], [-290, 3]], { y: 46, x: 0, many: 18 });
  mag.of("black").side(soft([[92, 0], [158, 0], [156, -52], [94, -58]], 4), -13, 13, { b: 2 }); mag.of("polymer").side(soft([[90, -54], [160, -48], [160, -58], [90, -65]], 3), -15, 15, { b: 2 });
  b.of("black"); for (const s of [-1, 1]) { b.moved(([x, y, z]) => [x + s * 15, y - 8, z], (c) => c.turn([[300, 0.1], [300, 6], [336, 6], [338, 4.6], [470, 4.6], [474, 7.4], [492, 7.4], [494, 0.1]], { many: 16 })); } b.block(-22, 22, -14, 2, 292, 318, 3);
  return { body: b, parts: { mag, bolt, trigger: triggerOf(2) }, muzzle: [718, Y], sight: [S, 0], scope: true, eject: [20, 48, 80], down: [0, -1], hold: "under", fore: [236, -4] };
};
const COIL = () => {
  const b = builder(), mag = builder(), glass = [], Y = 42;
  b.of("slate").side(soft([[196, 62], [206, 48], [206, 26], [150, 4], [-30, 4], [-46, 10], [-220, -20], [-250, -56], [-296, -60], [-304, -50], [-304, 52], [-290, 64], [-60, 66]], 7), -19, 19, { b: 5 }); b.of("white").side(soft([[188, 56], [196, 46], [194, 30], [146, 12], [-24, 12], [-50, 18], [-206, -6], [-216, 6], [-214, 50], [-204, 57]], 6), -23, 23, { b: 3.4 });
  b.of("dark").side(soft([[120, 48], [176, 48], [180, 40], [176, 24], [120, 18]], 3), -24, 24, { b: 1 }); b.of(GLOW("#7fc4ff")); for (let n = 0; n < 5; n += 1) b.side(soft([[126 + n * 10.6, 26], [131 + n * 10.6, 26], [131 + n * 10.6, 44], [126 + n * 10.6, 44]], 1.6), -24.6, 24.6, { b: 0.4 });
  b.of("dark"); for (let n = 0; n < 6; n += 1) b.side(soft([[-190 + n * 14, 12], [-182 + n * 14, 12], [-174 + n * 14, 42], [-182 + n * 14, 42]], 2), -24, 24, { b: 0.7 }); screws(b, [[-30, 26], [96, 26], [-108, 20], [96, 50]], 23, 3.4);
  // The barrel: rings of copper wire between two long bars, open to the air so that it stays cool.
  b.of("slate").along(soft([[-20, Y + 14], [20, Y + 14], [20, Y + 23], [-20, Y + 23]], 3), 190, 590, { b: 2 }); b.along(soft([[-20, Y - 24], [20, Y - 24], [20, Y - 14], [-20, Y - 14]], 3), 190, 560, { b: 2 }); b.of("steel").turn([[180, 6.6], [612, 6.6], [612, 4.4], [580, 4.4]], { y: Y }); bore(b, 611, Y, 4.4);
  for (let n = 0; n < 9; n += 1) { const f = 214 + n * 42; b.of("copper").turn([[f, 7], [f, 14.4], [f + 1.4, 15.6], [f + 20.6, 15.6], [f + 22, 14.4], [f + 22, 7]], { y: Y, many: 32 }); b.of("dark"); for (const g of [f - 2.6, f + 22]) b.turn([[g, 7], [g, 17.6], [g + 2.6, 17.6], [g + 2.6, 7]], { y: Y, many: 32 }); for (let k = 1; k < 7; k += 1) b.of("copper").turn([[f + k * 3 - 0.2, 15.4], [f + k * 3 + 0.7, 16.3], [f + k * 3 + 1.6, 15.4]], { y: Y, many: 32 }); b.of(GLOW("#7fc4ff")).turn([[f + 28, 7], [f + 28, 8.6], [f + 34, 8.6], [f + 34, 7]], { y: Y, many: 24 }); }
  b.of("slate").along(soft([[-20, Y - 24], [20, Y - 24], [22, Y], [20, Y + 23], [-20, Y + 23], [-22, Y]], 5), 588, 606, { b: 2.4, holes: [Array.from({ length: 18 }, (_, n) => [Math.cos((n / 18) * 6.2832) * 10, Y + Math.sin((n / 18) * 6.2832) * 10])] });
  b.of("polymer").along(soft([[-23, 20], [-23, 2], [-14, -8], [14, -8], [23, 2], [23, 20]], 5), 262, 420, { b: 3 }); b.of("grip").along(soft([[-23.8, 14], [-23.8, 2], [-14.4, -8.8], [14.4, -8.8], [23.8, 2], [23.8, 14]], 5), 276, 406, { b: 2 });
  b.of("black").rail(-20, 190, 63); gripOf(b, 6); guardOf(b, 4, "slate"); b.of("rubber").side(soft([[-300, 60], [-300, -62], [-316, -62], [-318, 54], [-312, 61]], 5), -20, 20, { b: 5 });
  mag.of("slate").side(soft([[78, 8], [142, 8], [142, -52], [134, -60], [84, -60], [78, -54]], 5), -15, 15, { b: 3 }); mag.of("white").side(soft([[84, -10], [136, -10], [136, -48], [130, -54], [88, -54], [84, -50]], 4), -16.4, 16.4, { b: 1.4 }); mag.of(GLOW("#7fc4ff")).side(soft([[92, -20], [128, -20], [128, -24], [92, -24]], 1.6), -17, 17, { b: 0.4 });
  const mid = dotSight(b, glass, 56, 71, "slate");
  return { body: b, parts: { mag, trigger: triggerOf(6) }, glass, muzzle: [613, Y], sight: [mid, -52], dot: "#8fd0ff", eject: null, down: [0, -1], hold: "under", fore: [334, -8] };
};
const BEAM = () => {
  const b = builder(), pack = builder(), glass = [], Y = 40;
  b.of("white").side(soft([[258, 62], [280, 50], [282, 28], [262, 12], [150, 2], [-30, 2], [-52, 10], [-150, -8], [-214, -52], [-246, -54], [-254, -46], [-254, 50], [-240, 62], [-40, 66]], 9), -22, 22, { b: 7 }); b.of("slate").side(soft([[262, 34], [262, 18], [150, 8], [-26, 8], [-52, 16], [-160, -4], [-206, -34], [-222, -30], [-222, 20], [-206, 32]], 7), -23.4, 23.4, { b: 1.6 });
  b.of("bore").side(soft([[-190, 22], [-70, 28], [-74, 18], [-160, 6], [-190, -10]], 4), -24, 24, { b: 0 }); screws(b, [[238, 24], [-40, 24], [130, 20]], 23.4, 3.2);
  // Fins that carry the heat away; the hotter it is, the more they glow (`glow`).
  for (let n = 0; n < 12; n += 1) b.of(n % 2 ? "grey" : "dark").turn([[284 + n * 11, 12], [284 + n * 11, 25 - n * 0.25], [285 + n * 11, 26 - n * 0.25], [288.6 + n * 11, 26 - n * 0.25], [289.6 + n * 11, 25 - n * 0.25], [289.6 + n * 11, 12]], { y: Y, many: 36 }); b.of(GLOW("#ff5a24")).turn([[282, 14.5], [418, 14.5]], { y: Y, many: 30 });
  b.of("slate").turn([[414, 14], [414, 24], [417, 26.4], [452, 26.4], [458, 24], [458, 20.4], [440, 19]], { y: Y, many: 40 }); b.of("copper").turn([[446, 20], [449, 19.6], [449, 17.4], [444, 17.4]], { y: Y, many: 40 }); b.of("glass").turn([[438, 0.1], [440.6, 8], [443, 17.6]].reverse().map(([f, r]) => [f, r]), { y: Y, many: 36 });
  b.of("slate").along(soft([[-15, -10], [15, -10], [19, 4], [19, 12], [-19, 12], [-19, 4]], 5), 150, 300, { b: 3 }); b.of("grip").along(soft([[-15.6, -10.8], [15.6, -10.8], [19.8, 4], [19.8, 8], [-19.8, 8], [-19.8, 4]], 5), 164, 288, { b: 2 });
  b.of("black").rail(-24, 220, 63); gripOf(b, 4, "slate"); guardOf(b, 2, "slate"); b.of("rubber").side(soft([[-250, 58], [-250, -56], [-266, -56], [-268, 52], [-262, 59]], 5), -20, 20, { b: 5 });
  pack.of("slate").side(soft([[-200, 6], [-90, 18], [-88, -14], [-104, -34], [-196, -52], [-206, -44]], 6), -17, 17, { b: 3 }); pack.of(GLOW("#ff5a24")).side(soft([[-184, -8], [-112, 2], [-112, -3], [-184, -14]], 1.8), -17.8, 17.8, { b: 0.4 });
  const mid = dotSight(b, glass, 60, 71, "slate");
  return { body: b, parts: { trigger: triggerOf(4), pack }, glass, muzzle: [459, Y], sight: [mid, -52], dot: "#ff5a24", eject: null, down: null, hold: "under", fore: [222, -11] };
};
const MAKERS = Object.freeze({ pistol: PISTOL, shotgun: SHOTGUN, rifle: RIFLE, long: LONG, coil: COIL, beam: BEAM, launcher: LAUNCHER, nuke: NUKE, blade: PLAIN_SWORD });
// Those there is only one of (runtime/carriedArms.js UNIQUE).
const ALONE = Object.freeze({ breaker: BREAKER });
// What he holds that is no weapon.
const TOOLS = Object.freeze({ cutter: CUTTER, scanner: SCANNER });
// The looks that are built here, like our own makes, and not read from a file.
const BUILT = Object.freeze({ ...PLAIN, ...STRANGE, ...IRONS, ...COURTLY, ...NIGHTLY, ...AZURE, ...CHARGED, ...MIXED, ...ROSE, ...MOON, ...BLADES, ...EDGES, laser: LASER });
export const isBuilt = (look) => Object.hasOwn(BUILT, look ?? "");
export const ARM_KINDS = Object.freeze(Object.keys(MAKERS));

/** One weapon: { group, parts, muzzle, sight, … }, in metres; `stuff` is createArmStuff's, `pane` what the glass of its sight is made of; `look`: one of the ready-made ones (made.js), where it has been fetched. */
export const createArm = (kind, { stuff, pane = null, look = "" }) => {
  const ready = Boolean(look && madeNow(look)), made = ready ? madeArm(look, stuff) : (isBuilt(look) ? BUILT[look] : MAKERS[kind] || ALONE[kind] || TOOLS[kind])(), group = new Group(), parts = ready ? made.parts : {}, own = ready ? made.own : []; const add = (from) => { const shape = from.done(), mesh = new Mesh(shape, stuff); own.push(shape); mesh.castShadow = false; mesh.receiveShadow = true; mesh.frustumCulled = false; return mesh; };
  if (ready) group.add(...made.still, ...Object.values(parts)); else group.add(add(made.body)); if (!ready) for (const [name, from] of Object.entries(made.parts)) { parts[name] = add(from); group.add(parts[name]); }
  // (What hangs from it turns round where it hangs, and what leans aside round its foot: [f, y].)
  for (const [name, spot] of [["chain", made.hangs], ["aside", made.leans], ["wheel", made.turns], ["star", made.grows], ["up", made.folds]]) if (spot) { const [f, y] = spot.map((v) => v / 1000); parts[name].geometry.translate(0, -y, f); parts[name].position.set(0, y, -f); }
  if (pane) for (const [f, y, w, h, r = 3] of made.glass || []) { const b = builder(); b.of("glass").along(soft(oblong(-w, w, y - h, y + h), r, r > 3 ? 9 : 3), f, f + 0.4, { b: 0 }); const shape = b.done(), mesh = new Mesh(shape, pane); own.push(shape); mesh.frustumCulled = false; mesh.renderOrder = 8; (ready ? parts.slide : group).add(mesh); parts.pane = mesh; }
  const m = (p) => p && p.map((v) => v / 1000), [mf, my] = made.muzzle, [sy, sf] = made.sight, [ff, fy] = made.fore;
  const lamps = [...(made.lamps || []), ...own.flatMap((one) => one.userData?.lamps || [])];
  return { kind, look: ready || isBuilt(look) ? look : "", lamps, rounds: made.rounds || null, shines: made.shines || null, group, parts, muzzle: { x: 0, y: my / 1000, z: -mf / 1000 }, sight: { y: sy / 1000, z: -sf / 1000 }, scope: Boolean(made.scope), dot: made.dot || "", /** How big its flash and its beam are, 1 for most. */ heavy: made.heavy || 1, glass: (made.glass || []).map(m)[0] || null, eject: made.eject ? { x: made.eject[0] / 1000, y: made.eject[1] / 1000, z: -made.eject[2] / 1000 } : null, down: made.down, hold: made.hold, /** Which way its next round comes in, where it is not from behind. */ loads: made.loads || null, fore: { y: fy / 1000, z: -ff / 1000 }, port: m(made.port) || null, dispose() { for (const one of own) one.dispose(); group.removeFromParent(); } };
};

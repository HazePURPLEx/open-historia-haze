/*! Open Historia — rifles of steel, paint and rubber, after shapes the owner found © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Shapes: "Sci-Fi Rifles Catalog" by neetu1985.com on Meshy, CC0, measured from the side and built anew of plates, tubes and screws (kit.js), so that they are sharp close up.
// Millimetres as they were measured: `at` moves a rifle so that its grip lies in the hand.
import { builder, KIND, oblong, soft } from "../kit.js";
import { across, bolts, bore, both, joint, screws, slots, stripe, triggerOf, tubeSight } from "../pieces.js";

const paint = (color, wear = 0.5) => ({ color, rough: 0.46, metal: 0.08, kind: KIND.metal, wear }), ORANGE = { color: "#d8641c", rough: 0.5, metal: 0, kind: KIND.polymer, wear: 0.1 };
const at = (f, y) => ([x, h, z]) => [x, h + y, z - f];

const WARDEN = () => {
  const b = builder(), bolt = builder(), glass = [], GREY = paint("#808992"), W = 23; let mid = 0; const move = at(-23, -5);
  b.moved(move, () => {
    // What is inside: the frame, the barrel with its gas tube, and the rails it all sits on.
    b.of("black").side(soft([[448, 106], [448, 84], [-6, 84], [-6, 106]], 2), -13, 13, { b: 1 }).side(soft([[424, 82], [390, 26], [250, 34], [90, 36], [-6, 58], [-6, 82]], 2), -9, 9, { b: 1 });
    b.of("steel").turn([[86, 13.5], [130, 13.5], [131, 12], [446, 12]], { y: 64, many: 40 }); b.of("dark"); for (let n = 0; n < 9; n += 1) b.turn([[296 + n * 11, 12], [296 + n * 11, 16.6], [297 + n * 11, 17.4], [301 + n * 11, 17.4], [302 + n * 11, 16.6], [302 + n * 11, 12]], { y: 64, many: 36 }); b.turn([[270, 12], [270, 17.5], [286, 17.5], [288, 15.5], [288, 12]], { y: 64, many: 36 }).turn([[286, 5], [404, 5]], { y: 42, many: 20 }).turn([[110, 5.5], [272, 5.5]], { y: 45, x: 0, many: 20 });
    both(11, 2.4, (x0, x1) => { b.of("dark"); for (let n = 1; n < 5; n += 1) b.side(soft([[104 + n * 32, 55], [126 + n * 32, 55], [132 + n * 32, 74], [110 + n * 32, 74]], 2), x0, x1, { b: 0.7 }); });
    // The shell, with its long window and the slot above it.
    b.of(GREY).side(soft([[470, 112], [368, 112], [-108, 112], [-114, 117], [-164, 118], [-181, 108], [-181, -26], [-152, -31], [-103, 40], [8, 41], [28, 16], [60, 13], [84, 21], [84, 28], [264, 31], [326, -12], [402, -12], [418, -2], [446, 38], [466, 62], [484, 92]], 3), -W, W, { b: 4.5, holes: [soft([[412, 78], [2, 78], [-4, 70], [8, 58], [78, 50], [262, 48], [288, 33], [384, 33]], 5), soft([[340, 103], [58, 103], [50, 96], [58, 88], [340, 88]], 4), soft([[-84, 76], [-102, 94], [-106, 90], [-106, 50], [-98, 48]], 4)] });
    // The cover on top of it, and the plates on its flanks.
    b.of(GREY).along(soft([[-20, 106], [20, 106], [20, 118], [13, 126], [-13, 126], [-20, 118]], 1.5), -12, 350, { b: 1.6 }).along(soft([[-17, 106], [17, 106], [17, 114], [12, 119], [-12, 119], [-17, 114]], 1.5), 350, 366, { b: 1.4 });
    both(W - 0.5, 2.6, (x0, x1) => { b.of(GREY).side(soft([[-116, 108], [-168, 110], [-174, 104], [-174, -18], [-156, -20], [-114, 38]], 3), x0, x1, { b: 1.4 }).side(soft([[440, 104], [372, 104], [366, 98], [366, 90], [420, 88], [462, 88]], 3), x0, x1, { b: 1.4 }).side(soft([[76, 45], [8, 53], [0, 46], [30, 21], [58, 18], [76, 24]], 3), x0, x1, { b: 1.4 }).side(soft([[396, 24], [322, 24], [300, 8], [330, -6], [398, -6], [410, 4]], 3), x0, x1, { b: 1.4 }); });
    joint(b, [[-14, 105], [-14, 83]], W); joint(b, [[-60, 107], [-60, 46]], W); joint(b, [[-60, 78], [-14, 78]], W, 0.7); joint(b, [[262, 40], [226, 40], [214, 32]], W, 0.7); joint(b, [[140, 47], [140, 31]], W, 0.8); across(b, [60, 170, 290], 126, 12.6); across(b, [-60], 112, 18.4);
    bolts(b, [[-124, 100], [-166, 102], [-166, -8], [430, 96], [382, 97], [18, 40], [66, 32]], W + 2.1); bolts(b, [[-32, 58], [246, 39]], W, 2.6); bolts(b, [[388, 6], [326, 6]], W + 2.1, 2.6); slots(b, [[-1.8, -8], [1.8, -8], [5, 8], [1.4, 8]], Array.from({ length: 5 }, (_, n) => [-128 - n * 8.5, 36]), W + 2.1);
    stripe(b, [[400, 15], [352, 15], [349, 11.4], [397.6, 11.4]], W + 2.1, ORANGE); stripe(b, [[-122, 82], [-166, 82], [-166, 78], [-122, 78]], W + 2.1, ORANGE); joint(b, [[348, 13.2], [330, 13.2]], W + 2.1, 0.7);
    // The muzzle: the barrel with its brake, and the block it goes through.
    b.of("black").side(soft([[482, 92], [496, 86], [500, 60], [476, 30], [452, 28], [440, 34], [456, 60], [472, 90]], 3), -14, 14, { b: 2.6 }); b.of("dark").turn([[440, 11], [500, 11], [501, 13.4], [504, 14.4], [540, 14.4], [543, 13], [543, 7], [520, 7]], { y: 72, many: 44 }); bore(b, 538, 72, 7);
    for (let n = 0; n < 8; n += 1) { const a = (n / 8) * 6.2832 + 0.3927; b.moved(([x, y, z]) => [Math.cos(a) * x - Math.sin(a) * y, 72 + Math.sin(a) * x + Math.cos(a) * y, z], (c) => { for (const f of [509, 523]) c.of("bore").top(soft([[-2.2, f], [2.2, f], [2.2, f + 9], [-2.2, f + 9]], 2), 13.6, 14.55, { b: 0 }); }); } both(13.6, 0.6, (x0, x1) => b.of("bore").side(soft([[484, 56], [470, 38], [458, 38], [468, 56]], 2), x0, x1, { b: 0 }));
    // Where the left hand holds it: rubber over a rib, with grooves.
    b.of("polymer").side(soft([[316, -19], [300, 3], [264, 21], [200, 26], [84, 26], [84, 6], [118, 3], [156, -3], [156, -19]], 4), -18, 18, { b: 5 }); both(17.4, 1.2, (x0, x1) => { b.of("grip").side(soft([[288, 2], [262, 14], [172, 18], [172, -10], [296, -12]], 4), x0, x1, { b: 0.8 }); }); b.of("rubber"); for (let n = 0; n < 10; n += 1) b.block(-12, 12, -20.6, -18, 170 + n * 13, 177 + n * 13, 0.9);
    // The bow round the hand.
    b.of(GREY).side(soft([[148, 6], [72, -150], [60, -153], [-14, -139], [-188, -40], [-186, -18], [-152, -19], [-62, -72], [-30, -88], [18, -101], [54, -110], [110, 6]], 4), -11.5, 11.5, { b: 3.4 }); joint(b, [[27, -103], [-8, -137]], 11.5); joint(b, [[126, -40], [92, -34]], 11.5); bolts(b, [[62, -132], [-2, -122], [-160, -36]], 11.5, 3); both(11.2, 0.9, (x0, x1) => b.of(GREY).side(soft([[-32, -98], [-134, -42], [-146, -46], [-40, -106]], 2), x0, x1, { b: 0.6 })); b.of("rubber").side(soft([[142, -8], [84, -128], [80, -126], [136, -8]], 1), -8, 8, { b: 1 });
    // The grip itself, and the pad at the shoulder.
    b.of("polymer").side(soft([[52, 22], [-10, 22], [-4, -6], [-24, -80], [-28, -98], [8, -108], [16, -84], [34, -24]], 5), -14, 14, { b: 5 }); both(13.4, 1.6, (x0, x1) => b.of("grip").side(soft([[30, -16], [14, -76], [-16, -82], [-2, -10], [8, 2]], 5), x0, x1, { b: 1.1 }));
    b.of("dark").side(soft([[-178, 106], [-192, 106], [-192, -28], [-178, -26]], 1), -15, 15, { b: 1 }); b.of("rubber").side(soft([[-190, 118], [-210, 118], [-214, 112], [-214, -36], [-208, -41], [-190, -40]], 4), -19, 19, { b: 4 }); for (let n = 0; n < 11; n += 1) b.block(-15, 15, -28 + n * 13, -22 + n * 13, -215.6, -212, 0.8);
    // On top: a rail with a round sight on it.
    b.of("dark").rail(-8, 150, 125, 10.5); mid = tubeSight(b, glass, 26, 122, 133, { r: 17 });
    // Where the cases come out, with a cover that slides.
    b.of("bore").side(soft([[128, 90], [62, 90], [62, 101], [128, 101]], 1), 12.6, 13.2, { b: 0 }); bolt.moved(move, () => { bolt.of("steel").side(soft([[126, 90.6], [64, 90.6], [64, 100.4], [126, 100.4]], 1.5), 13, 15.4, { b: 0.7 }).side(soft([[88, 92], [76, 92], [74, 99], [86, 99]], 1.5), 15, 24.5, { b: 1 }); });
    both(12.6, 1, (x0, x1) => { b.of("dark"); for (let n = 0; n < 9; n += 1) b.side(oblong(150 + n * 20, 162 + n * 20, 91, 100, 1.5), x0, x1, { b: 0.5 }); });
  });
  const down = (p) => [p[0] - 23, p[1] - 5];
  return { body: b, parts: { bolt, trigger: triggerOf(6) }, glass: glass.map(([f, y, ...more]) => [f - 23, y - 5, ...more]), muzzle: down([543, 72]), sight: [mid - 5, -52], dot: "#ff2a1c", eject: [17, 90, 72], down: null, hold: "under", fore: down([232, -20]) };
};
export const PLAIN = Object.freeze({ warden: WARDEN });

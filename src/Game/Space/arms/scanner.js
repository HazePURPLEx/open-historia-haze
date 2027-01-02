/*! Open Historia — the scanner somebody carries on foot, as it looks in the hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A tool and no weapon, made like the weapons beside it so that the same hands hold it (models.js, hold.js). What its screen shows is drawn by first/screen.js. Millimetres: f forwards, y up, x to the right; 0 where the web of the thumb lies on the grip.
import { builder, soft } from "./kit.js";
import { GLOW, gripOf, triggerOf } from "./pieces.js";

const SHELL = Object.freeze({ color: "#c3beb0", rough: 0.56, metal: 0.05, kind: 1, wear: 0.55 }), OCHRE = Object.freeze({ color: "#b07a22", rough: 0.5, metal: 0.2, kind: 0, wear: 0.9 });
/** How far its head leans back, and the middle and the size of its glass: for whoever lays the picture on it. */
export const GLASS = Object.freeze({ lean: 0.42, at: [0, 70, 26], wide: 112, tall: 80 });
export const SCANNER = () => {
  const b = builder(), c = Math.cos(GLASS.lean), s = Math.sin(GLASS.lean), W = 70, T = 52;
  gripOf(b, 4); b.of("dark").side(soft([[-44, 4], [34, 4], [44, 20], [38, 34], [-20, 34], [-46, 18]], 5), -17, 17, { b: 2.4 });
  // The head: leaning back, so that its glass looks him in the eye. Built upright round its middle; `f` 0 is the face of the glass, and it looks back to him.
  b.moved(([x, y, z]) => [x, GLASS.at[1] + y * c + z * s, -GLASS.at[2] + z * c - y * s], () => {
    b.of(SHELL).along(soft([[-W, -T], [W, -T], [W, T], [-W, T]], 13, 5), 2, 30, { b: 4 }); b.of("dark").along(soft([[-W + 9, -T + 8], [W - 9, -T + 8], [W - 9, T - 8], [-W + 9, T - 8]], 8, 5), 30, 42, { b: 4 });
    // A black frame round the glass, sunk a little, and rubber on the corners for when it falls.
    b.of("rubber").along(soft([[-62, -46], [62, -46], [62, 46], [-62, 46]], 7, 5), -2.4, 3, { b: 1.4, holes: [soft([[-56, -40], [56, -40], [56, 40], [-56, 40]], 3, 3)] });
    for (const i of [-1, 1]) for (const k of [-1, 1]) b.along(soft([[i * W - 15 * i, k * T + 2 * k], [i * W + 3 * i, k * T + 3 * k], [i * W + 2 * i, k * T - 15 * k], [i * W - 3 * i, k * T - 13 * k], [i * W - 4 * i, k * T - 4 * k], [i * W - 13 * i, k * T - 3 * k]], 2.5), 0, 32, { b: 2.4 });
    b.of("dark"); for (const x of [-58, 58]) for (const y of [-32, 32]) b.turn([[-3.4, 0.1], [-3.4, 2], [-2.4, 2.6], [-1, 2.6]], { x: x + Math.sign(x) * 8.2, y, many: 14 });
    // Fins at its back that carry the heat away.
    for (let n = 0; n < 7; n += 1) b.of(n % 3 ? "dark" : "grey").block(-46, 46, -30 + n * 9, -25 + n * 9, 42, 47, 1.2);
    // On top: the eye it scans with, in a turned ring, a knob, and a short aerial.
    b.of(OCHRE).along(soft([[-34, T - 4], [34, T - 4], [28, T + 17], [-28, T + 17]], 5), 6, 30, { b: 2.4 }); b.of("black").turn([[28, 13], [44, 13], [47, 11], [47, 8]], { y: T + 6, many: 32 }); b.of("glass").turn([[43, 0.1], [45, 5], [46, 9]].reverse(), { y: T + 6, many: 28 });
    b.of("steel").turn([[8, 3.4], [26, 3.4]], { x: 48, y: T + 5, many: 16 }); b.of("rubber").moved(([x, y, z]) => [x + 50, T + 2 - z, y - 16], () => { b.turn([[0, 5], [10, 5], [12, 3.4], [46, 2.6], [50, 3.8], [54, 3.2], [55, 0.1]], { many: 18 }); });
    b.of("dark").turn([[-4, 0.1], [-4, 6], [-3, 7], [4, 7]], { x: -50, y: T + 8, many: 24 }); b.of("mark").block(-50.8, -49.2, T + 9, T + 14, -4.4, -3.9, 0);
    // The light that says it is listening.
    b.of(GLOW("#ffb84d")).along(soft([[-20, T + 8], [-8, T + 8], [-8, T + 11], [-20, T + 11]], 1.2), 4.6, 6.2, { b: 0.3 }); b.of("mark"); for (let n = 0; n < 4; n += 1) b.block(2 + n * 5, 4.4 + n * 5, T + 6, T + 9 + n * 1.6, 5.2, 6.2, 0);
  });
  return { body: b, parts: { trigger: triggerOf(4) }, muzzle: [60, 120], sight: [72, -26], dot: "", eject: null, down: null, hold: "none", fore: [0, 0], heavy: 0.4 };
};

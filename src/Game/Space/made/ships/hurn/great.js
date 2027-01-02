/*! Open Historia — the great ship of the Hurn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The Great One", the royal dreadnought of the five noble houses, 420 metres, after the owner's picture (docs/design/races/ships/hurn.md): a tall narrow bow like a blade that slants back, decks that climb in steps to a tower
// with thin masts, four bronze ribs on each side of it, an open hangar lit from inside, and three engines one above the other on each side of the stern. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { barrel, BONE, BRONZE, horn, IRON, IRON_DARK, IRON_PALE, strokes, TINT, WARM } from "./parts.js";

const ENGINES = [[31, 17, 14.5], [37, -8, 12.5], [32, -29, 10]], STERN = 210, BAY = { z: [10, 98], y: [-23.5, 2.5], x: 35 };
/** How far out its side stands, for what is laid on it. */
const blade = (z, y) => 7 + (z + 210) * 0.185 - Math.max(0, y - 14) * 0.28 - Math.max(0, -18 - y) * 0.30;

const shape = (c) => {
  const rim = BRONZE, plain = { rim, r: 0.6 }, oct = (w, low, top, cut = 5) => [[w, top - cut], [w - cut, top], [cut - w, top], [-w, top - cut], [-w, low + cut], [cut - w, low], [w - cut, low], [w, low + cut]];
  // The keel it is all built on: open at the sides where the hangar is.
  c.body([{ z: -176, at: oct(9, -36, 6) }, { z: -90, at: oct(24, -37, 15) }, { z: BAY.z[0] - 4, at: oct(30, -35, 15) }], IRON_DARK);
  c.body([{ z: BAY.z[0] - 4, at: oct(13, -35, 15) }, { z: BAY.z[1] + 4, at: oct(13, -35, 15) }], IRON_DARK, HULL.plate, { caps: [false, false] });
  c.body([{ z: BAY.z[1] + 4, at: oct(30, -35, 15) }, { z: 150, at: oct(28, -32, 15) }, { z: 176, at: oct(20, -26, 12) }], IRON_DARK);
  c.body([{ z: BAY.z[0] - 4, at: [[34, 3], [34, 11], [29, 15], [-29, 15], [-34, 11], [-34, 3]] }, { z: BAY.z[1] + 4, at: [[34, 3], [34, 11], [29, 15], [-29, 15], [-34, 11], [-34, 3]] }], IRON); c.body([{ z: BAY.z[0] - 4, at: [[33, -24], [-33, -24], [-27, -36], [27, -36]] }, { z: BAY.z[1] + 4, at: [[33, -24], [-33, -24], [-27, -36], [27, -36]] }], IRON);

  // --- The bow: a blade between two great plates.
  const UP = [[-210, -38], [-207, -27], [-167, 31], [-82, 27], [-70, 12], [-58, 2], [-88, -14], [-97, -31], [-128, -36]];
  c.both((s) => { c.armour(s, UP, blade, 5, IRON, { rim, r: 1.15 }); c.armour(s, [[-150, 24], [-90, 21], [-79, 8], [-98, -8], [-172, -8]], (z, y) => blade(z, y) + 0.9, 1.6, IRON_PALE, { rim: IRON_DARK, r: 0.3, over: 0.2 }); c.mark(s, strokes(-124, 6, 13), (z, y) => blade(z, y) + 1.0, BONE); });
  const front = UP.map(([z, y]) => [blade(z, y), y, z]), flip = ([x, y, z]) => [-x, y, z]; for (let k = 0; k < 4; k += 1) c.face([front[k], front[k + 1], flip(front[k + 1]), flip(front[k])], k === 1 ? IRON_PALE : IRON, HULL.plate, [0, -10, -120]); for (let k = 6; k < 9; k += 1) { const a = front[k], b = front[(k + 1) % 9]; c.face([a, b, flip(b), flip(a)], IRON_DARK, HULL.plate, [0, 0, -120]); }
  for (let k = 0; k < 3; k += 1) c.line([front[k], flip(front[k])], 1.15, rim); c.line([[0, -27, -207.6], [0, 31, -167.6]], 0.7, rim);
  // (A small raised foredeck behind its top edge, and a wheelhouse.)
  c.block([0, 32, -128], [20, 5, 62], IRON, { slim: 0.35, rims: true, ...plain }); c.block([0, 36, -132], [9, 5, 16], IRON_PALE, { slim: 0.4, rims: true, r: 0.35, rim }); c.panesAhead(-3, 3, 35.4, -140.2, 1.6);

  // --- Decks that climb to the tower. [front, back, half width, floor, top]
  const DECKS = [[-112, 168, 27, 15, 23], [-92, 146, 23, 23, 30], [-62, 112, 19, 30, 37], [-34, 70, 17, 37, 45], [-26, 54, 14, 45, 54], [-18, 42, 11, 54, 62], [-12, 31, 8.4, 62, 69], [-6, 22, 5.6, 69, 75]];
  for (const [k, [z0, z1, w, low, top]] of DECKS.entries()) {
    const nose = Math.min(16, w * 0.75), ring = (x, g = 0) => [[x, low + 0.001], [x - g, top - 1.6], [x - g - 1.6, top], [g + 1.6 - x, top], [g - x, top - 1.6], [-x, low]]; c.body([{ z: z0, at: ring(w * 0.52, 1) }, { z: z0 + nose, at: ring(w, 1) }, { z: z1 - nose * 0.6, at: ring(w, 1) }, { z: z1, at: ring(w * 0.7, 1) }], k % 2 ? IRON_PALE : IRON, HULL.plate, { rims: [1, 4], ends: [true, true], r: k < 4 ? 0.55 : 0.42, rim, over: k < 3 ? 0.1 : 0.2 });
    c.both((s) => { const high = 1.9, y = low + (top - low) * 0.42; if (k < 7) c.panes(s, w - 0.05, y, z0 + nose + 3, z1 - nose * 0.6 - 3, high, WARM, 0.5); if (k > 2 && k < 7) c.panesAhead(-w * 0.4, w * 0.4, y, z0 - 0.15 + 0.3, high, WARM); if (c.fine > 0.3 && k < 6) { const many = Math.round((z1 - z0) / 22); for (let m = 0; m < many; m += 1) { const z = z0 + nose + ((m + 0.5) / many) * (z1 - z0 - nose * 1.6); c.block([s * (w - 0.2), low + 1.3, z], [3, 2.6, 7 + (m % 3) * 3], IRON_DARK, { cut: 0.5 }); } } });
  }
  c.block([0, 78, 8], [15, 3.2, 12], IRON, { cut: 1, slim: 0.2, rims: true, r: 0.35, rim }); c.panesAhead(-5.4, 5.4, 77.2, 1.7, 1.5); c.block([0, 81.5, 9], [6, 4.5, 7], IRON_PALE, { cut: 0.8 });
  for (const [x, z, h] of [[0, 9, 19], [-2.4, 11, 11], [2.3, 7, 8], [-5.5, 12, 6]]) c.bar([x, 79, z], [x, 79 + h + 4, z], h > 15 ? 0.34 : 0.24, IRON_DARK, HULL.plate, 4); c.line([[-2.6, 91, 9], [2.6, 91, 9]], 0.2, IRON_DARK); c.line([[-1.7, 95, 9], [1.7, 95, 9]], 0.16, IRON_DARK);

  // --- Four ribs of bronze lean against it on each side, and a shorter one before them.
  c.both((s) => { for (const [z, out, high, big] of [[-20, 27, 42, 1], [4, 30, 47, 1.25], [24, 30, 46, 1.25], [44, 30, 44, 1.25], [64, 30, 42, 1.2]]) { const w = 2.6 * big, foot = [s * out, 17], knee = [s * (out - 2.5), high - 3], head = [s * (out - 11), high + 5], ring = ([x, y], t, k) => [[x + s * t, y + k], [x - s * t, y - k]]; const rows = [[foot, 2.8, 0], [knee, 2.6, 1.6], [head, 1.2, 1]].map(([p, t, k]) => ring(p, t, k)); for (let j = 0; j < 2; j += 1) { const [a, b] = rows[j], [d, e] = rows[j + 1], q = (p, o) => [p[0], p[1], z + o * w]; const mid = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, z]; c.face([q(a, 1), q(d, 1), q(d, -1), q(a, -1)], BRONZE, HULL.plate, mid); c.face([q(b, 1), q(e, 1), q(e, -1), q(b, -1)], IRON_DARK, HULL.plate, mid); for (const o of [1, -1]) c.face([q(a, o), q(d, o), q(e, o), q(b, o)], IRON, HULL.plate, mid); } const top = rows[2]; c.face([[...top[0], z + w], [...top[0], z - w], [...top[1], z - w], [...top[1], z + w]], BRONZE, HULL.plate, [s * 20, 30, z]); } });

  // --- Its sides between the blade and the stern: two long steps, works, rows of windows.
  c.both((s) => {
    c.block([s * 26, 9, -34], [18, 11, 78], IRON, { slim: 0.25, rims: true, rim, r: 0.5 }); c.block([s * 27, -3, -40], [17, 10, 82], IRON_PALE, { slim: 0.3, cut: 2 }); c.block([s * 25, -16, -48], [19, 13, 96], IRON, { slim: 0.3, cut: 3, rims: true, rim: IRON_DARK, r: 0.3 }); c.block([s * 20, -29, -58], [18, 11, 104], IRON_DARK, { slim: 0.4, cut: 3 });
    c.panes(s, 35.1, 8, -62, 0, 1.9); c.panes(s, 35.6, -4, -64, -6, 1.9); c.panes(s, 34.6, -17, -78, -4, 1.9); c.panes(s, 29.1, -30, -92, -14, 1.7);
    c.works(s, 34, [-70, 8], [-22, 13], (z, y) => (y > 4 ? 34.4 : y > -8 ? 35 : 34), IRON_DARK, 3 + s, { size: 1.5, deep: 1.7 }); c.works(s, 22, [-96, 110], [-35, -25], () => 29, IRON, 9 + s, { size: 1.6, deep: 1.6 }); c.works(s, 20, [-4, 108], [4, 12], () => 33.6, IRON_DARK, 13 + s, { size: 1.3, deep: 1.4 });
    c.block([s * 30, 8, 126], [16, 14, 52], IRON, { cut: 2.5, back: 0.2, rims: true, rim, r: 0.5 }); c.block([s * 32, -9, 124], [15, 15, 48], IRON_PALE, { cut: 2.5, back: 0.2 }); c.block([s * 27, -25, 122], [18, 14, 48], IRON, { cut: 3, back: 0.2 }); c.panes(s, 38.1, 7, 106, 146, 1.9); c.panes(s, 39.6, -10, 106, 142, 1.9); c.works(s, 24, [102, 148], [-30, 14], (z, y) => (y > 1 ? 37.4 : y > -16 ? 39 : 35.4), IRON_DARK, 17 + s, { size: 1.5, deep: 1.7 });
    c.works(s, 26, [-84, 140], [16, 22], () => 26, IRON_DARK, 21 + s, { size: 1.1, deep: 1.3 });

    // --- The hangar: a deep room with its lamps on, in a broad bronze frame with its corners cut off.
    const { z: [a, b], y: [low, top], x } = BAY, deep = 15, mid = [s * 24, -10, 54], skin = (p) => [p[2], p[1]]; c.face([[s * deep, low, a], [s * deep, low, b], [s * deep, top, b], [s * deep, top, a]], "#5d4634", HULL.bay, [0, -10, 54], { sway: 0.55, skin });
    const walls = [[[[x, low], [deep, low]], 1, "#57483a"], [[[x, top], [deep, top]], 0.7, "#3a2d22"]]; for (const [[p, q], lit, hue] of walls) c.face([[s * p[0], p[1], a], [s * p[0], p[1], b], [s * q[0], q[1], b], [s * q[0], q[1], a]], hue, HULL.bay, [s * 24, p[1] < -10 ? -60 : 60, 54], { sway: lit, skin: (v) => [v[2], v[0]] }); for (const [z, way] of [[a, -99], [b, 199]]) c.face([[s * x, low, z], [s * x, top, z], [s * deep, top, z], [s * deep, low, z]], "#4a3a2c", HULL.bay, [s * 24, -10, way], { sway: 0.7, skin: (v) => [v[0], v[1]] });
    const e = 7, ring = [[a + e, low], [b - e, low], [b, low + e], [b, top - e], [b - e, top], [a + e, top], [a, top - e], [a, low + e]].map(([z, y]) => [s * (x + 0.6), y, z]); c.line(ring, 1.35, rim, { closed: true, over: 0 }); c.line(ring.map(([p, y, z]) => [p - s * 1.6, y - 0.6 * Math.sign(y + 10), z]), 0.8, IRON_DARK, { closed: true });
    for (const [z, y] of [[a, low], [b, low], [b, top], [a, top]]) { const i = z === a ? 1 : -1, j = y === low ? 1 : -1; c.face([[s * x, y, z], [s * x, y, z + i * e], [s * x, y + j * e, z]], IRON, HULL.plate, [0, -10, 54]); }
    if (c.fine > 0.2) { for (let k = 0; k < 5; k += 1) { const z = a + 12 + k * 16; c.bar([s * (deep + 0.6), low, z], [s * (deep + 0.6), top, z], 0.8, IRON_DARK, HULL.plate); c.bar([s * deep, top - 0.8, z], [s * x, top - 0.8, z], 0.7, IRON_DARK, HULL.plate); c.net.sheet((u, v) => [s * (17 + 14 * v), top - 1.2, z + 7 + u * 1.2], 1, 1, WARM, HULL.light, { white: true }); } for (const [z, y, w, h, d] of [[26, 0, 7, 4, 15], [48, 0, 9, 5, 12], [70, 0, 6, 4, 16], [84, 0, 8, 7, 7], [60, 1, 3, 9, 3]]) c.block([s * 23, low + h / 2 + y, z], [w, h, d], IRON, { cut: 1, slim: 0.3 }); c.line([[s * 15.6, -12, a + 2], [s * 15.6, -12, b - 2]], 0.5, BRONZE); c.panes(s, 15.4, -9, a + 8, b - 8, 2); }
  });

  // --- The stern: its engines, and a horn over the highest on each side.
  c.block([0, -4, 168], [44, 34, 36], IRON_DARK, { cut: 7, back: 0.25 }); c.both((s) => { for (const [k, [x, y, r]] of ENGINES.entries()) { barrel(c, [s * x, y], r, 138 + k * 4, STERN - k * 7); c.block([s * (x - r * 0.6), y, 152], [r * 1.5, r * 1.1, 26], IRON, { cut: 2 }); } horn(c, [s * ENGINES[0][0], ENGINES[0][1]], ENGINES[0][2], 132, 194, { lean: s * 0.35 }); });
  c.block([0, 25, 140], [18, 8, 46], IRON, { slim: 0.2, back: 0.3, rims: true, rim, r: 0.4 }); return c;
};
/** `half`: half its width, height and length as a shot meets it; `guns`: where they stand, [x, y, z, which way it faces: 1 up, -1 down, 0 to its side]; all in metres. */
const both = (x, y, zs, face = 1) => zs.flatMap((z) => [[x, y, z, face], [-x, y, z, face]]);
export const GREAT = Object.freeze({
  long: 420, name: "The Great One", shape, engines: [1, -1].flatMap((s) => ENGINES.map(([x, y, r], k) => ({ at: [s * x, y, STERN - k * 7], r: r * 0.66, long: 1.1, tint: TINT }))), lamps: [{ at: [0, 103, 9], size: 0.5, tint: [1, 0.3, 0.08] }, { at: [33, 9, -66], size: 0.35, tint: [1, 0.55, 0.2] }, { at: [-33, 9, -66], size: 0.35, tint: [1, 0.55, 0.2] }],
  half: [36, 36, 205], arms: { slug: "hurn/heavy", flak: "hurn/light" }, guns: { slug: [[0, 35, -104, 1], [0, 31, 128, 1], [0, -37, -60, -1], [0, -36, 40, -1]], flak: [...both(25, 23, [-70, 90]), ...both(18, -37, [-20], -1)], missile: [[9, 37, 84, 1], [-9, 37, 84, 1]] },
});

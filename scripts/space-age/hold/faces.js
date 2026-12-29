/*! Open Historia — the faces the Hurn cast in iron: the beast over a door, the plates over a roof, and the helm that is the Great Hold's gate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For casts.mjs. All are rules for ./sculpt.js. What they wear on their shoulders they set over their doors: a beast's head with fire behind its eyes. A house's front looks north (-z).
import { HOLD_KIND, HUES } from "../../../src/Game/Space/walk/hold/look.js";
import { DOOR, GATE } from "../../../src/Game/Space/walk/hold/plan.js";
import { arch, ball, blend, brick, carve, clamp, limb, melt, sculpt } from "./sculpt.js";

const { iron, plate, horn, fire, stone } = HOLD_KIND, { iron: IRON, bronze: BRONZE, bone: BONE, fire: FIRE, dark: DARK } = HUES;
/** How far a plate lapped over the next stands out, `k` from 0 at its lower edge to 1 where it goes under the one above. */
const lapped = (k) => (k < 0.1 ? k / 0.1 : ((1 - k) / 0.9) ** 1.3), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ————— The beast over a door: its mouth is the way in, `DOOR` metres to each side and high.
const beastAt = (X, y, Z) => {
  const x = Math.abs(X), z = -Z, a = arch(x, y, ...DOOR); // (z: towards whoever stands before it.)
  let d = brick(x, y - 3.0, z + 0.55, 2.75 - 0.25 * smooth(2, 6, y), 3.3, 0.75, 0.5); d = melt(d, limb(x, y, z, [[2.45, 0, 0.1, 0.62], [2.6, 2.4, 0.35, 0.60], [2.35, 4.4, 0.45, 0.72], [1.2, 5.6, 0.55, 0.9], [0, 5.9, 0.6, 0.9]]), 0.5);
  // The muzzle, broad and wrinkled, with the lip drawn up; nostrils; a hard brow over deep eyes.
  d = melt(d, ball(x, y - 4.95, z - 1.0, 1.15, 0.72, 1.35), 0.42); d = melt(d, limb(x, y, z, [[0, 5.2, 1.9, 0.50], [0, 5.9, 1.05, 0.42], [0, 6.9, 0.35, 0.36], [0, 7.6, -0.2, 0.16]]), 0.25);
  for (let n = 0; n < 4; n += 1) d = melt(d, limb(x, y, z, [[0.28, 5.36 + n * 0.17, 1.95 - n * 0.27, 0.05], [0.95 + n * 0.1, 5.12 + n * 0.25, 1.62 - n * 0.24, 0.085], [1.25 + n * 0.12, 4.75 + n * 0.3, 1.2 - n * 0.2, 0.03]]), 0.09);
  d = melt(d, limb(x, y, z, [[0.38, 5.95, 1.35, 0.24], [1.15, 6.25, 1.25, 0.34], [2.05, 6.85, 0.75, 0.30], [2.85, 7.75, 0.1, 0.08]]), 0.20); d = melt(d, limb(x, y, z, [[1.0, 4.95, 1.15, 0.30], [1.95, 5.2, 0.95, 0.42], [2.65, 5.9, 0.4, 0.18], [3.2, 6.7, -0.1, 0.05]]), 0.22);
  d = carve(d, ball(x - 0.42, y - 5.02, z - 2.28, 0.17, 0.22, 0.42), 0.10); d = carve(d, ball(x - 1.18 - 0.3 * (y - 5.8), y - 5.72, z - 1.35, 0.44, 0.19, 0.50), 0.10);
  // Its mane: tongues of iron that lick back from the jaw, each over the next.
  for (let n = 0; n < 6; n += 1) { const h = 0.7 + n * 0.78; d = melt(d, limb(x, y, z, [[1.75 + 0.07 * n, h - 0.35, 0.95 - 0.02 * n, 0.12], [2.4 + 0.05 * n, h + 0.05, 0.98, 0.22], [2.95 + 0.06 * n, h + 0.7, 0.55, 0.15], [3.2 + 0.09 * n, h + 1.35, 0.0, 0.03]]), 0.10); }
  // The mouth is the door; round it a lip in two rolls.
  d = Math.max(d, -a); d = melt(d, Math.max(Math.hypot(a - 0.17, z - 0.78) - 0.17, -y - 1), 0.06); d = melt(d, Math.max(Math.hypot(a - 0.50, z - 0.86) - 0.11, -y - 1), 0.06); return Math.max(d, -y - 0.3);
};
const fangsAt = (X, y, Z) => { const x = Math.abs(X), z = -Z; return Math.min(limb(x, y, z, [[0.62, 4.45, 1.35, 0.20], [0.66, 3.75, 1.50, 0.14], [0.60, 3.02, 1.38, 0.012]]), limb(x, y, z, [[0.22, 4.5, 1.65, 0.10], [0.24, 4.05, 1.72, 0.012]]), limb(x, y, z, [[1.72, 0.55, 1.0, 0.24], [1.82, 1.5, 1.38, 0.21], [1.62, 2.5, 1.52, 0.13], [1.28, 3.2, 1.36, 0.012]])); };
/** The beast's head as nets, `cell` metres fine. Its door opens at z 0; what it is set against stands behind z 0.9. */
export const beast = (cell, luck = 0.6) => {
  const eye = (X, y, z) => z > -1.55 && Math.hypot((Math.abs(X) - 1.18 - 0.3 * (y - 5.8)) / 0.42, (y - 5.72) / 0.2, (z + 1.0) / 0.5) < 0.98;
  return [sculpt(beastAt, [-3.7, -0.3, -2.7], [3.7, 7.9, 1.4], cell, (x, y, z, n) => { if (eye(x, y, z) && n[2] < -0.1) return [fire, FIRE, 0.95, x * 2, y * 2]; const a = arch(x, y, ...DOOR), lip = Math.abs(a - 0.17) < 0.2 && z < -0.6; return [iron, lip ? BRONZE : IRON, luck, x, y]; }), sculpt(fangsAt, [-2.2, 0.2, -2.0], [2.2, 4.8, -0.6], Math.min(cell, 0.075), (x, y, z) => [horn, BONE, 0.3, Math.atan2(x, z + 2), y * 0.8])];
};

/** A roof like the plates on a shoulder: a dome over (0, y0, 0), rows of iron lapped one over the other from its crest down to the front, each drawn out in points and edged with bronze. */
export const shoulder = ({ rx, ry, rz, y0, rows = 5, points = 5, cell = 0.16, lift = 0.24, luck = 0.6, kind = plate, crest = true, tip = 0 }) => {
  // (`tip`: drawn up to a point, like a helmet.)
  const spire = (x, y, z) => { const t = clamp((y - y0) / ry, -0.2, 1.05), e = Math.hypot(x / rx, z / rz), wide = t < 0 ? 1 - 0.10 * t : (1 - t ** 1.75) * (1 - 0.10 * t); return (e - wide) * Math.min(rx, rz) * 0.72; };
  const lap = (x, y, z) => { const t = Math.atan2(Math.max(y - y0, -1) / ry, z / rz) / Math.PI, side = x / rx; return (1 - t) * rows * 1.0 + 0.36 * Math.abs(((side * points * 0.5 + 0.5 + 100) % 1) - 0.5) * 2 + 0.55 * side * side; }, f = (x, y, z) => { const v = lap(x, y, z), k = v - Math.floor(v), d = (tip ? spire(x, y, z) : ball(x, y - y0, z, rx, ry, rz)) - lift * (k > 0.9 ? 1 - (k - 0.9) * 9 : 0.1 + 0.9 * (k / 0.9) ** 1.5); return Math.max(crest ? melt(d, limb(Math.abs(x), y, z, [[0, y0 + ry + lift * 0.4, rz * 0.1, 0.3], [0, y0 + ry * 0.80, -rz * 0.72, 0.36], [0, y0 + ry * 0.22, -rz * 1.08, 0.24]]), 0.3) : d, y0 - 0.5 - y); };
  const e = lift + 0.7; return sculpt(f, [-rx - e, y0 - 0.7, -rz - e], [rx + e, y0 + ry + e, rz + e], cell, (x, y, z, n) => { const v = lap(x, y, z), k = v - Math.floor(v); return k > 0.80 && k < 0.95 ? [iron, BRONZE, 0.4, x, y] : [n[1] < -0.5 ? iron : kind, IRON, luck, x, y]; });
};

// ————— The helm: the Great Hold's own face. It looks south (+z), its foot on the ground, 118 metres to its crest. The gate is where a mouth would be.
const helmAt = (X, y, z) => {
  const x = Math.abs(X), up = y - GATE.foot, a = arch(x, up, GATE.w, GATE.h);
  let d = ball(x, y - 74, z, 33, 41, 27); d = melt(d, brick(x, y - 28, z - 1, 24 + 0.10 * (y - 28), 34, 21, 9), 9);
  // Plates of the brow, one over the other, each drawn down to a point in the middle.
  if (y > 78) { const v = (y - 80 + 9 * (x / 33) ** 1.3) / 8.5, k = v - Math.floor(v); d -= 1.7 * lapped(k) * smooth(80, 86, y) * smooth(-12, 2, z); }
  // (The cheeks: long plates that sweep back and up from the gate, each over the next, their ends drawn out behind.)
  if (y < 60) { const v = (y - 58 - 0.62 * (x - 16) + 0.010 * (x - 16) ** 2) / 8.2 + 20, k = v - Math.floor(v); d -= 2.1 * lapped(k) * smooth(60, 54, y) * smooth(12.5, 16, x) * smooth(-14, 0, z); }
  d = melt(d, limb(x, y, z, [[0, 67, 31.5, 3.2], [6, 72.5, 29.5, 3.6], [18, 81, 22.5, 4.2], [28.5, 90.5, 11, 3.4], [36, 101, -1, 0.6]]), 2.0); d = melt(d, limb(x, y, z, [[0, 84, 29.5, 1.2], [8, 87, 27.2, 1.5], [20, 95, 18.4, 1.5], [29, 105, 7, 0.3]]), 1.0);
  // The nose guard, a keel from the crest down over the gate.
  const keel = Math.max((x * 1.15 + (z - blend(35.5, 33.5, clamp((y - 44) / 40)))) * 0.72, 42 - y + x * 1.7, y - 112, 14 - z, x - 6); d = melt(d, keel, 1.2);
  // The eyes: long, slanting, deep.
  const ey = y - 62.5 - 0.42 * (x - 14); d = carve(d, ball(x - 14.6, ey, z - 26, 9.6, 3.0, 12), 1.4);
  // Under them the bones of the cheeks, and the points of the plates.
  d = melt(d, limb(x, y, z, [[6.5, 56, 30.5, 1.4], [15, 54.5, 28.2, 2.8], [25, 61, 19, 2.6], [33, 72, 6, 1.0]]), 2.4); for (let n = 0; n < 5; n += 1) d = melt(d, limb(x, y, z, [[20, 47 - n * 8.2, 21, 1.6], [26.5, 51 - n * 8.2, 11, 1.7], [31.5, 57 - n * 8.2, 1, 0.9], [35, 64 - n * 8.2, -7, 0.15]]), 1.2);
  d = melt(d, limb(x, y, z, [[13.6, 49, 28, 1.8], [16.2, 32, 28.8, 2.7], [15.6, 14, 28.2, 2.9], [13.6, 2, 30, 1.9]]), 1.4);
  // The gate, in rolls that go in one behind the other.
  d = Math.max(d, -Math.max(a, 6 - z)); for (let n = 0; n < 5; n += 1) { const k = arch(x, up, GATE.w - n * 0.9, GATE.h - n * 1.3); d = Math.min(d, Math.max(Math.hypot(k + 0.2, z - (25.4 - n * 3.6)) - 1.25, -y)); } d = Math.max(d, -Math.max(arch(x, up, GATE.w - 5.2, GATE.h - 7.4), -z - 40)); return Math.max(d, -1 - y, -26 - z);
};
const teethAt = (X, y, z) => { const x = Math.abs(X); let d = 1e9; for (let n = 0; n < 5; n += 1) { const px = 1.3 + n * 2.15, top = GATE.foot + GATE.h - 3.4 - px * px * 0.105 - px * 0.7, long = [11, 13.5, 9.5, 7.4, 5][n]; d = Math.min(d, limb(x, y, z, [[px, top + 2, 24.6, 1.05], [px + 0.1, top - long * 0.45, 25.6, 0.78], [px - 0.25, top - long, 24.6, 0.05]])); } return d; };
/** The helm as nets. */
export const helm = (cell = 0.8) => {
  const inEye = (x, y, z) => Math.hypot((Math.abs(x) - 14.6) / 10.2, (y - 62.5 - 0.42 * (Math.abs(x) - 14)) / 3.6, (z - 26) / 12.8) < 1.0;
  return [sculpt(helmAt, [-46, -1.6, -28], [46, 118, 38], cell, (x, y, z) => { if (inEye(x, y, z)) return z < 23 ? [fire, FIRE, 0.95, x * 0.25, y * 0.25] : [iron, DARK, 0.8, x, y]; const a = arch(x, y - GATE.foot, GATE.w, GATE.h), ax = Math.abs(x), brow = 67.5 + 0.86 * ax; if (z < -3 && a > 8) return [stone, DARK, 0.5, 0, y]; if (a < 0.9 && a > -4.6 && z > 5) return [iron, Math.round((25.4 - z) / 3.6) % 2 ? IRON : BRONZE, 0.8, x, y]; return [iron, (Math.abs(y - brow) < 2.4 && z > 0 && y < 100) || (ax < 1.5 && y > 46) ? BRONZE : IRON, 0.8, x, y]; }), sculpt(teethAt, [-12, 20, 22], [12, 48, 28], Math.min(cell, 0.42), (x, y, z) => [iron, y < 33 ? BRONZE : IRON, 0.8, x, y])];
};

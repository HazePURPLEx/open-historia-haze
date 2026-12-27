/*! Open Historia — the shores of Nova Prime, in sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "its a lush paradise but empty" (HazePURPLEx, 2026-12-26). The three places where he stood, one in each life: a headland over the sea, a river
// going out through a wide green plain, and a bay with rocks standing in it. The same sums as land.js, whose shapes these are not: nothing is
// built on them. x goes east, y south. Pure, and the same each time.
import { cloudy, mix, step } from "./land.js";

// Where his mark stands in each, by the key of the place (runtime/space/age/nova.js): [x, y], and how it is looked at.
export const SHORES = Object.freeze({
  headland: Object.freeze({ mark: [0.9, 1.5], look: Object.freeze({ yaw: -34, tilt: 17, far: 20, x: 0.2, z: 0.4 }) }),
  river: Object.freeze({ mark: [-2.3, 1.2], look: Object.freeze({ yaw: 14, tilt: 20, far: 22, x: -0.4, z: -0.6 }) }),
  bay: Object.freeze({ mark: [0.9, -4.15], look: Object.freeze({ yaw: -4, tilt: 18, far: 24, x: 0, z: 0 }) }),
});
// Rocks standing in the water of the bay: [x, north, how wide, how high].
const ROCKS = [[-2.4, -1.5, 0.42, 1.35], [2.5, 1.3, 0.3, 1.1], [3.4, -1.6, 0.34, 0.75], [0.3, 0.2, 0.3, 0.28]];
const SEA = -0.3;
const hills = (x, n, how) => { const ridge = 1 - Math.abs(2 * cloudy(x * 0.2 + 20, n * 0.2 + 2, 3, 8) - 1), small = cloudy(x * 0.5 + 3, n * 0.5, 7, 6) - 0.5; return how * (0.5 + 3.9 * ridge ** 2.6 + small * 0.9); };

const SHAPES = {
  bay: (x, n, w) => {
    let out = Math.hypot(x / 7.4, (n + 0.6) / 4.1) + w * 0.75; if (n < -0.5) out = mix(out, 0.55 + w * 0.5 + 0.5 * step(5.5, 9.5, Math.abs(x)), step(-0.5, -4.5, n));
    let h = mix(-1.9, 0.02, step(0.5, 1.02, out)) + 0.4 * step(1, 1.35, out) + hills(x, n, step(1.2, 2.5, out + w * 0.4));
    for (const [rx, rn, wide, high] of ROCKS) { const d = Math.hypot(x - rx, n - rn) / wide + (cloudy(x * 2.4, n * 2.4, rx, 3) - 0.5) * 0.9; if (d < 2.6) h = Math.max(h, SEA - 0.55 + (high + 0.55) * step(2.4, 0.35, d) ** 0.8); }
    return h;
  },
  headland: (x, n, w) => {
    const edge = x * 0.72 - n * 0.7 + w * 3.4 + 0.5 * Math.sin(n * 1.1), over = step(2.6, 1.7, edge);
    return mix(-1.7 + 0.8 * step(4.5, 2.4, edge), 1.05 + 0.25 * w, over) + hills(x, n, over * step(2.5, 9, n - x * 0.45));
  },
  river: (x, n, w) => {
    const bed = x - 1.5 * Math.sin(n * 0.55 + 0.5) - 0.12 * n - w * 1.4, wide = mix(2.4, 0.34, step(-6.5, 1.5, n)), shore = step(-7.6, -5.6, n + w * 2.5);
    const land = 0.04 + 0.3 * step(0.6, 4, Math.abs(bed)) * (0.6 + w) + hills(x, n, step(4.5, 10.5, n + Math.abs(x) * 0.42 + w * 2));
    return mix(-1.5, mix(-0.95, land, step(wide * 0.45, wide * 1.25 + 0.1, Math.abs(bed))), shore);
  },
};
export const shoreAt = (key, x, y) => { const n = -y, w = cloudy(x * 0.32 + 3, n * 0.32 + 8, 1, 5) - 0.5; return SHAPES[key](x, n, w) + (cloudy(x * 7, n * 7, 3, 4) - 0.5) * 0.035; };

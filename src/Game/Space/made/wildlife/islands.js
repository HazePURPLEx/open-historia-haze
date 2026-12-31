/*! Open Historia — made worlds: which animals live round the islands of the Liss' planet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One list for each island, as liss.js has them for the city: a place takes its own with one line in its description, `wildlife: SEYARA`. Shoals look for their own places in the shallows (`shallows`), so an island may still be changed.
import { bloom } from "./liss.js";

const round = (x, z, r, wide = r) => [0, 1, 2, 3, 4, 5].map((n) => [x + Math.sin((n * Math.PI) / 3) * r, z - Math.cos((n * Math.PI) / 3) * wide]);
const runners = (at, r, water, shoals, more) => ({ kind: "runner", shoals, many: 80, at, r, water, room: 2.6, deep: [0.3, 1.3], size: [0.26, 0.5], speed: 0.8, ...more }), veils = (at, r, water, shoals, more) => ({ kind: "veil", shoals, many: 5, at, r, water, room: 1.8, deep: [0.3, 0.9], size: [0.5, 0.9], speed: 0.4, shy: 2.2, ...more });
const lanterns = (at, wide, many, more) => ({ kind: "lantern", many, at, wide, deep: [0.4, 2.0], size: [0.35, 1.2], beat: 3.0, ...more }), BIG = [1.1, 1.8], LAMP = { twinlamp: [[0.5, 3.40, 0], [-0.5, 3.40, 0]] };

// THE FOUR TOWNS. Gliders rest on roofs and lamps.
export const SEYARA = {
  shallows: [runners([0, 0], 50, [1.4, 6], 9), veils([-6, 0], 46, [1.0, 6], 6), runners([90, 0], 50, [2, 20], 3, { many: 110, size: [0.4, 0.8], room: 4, deep: [0.5, 2.2] })],
  drifts: [lanterns([8, 27], [30, 18], 20), lanterns([8, -27], [30, 18], 20)],
  gliders: [{ kind: "sailer", size: BIG, many: 30, air: { way: [[44, 4], [22, 30], [-18, 34], [-40, 16], [-20, -30], [22, -30]], high: [13, 26], wide: 9 }, on: LAMP, tops: { shapes: /^(shell|fishhall|boathouse|netpoles|drying)/, many: 30, high: [5, 26] } }],
};
export const VELISSE = {
  shallows: [runners([0, 134], 62, [1.2, 4.5], 8), veils([0, 128], 40, [0.9, 4.5], 5), runners([0, 205], 60, [4, 30], 3, { many: 110, size: [0.4, 0.8], room: 4, deep: [0.5, 2.4] })],
  drifts: [lanterns([0, 150], [44, 26], 24)],
  gliders: [{ kind: "sailer", size: BIG, many: 22, air: { way: [[40, 150], [10, 178], [-34, 152], [-30, 118], [6, 112], [34, 124]], high: [9, 22], wide: 8 }, on: LAMP, within: [0, 125, 60] }, { kind: "sailer", size: BIG, many: 24, air: { way: [[70, 104], [20, 150], [-60, 130], [-104, 60], [-40, 92]], high: [26, 48], wide: 12 }, on: LAMP, tops: { shapes: /^(home|arch|watertower)/, many: 34, high: [6, 60] } }],
};
export const NERITHA = {
  shallows: [runners([0, 96], 46, [1.2, 5], 8), veils([0, 88], 34, [0.9, 4], 5), runners([90, 60], 46, [1.2, 5], 3)],
  drifts: [lanterns([0, 118], [40, 26], 26)],
  gliders: [{ kind: "sailer", size: BIG, many: 20, air: { way: [[32, 112], [6, 142], [-32, 118], [-28, 84], [8, 74], [30, 84]], high: [9, 22], wide: 8 }, on: LAMP, within: [0, 105, 60] }, { kind: "sailer", size: BIG, many: 24, air: { way: [[64, 30], [40, 92], [-40, 92], [-70, 20], [-40, -56], [40, -56]], high: [30, 44], wide: 11 }, on: LAMP, tops: { shapes: /^(cottage|salthall)/, many: 20, high: [4, 12] } }],
  giants: [bloom(250, 330, 100)],
};
export const ORAVEL = {
  shallows: [runners([-4, -8], 34, [3, 60], 7, { deep: [0.4, 1.8] }), runners([-78, 44], 34, [1.0, 5], 4), veils([-74, 44], 34, [0.9, 5], 5), runners([0, 70], 50, [8, 60], 3, { many: 120, size: [0.5, 1.0], room: 5, deep: [0.6, 3] })],
  drifts: [lanterns([0, -14], [38, 26], 24, { deep: [0.6, 3], size: [0.5, 1.7], beat: 3.4 }), lanterns([-30, 64], [44, 20], 14, { deep: [0.6, 3], size: [0.5, 1.7], beat: 3.4 })],
  gliders: [{ kind: "sailer", size: BIG, many: 20, air: { way: [[-42, 40], [-24, 6], [-24, -28], [-40, -8], [-66, 10], [-70, 34]], high: [16, 28], wide: 6 }, tops: { shapes: /^(lily|lanearch|highring|roe)/, many: 24, high: [5, 14], within: [-55, 0, 45] } }, { kind: "sailer", size: BIG, many: 24, air: { way: [[52, 26], [6, 64], [-52, 26], [-34, -8], [0, -20], [34, -8]], high: [22, 36], wide: 8 }, tops: { shapes: /^(hall|cottage|lanearch|highring|fountain)/, many: 34, high: [8, 26] } }],
};

// THE WILD ISLANDS. There they rest on rock.
export const TEETH = {
  shallows: [runners([10, 10], 80, [1.2, 4], 10), veils([20, 20], 50, [0.9, 4], 6)],
  drifts: [lanterns([52, 40], [40, 34], 22, { deep: [0.4, 1.4], size: [0.35, 0.9] }), lanterns([30, 92], [40, 20], 14, { deep: [0.4, 1.4], size: [0.35, 0.9] })],
  gliders: [{ kind: "sailer", size: BIG, many: 34, air: { way: [[46, -26], [66, 10], [50, 58], [12, 78], [-2, 56], [30, 26]], high: [42, 78], wide: 8 }, tops: { shapes: /^(tooth|great|outlook|pulpit)/, many: 40, high: [30, 130], within: [0, 0, 150] } }, { kind: "sailer", size: BIG, many: 12, sit: 0, air: { way: [[70, 8], [62, 52], [40, 72], [34, 46], [50, 14]], high: [8, 20], wide: 6 } }],
};
export const SPIRAL = {
  shallows: [runners([0, 0], 130, [1.2, 5], 14), veils([20, -6], 110, [0.9, 5], 12)],
  drifts: [lanterns([60, -20], [70, 60], 34, { deep: [0.4, 1.6], size: [0.35, 1.0] }), lanterns([-60, 20], [60, 70], 26, { deep: [0.4, 1.6], size: [0.35, 1.0] })],
  gliders: [{ kind: "sailer", size: BIG, many: 28, sit: 0.2, air: { way: round(24, -8, 92, 74), high: [9, 26], wide: 16 }, tops: { shapes: /^(lamppost|jaw|sign)/, many: 12, high: [2, 9] } }],
};
export const FALLS = {
  shallows: [runners([44, -355], 62, [1.4, 30], 8, { deep: [0.4, 1.8] }), veils([44, -355], 66, [1.0, 30], 7), runners([-30, -140], 60, [1.2, 5], 6)],
  drifts: [lanterns([44, -350], [50, 44], 30, { deep: [0.5, 2.6], size: [0.4, 1.6], beat: 3.4 }), lanterns([-24, -130], [50, 40], 16)],
  gliders: [{ kind: "sailer", size: BIG, many: 30, air: { way: round(44, -346, 40, 36), high: [7, 26], wide: 9 }, cliffs: { at: [44, -355], r: 100, high: [6, 46], many: 34 } }, { kind: "sailer", size: BIG, many: 14, sit: 0.3, air: { way: [[10, -190], [0, -120], [-70, -110], [-60, -160]], high: [8, 24], wide: 8 }, cliffs: { at: [-30, -210], r: 70, high: [4, 30], many: 14 } }],
};
export const VAELOR = {
  shallows: [runners([0, 6], 60, [1.2, 6], 8), veils([0, -10], 40, [0.9, 5], 5)],
  drifts: [lanterns([4, 14], [44, 34], 34, { deep: [0.4, 2.2], size: [0.4, 1.4] })],
  gliders: [{ kind: "sailer", size: BIG, many: 28, sit: 0.45, air: { way: [[34, -14], [32, 30], [-14, 40], [-34, 8], [2, -28]], high: [9, 28], wide: 8 }, tops: { shapes: /^(lamppost|shelter|sign|post$)/, many: 8, high: [3, 9] }, cliffs: { at: [0, -60], r: 120, high: [3, 40], many: 26 } }],
  giants: [bloom(70, 330, 110)],
};
// (Under the vault of the Singing Hollow the water is black and still: there the lanterns are the light.)
export const HOLLOW = {
  shallows: [runners([-2, -4], 24, [1.0, 30], 3, { many: 60 }), veils([-2, -4], 24, [0.9, 30], 4), runners([0, -70], 60, [2, 40], 5, { many: 100, deep: [0.5, 2.2], size: [0.35, 0.7], room: 3.4 })],
  drifts: [lanterns([-2, -8], [20, 22], 26, { deep: [0.4, 2.0], size: [0.35, 1.1] }), lanterns([0, -66], [40, 34], 18, { deep: [0.5, 2.6], size: [0.5, 1.7], beat: 3.4 })],
  gliders: [{ kind: "sailer", size: BIG, many: 28, sit: 0.4, air: { way: round(0, -84, 32, 26), high: [8, 27], wide: 9 }, cliffs: { at: [0, -70], r: 130, high: [3, 34], many: 30 } }],
};

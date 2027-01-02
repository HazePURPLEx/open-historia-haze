/*! Open Historia — made worlds: which animals live where on the Liss' world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One row for each shoal, field of jellyfish and flock, as wildlife.js and perches.js explain them. A place takes its own with one line in its description: `wildlife: AURALIS`.
const loop = (x0, z0, x1, z1) => [[x0, z0], [(x0 + x1) / 2, z0 - (z1 > z0 ? 1.2 : -1.2)], [x1, z0], [x1, (z0 + z1) / 2], [x1, z1], [(x0 + x1) / 2, z1], [x0, z1], [x0, (z0 + z1) / 2]];
const shoal = (more) => ({ kind: "runner", deep: [0.25, 1.1], size: [0.26, 0.46], speed: 0.75, wide: 1.5, long: 4.5, ...more }), family = (more) => ({ kind: "veil", many: 4, deep: [0.25, 0.8], size: [0.5, 0.85], speed: 0.38, wide: 1.1, long: 2.2, shy: 2.2, ...more });

/** The sea bloom, far out where the water is deep: it goes round [x, z], so far away from it. Rare: only at some places (the city, Auralis, Neritha, Vaelor's Heart). */
export const bloom = (x, z, r, more) => ({ kind: "bloom", size: 30, way: [0, 1, 2, 3, 4, 5].map((n) => [x + Math.sin((n * Math.PI) / 3) * r, z - Math.cos((n * Math.PI) / 3) * r * 0.7]), deep: 9, ...more });

// THE CITY. The canal lies at -2 between two banks and mirrors so much that one can't see into it; the sea far below the streets lies at -40.
const CANAL = { water: -2, closed: true }, WEST = -9.5, SEA = -40;
const canal = (from, to, n) => { const z = (from + to) / 2, big = { ...CANAL, size: [0.34, 0.62] }, near = loop(WEST - 2.6, from, WEST + 3, to); return [...[0, 0.23, 0.5, 0.77].map((first, k) => shoal({ ...big, many: [70, 44, 60, 40][k], long: [6, 4.5, 5.5, 4][k], first, way: near })), shoal({ ...big, many: 60, long: 6, way: loop(3, to + 6, 10.5, from - 6) }), family({ ...CANAL, size: [0.7, 1.1], way: loop(WEST - 2.5, z - 13 + n * 3, WEST + 2, z + 13 + n * 3) })]; };
export const CITY = {
  shoals: [
    ...[[-74, -136], [-150, -216], [-250, -330], [-350, -440], [-450, -508], [-540, -640], [-660, -780], [-822, -930], [-950, -1050]].flatMap(([from, to], n) => canal(from, to, (n % 3) - 1)),
    // (Out in the sea the same kind grows as long as a man is tall. From the squares one sees each shoal as one thing that turns and glitters.)
    ...[[-92, 26, 11, 240], [78, 14, 9, 180], [-66, 96, 10, 200], [48, -62, 8, 150], [-104, -70, 10, 200], [-212, -330, 10, 200], [66, 190, 11, 220], [250, -640, 11, 200]].map(([x, z, r, many]) => shoal({ water: SEA, many, ring: { at: [x, z], r }, deep: [0.8, 4.2], size: [0.7, 1.5], speed: 2.1, shy: 7 })),
  ],
  drifts: [
    { kind: "lantern", ...CANAL, many: 66, at: [-3.5, -560], wide: [8.5, 495], deep: [0.3, 1.2], size: [0.34, 0.95], beat: 2.6 },
    { kind: "lantern", water: SEA, many: 12, at: [-104, 44], wide: [38, 44], deep: [1.5, 6], size: [2.2, 5.5], beat: 5.5 }, { kind: "lantern", water: SEA, many: 9, at: [86, -28], wide: [26, 44], deep: [1.5, 6], size: [2.0, 5.0], beat: 5.5 }, { kind: "lantern", water: SEA, many: 10, at: [-226, -400], wide: [34, 60], deep: [1.5, 6], size: [2.2, 5.5], beat: 5.5 }, { kind: "lantern", water: SEA, many: 8, at: [262, -720], wide: [30, 60], deep: [1.5, 6], size: [2.2, 5.5], beat: 5.5 },
  ],
  gliders: [
    // (Along the canal: a flock for each stretch of it, so that there are always some where one walks.)
    ...[-120, -270, -420, -590, -740, -890].map((z) => ({ kind: "sailer", many: 30, sit: 0.4, size: [0.95, 1.5], air: { way: loop(-13, z + 66, 14, z - 66), high: [5, 20], wide: 6 }, rails: { every: 1, within: [-18, z, 78] }, on: { mast: [[1.26, 5.42, 0]], arch: [[0.92, 4.6, 3.8, Math.PI], [0.92, 4.6, -3.8]] }, within: [0, z, 78] })),
    { kind: "sailer", many: 28, air: { way: [[70, 0], [40, 66], [-30, 78], [-78, 20], [-60, -52], [30, -64]], high: [7, 28], wide: 10 }, rails: { every: 1, within: [0, 40, 130] } },
    { kind: "sailer", many: 16, air: { way: [[-60, -420], [-110, -350], [-210, -350], [-250, -430], [-200, -510], [-100, -500]], high: [26, 46], wide: 10 }, rails: { every: 1, within: [-150, -420, 90] } },
    // (These never come down: they sail in wide rounds over the sea between the towers.)
    { kind: "sailer", many: 12, sit: 0, size: [1.5, 2.1], air: { way: [[-150, 180], [-230, 20], [-190, -160], [-120, -60], [-90, 120]], high: [6, 46], wide: 18 } }, { kind: "sailer", many: 12, sit: 0, size: [1.5, 2.1], air: { way: [[150, 230], [240, 60], [200, -110], [110, -80], [95, 170]], high: [6, 46], wide: 18 } },
  ],
  giants: [bloom(40, 430, 120, { water: SEA })],
};

// AURALIS: a harbour with cottages round it, alone in deep clear water. Its gliders rest on ridges, lamps and buoys, and high up on the great light.
export const AURALIS = {
  shoals: [shoal({ many: 90, way: loop(-9, 20, 17, 40), deep: [0.4, 1.8] }), shoal({ many: 70, ring: { at: [12, 66], r: 3 }, deep: [0.4, 1.8] }), shoal({ many: 80, way: loop(-14, 58, -3, 92), deep: [0.4, 1.8] }), shoal({ many: 60, ring: { at: [-9, 30], r: 2.2 }, deep: [0.4, 1.6] }), shoal({ many: 120, ring: { at: [30, 100], r: 6 }, deep: [0.6, 3], size: [0.4, 0.8], speed: 1.2 }), family({ way: loop(6, 14, 14, 24) }), family({ way: loop(6, 48, 12, 60) }), family({ many: 5, way: loop(-6, 74, 1, 90) })],
  drifts: [{ kind: "lantern", many: 14, at: [4, 32], wide: [17, 15], deep: [0.4, 1.6], size: [0.35, 0.9], beat: 2.6 }, { kind: "lantern", many: 22, at: [4, 96], wide: [38, 36], deep: [0.5, 2.6], size: [0.5, 1.9], beat: 3.4 }],
  gliders: [{ kind: "sailer", size: [1.1, 1.8], many: 26, air: { way: [[50, 20], [30, 80], [-30, 76], [-52, 10], [-10, -30]], high: [14, 34], wide: 12 }, on: { twinlamp: [[0.5, 3.40, 0], [-0.5, 3.40, 0]], cottage0: [[-0.04, 5.36, -4.3], [-0.04, 4.48, 3.4]], cottage1: [[-2.39, 5.86, -4.7]], buoy: [[0, 2.27, 0]] } }, { kind: "sailer", size: [1.1, 1.8], many: 14, air: { way: [[60, -44], [6, 10], [-48, -44], [6, -98]], high: [42, 66], wide: 14 }, on: { beacon: [[0.12, 49.7, 0], [0.6, 48.7, 0.4, 1.6], [-0.7, 48.6, 0, -1.6], [0.6, 48.4, 1.0, 2.8], [-1.0, 48.3, 0.8, -2.2]] }, cliffs: { at: [0, -6], r: 90, high: [3, 60], many: 14 } }],
  giants: [bloom(60, 400, 110)],
};

// THE DROWNED COUNCIL: broken rings of arcades in water one can wade through; shoals between the columns, jellyfish where the old lamps still burn.
export const COUNCIL = {
  shoals: [shoal({ many: 90, way: loop(-14, 58, -7, 76) }), shoal({ many: 80, ring: { at: [12, 100], r: 2.6 } }), shoal({ many: 80, ring: { at: [-13, 128], r: 3 } }), shoal({ many: 90, way: [[36, 6], [28, 28], [6, 38], [-22, 32], [-38, 8], [-30, -24], [0, -38], [28, -26]] }), shoal({ many: 110, ring: { at: [-62, 24], r: 4 } }), shoal({ many: 90, ring: { at: [63, -12], r: 4 } }), family({ way: loop(7, 60, 12, 72) }), family({ way: loop(-11, 88, -7, 100) }), family({ many: 5, way: loop(8, 128, 13, 142) }), family({ way: loop(30, -8, 37, 6) })].map((one) => ({ ...one, deep: [0.25, 0.9] })),
  drifts: [{ kind: "lantern", many: 26, at: [0, 66], wide: [26, 34], deep: [0.3, 1.1], size: [0.35, 0.85], beat: 2.6 }, { kind: "lantern", many: 14, at: [0, 130], wide: [24, 26], deep: [0.3, 1.2], size: [0.4, 1.0], beat: 2.8 }, { kind: "lantern", many: 12, at: [-64, 0], wide: [10, 40], deep: [0.4, 1.2], size: [0.4, 1.1], beat: 2.8 }],
  // (The first of them over the way one walks in, the others over the great ring.)
  gliders: [{ kind: "sailer", size: [1.1, 1.8], many: 20, air: { way: [[22, 72], [16, 112], [-14, 120], [-24, 88], [-12, 56], [14, 50]], high: [14, 25], wide: 7 }, tops: { shapes: /^(pillar|pier|arcade)/, many: 30, high: [2.5, 14], within: [0, 84, 44] } }, { kind: "sailer", size: [1.1, 1.8], many: 24, air: { way: [[50, 30], [20, 96], [-34, 90], [-60, 10], [-20, -56], [44, -40]], high: [13, 34], wide: 13 }, tops: { shapes: /^(pillar|pier|arcade)/, many: 60, high: [2.5, 14] }, cliffs: { at: [0, 194], r: 60, high: [1, 20], many: 6 } }],
};

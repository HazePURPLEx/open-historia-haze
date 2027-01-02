/*! Open Historia — made worlds: an empty land of red table mountains © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nobody lives here. Dry, wide and still: table mountains in bands of red and cream, deep valleys, sand between them, thorns and rust-coloured crystals. One large, low sun.
export default {
  name: "Red tables", seed: 407, base: 0,
  sky: { clouds: { many: 12, high: [1500, 2400], wide: [700, 2200], tall: 0.16 }, top: "#2f7f9c", rim: "#e6c9ac", warm: "#ffc58a", far: 5600, deep: 420, light: { colour: "#ffe0b8", strong: 4.4, from: [27, 118] }, suns: [{ from: [27, 118], colour: "#ffd29a", wide: 0.052 }], shade: ["#b9d0e2", "#c08a6a", 1.2] },
  land: [
    { shape: "rolling", high: 14, wide: 420 },
    { shape: "dunes", high: 7, wide: 120 },
    { shape: "mesas", high: 230, wide: 1150, from: 0.565, ledges: 3 },
    { shape: "canyons", deep: 58, wide: 1500, broad: 0.045 },
    { shape: "stacks", every: 240, wide: [12, 34], high: [24, 95], chance: 0.45 },
  ],
  ground: [
    { colours: ["#cf9a68", "#ecc894"], wide: 70 },
    { skin: "gravel", colours: ["#a8563a", "#c67a50"], patch: [520, 0.46, 0.62], much: 0.85 },
    { skin: "gravel", colours: ["#7f7d4c", "#a59a60"], patch: [330, 0.55, 0.68], flat: [0.10, 0.03], much: 0.6 },
    { colours: ["#8a3a2a", "#dba27c"], steep: [0.14, 0.28], bands: 6.5 },
  ],
  dyes: { leaf: ["#6f7a3e", "#b9b063"], grass: ["#9a7f42", "#dcc27a"], bark: ["#5e4232", "#94694a"], accent: ["#cfa24e"], flower: ["#f2d05c", "#fff0c0", "#d2542f"], crystal: ["#a8402c", "#ffb48a"] },
  grows: [
    { net: "tall", shape: "rock", kinds: 2, every: 22, above: [-90, 300], level: 0.7, size: [0.5, 3.6], sink: 0.35, tints: ["#c98258", "#a8583a", "#dba878"], chance: 0.5 },
    { net: "tall", shape: "thorn", every: 13, above: [-90, 200], level: 0.5, patch: [90, 0.45, 0.62], size: [0.7, 1.9] },
    { net: "tall", shape: "shard", every: 20, above: [-90, 60], level: 0.8, patch: [120, 0.56, 0.66], size: [0.8, 3.2], sink: 0.1 },
    { net: "mid", shape: "bush", every: 7, above: [-90, 200], level: 0.5, patch: [50, 0.48, 0.64], size: [0.35, 0.9] },
    { net: "mid", shape: "fern", every: 6, above: [-90, 200], level: 0.6, patch: [40, 0.48, 0.62], size: [0.5, 1.2] },
    { net: "low", shape: "grass", every: 1.5, above: [-90, 200], level: 0.6, patch: [24, 0.44, 0.6], size: [0.6, 1.2] },
    { net: "low", shape: "flower", every: 4, above: [-90, 200], level: 0.5, patch: [18, 0.54, 0.64], size: [0.7, 1.2] },
  ],
};

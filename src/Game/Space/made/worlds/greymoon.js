/*! Open Historia — made worlds: a small moon without air © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// No air, no wind, no sound. Craters from kilometres to a step wide, dust in greys, browns and rust, and a ringed planet over the horizon that lights the shadows a little. Somebody was here: a small outpost whose lamps still burn, a ship that came down hard, a crack with ice.
export default {
  name: "The grey moon", seed: 219, base: 0, pull: 1.6,
  sky: { airless: true, heavens: { bodies: [{ skin: "jupiter", from: [26, 142], wide: 15, lean: 26, way: 70, spin: 0.66, rings: ["#d9c3a0", 1.34, 2.3, 0.95] }, { skin: "io", from: [41, 118], wide: 0.7, lean: 8 }], band: { lean: 62, way: 215, middle: 20, much: 1.6, heart: 1.2 }, gas: { from: [46, 205], wide: 0.42, much: 0.2, colours: ["#ff9d7a", "#4f9bb8"] } }, top: "#000000", rim: "#000000", warm: "#000000", far: 1e6, deep: 1e6, light: { colour: "#fff4e2", strong: 5.2, from: [17, 246] }, suns: [{ from: [17, 246], colour: "#fff3dc", wide: 0.013 }], shade: ["#8fa6c4", "#6a5a4a", 0.34] },
  land: [
    { shape: "rolling", high: 34, wide: 1300, turns: 6 },
    { shape: "craters", every: 3400, wide: [620, 1500], deep: 0.17, chance: 0.75, floor: 0.72, peak: 500, worn: 0.35 },
    { shape: "craters", every: 760, wide: [60, 290], deep: 0.24, chance: 0.7, floor: 0.85, worn: 0.6 },
    { shape: "craters", every: 170, wide: [10, 52], deep: 0.26, chance: 0.62, worn: 0.7 },
    { shape: "craters", every: 38, wide: [2.6, 9.5], deep: 0.24, chance: 0.55, worn: 0.7 },
    { shape: "rolling", high: 0.55, wide: 9, turns: 3 },
    { shape: "crack", from: [-150, 70], to: [40, 330], wide: 13, deep: 24 },
  ],
  ground: [
    { colours: ["#6f6a63", "#9d968b"], wide: 90 },
    { colours: ["#474b52", "#666a6e"], patch: [900, 0.47, 0.60], much: 0.85 },
    { colours: ["#8a5f43", "#b08a66"], patch: [360, 0.52, 0.66], much: 0.75 },
    { skin: "gravel", colours: ["#7d766c", "#a9a196"], patch: [46, 0.50, 0.64], much: 0.7 },
    { skin: "gravel", colours: ["#bdb7ab", "#e2dccf"], rays: [2, 5, 0.4], much: 0.8 },
    { skin: "gravel", colours: ["#b3ada1", "#d6d0c3"], rays: [3, 4, 0.22], much: 0.7 },
    { skin: "rock", colours: ["#5d564e", "#8f877b"], steep: [0.17, 0.32], wide: 30 },
    { skin: "rock", colours: ["#2f7795", "#bfe9f4"], within: 6, wide: 9 },
  ],
  dyes: { ice: ["#2c86b4", "#e2fbff"] },
  grows: [
    { net: "tall", shape: "block", kinds: 3, every: 26, above: [-900, 900], level: 0.8, patch: [170, 0.42, 0.62], size: [0.7, 5.2], sink: 0.35, tints: ["#8f877b", "#6b665f", "#a89a86"], chance: 0.6 },
    { net: "mid", shape: "block", kinds: 3, every: 7, above: [-900, 900], level: 0.9, patch: [60, 0.44, 0.62], size: [0.2, 0.95], sink: 0.3, tints: ["#8f877b", "#77716a", "#b0a28d", "#86614a"], chance: 0.6 },
    { net: "low", shape: "pebble", kinds: 2, every: 1.5, above: [-900, 900], patch: [16, 0.42, 0.62], size: [0.05, 0.2], sink: 0.25, tints: ["#8f877b", "#6b665f", "#b0a28d"], chance: 0.55 },
  ],
  finds: [
    { shape: "outpost", at: [40, 58], turn: -20, flat: 15 }, { shape: "mast", at: [57, 47], turn: 60 }, { shape: "panels", at: [20, 72], turn: 14 }, { shape: "rover", at: [25, 38], turn: 222 }, { shape: "crate", at: [33.5, 48.5], turn: 24 }, { shape: "crate", at: [35.1, 47.8], turn: 6 }, { shape: "crate", at: [34.2, 48.2], turn: 50, sink: -0.86, size: 0.9 },
    { shape: "wreck", at: [126, 92], turn: 152, flat: 20, sink: 0.9 }, { shape: "bell", at: [152, 70], turn: 30, sink: 0.6 },
  ],
  trails: [
    { shape: "print", along: [[-1, 3], [16, 28], [34, 45.5]], every: 0.78, sides: 1, aside: 0.12, soil: 0.5 },
    { shape: "print", along: [[38, 45], [70, 58], [112, 78]], every: 0.8, sides: 1, aside: 0.12, soil: 0.5 },
    { shape: "print", along: [[33, 50], [0, 80], [-52, 178]], every: 0.8, sides: 1, aside: 0.12, soil: 0.5 },
    { shape: "tread", along: [[25, 38], [60, 30], [100, 60], [116, 72]], every: 0.6, sides: 2, aside: 1.08, soil: 0.62 },
    { shape: "plate", kinds: 2, along: [[130, 102], [164, 146], [212, 210]], every: 5, loose: 13, size: [0.6, 2.4], sink: 0.1 },
    { shape: "ice", along: [[-138, 86], [-60, 170], [26, 312]], every: 9, loose: 7, size: [0.4, 1.7], sink: 0.2 },
  ],
};

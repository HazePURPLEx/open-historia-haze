/*! Open Historia — made worlds: which animals there are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each kind is one row: how it is built and what it is dyed with. A world says in its description who lives where (`wildlife`, see wildlife.js). A new kind for another world is a new row here.
export const FISH = {
  /** The hemmed runner: as long as a hand and a forearm, in shoals. A slate back with a line of gold light, turquoise hems. */
  runner: {
    body: { wide: 0.085, high: 0.075, front: 0.62 }, ribbons: [{ angle: 0.12, from: 0.14, to: 0.93, out: 0.15, back: 0.10, peak: 0.45 }, { angle: 0.35, from: 0.86, to: 1.0, out: 0.34, back: 0.95, tail: 1, waves: 0.8 }],
    dyes: { back: "#1f4a5c", side: "#86b9bd", belly: "#f4efe2", line: "#f2c76a", skin: "#4fb9b6", edge: "#f3e3bd", glow: "#5ff0e0", clear: 0.42 }, far: [15, 190],
  },
  /** The veil: long as an arm, alone or in families of a few. Bars of coral on cream, four veils that trail far behind it. */
  veil: {
    body: { wide: 0.105, high: 0.12, front: 0.55 }, ribbons: [{ angle: 0.62, from: 0.24, to: 0.98, out: 0.46, back: 0.95, tail: 0.75, waves: 1, peak: 0.6 }, { angle: -0.55, from: 0.30, to: 0.96, out: 0.34, back: 0.85, tail: 0.7, waves: 1, peak: 0.6 }, { angle: 1.32, from: 0.16, to: 0.80, out: 0.13, back: 0.35, waves: 0.6, peak: 0.4 }], feelers: 0.30,
    dyes: { back: "#7e2f33", side: "#e79a76", belly: "#fbf3e4", line: "#f7dfb4", skin: "#ec8f74", edge: "#fff0d8", glow: "#ffb070", bars: 6, clear: 0.24 }, far: [18, 80],
  },
};
export const BELLS = {
  /** The lantern bell: clear as glass by day; from dusk on its beat runs as light from its heart to its hem. */
  lantern: { dyes: { skin: "#cfeae6", rib: "#f6fbf6", heart: "#4aa6ff", heart2: "#5cf0a8", band: "#f3c3a6", glow: "#3fe6e0", glow2: "#ffbf74" }, far: [30, 260] },
};
export const BIRDS = {
  /** The twin wing: a sea bird as large as a gull, with four narrow wings and two long quills for a tail. Pearl white, petrol at the ends of its wings, a throat that turns from blue to green. */
  twinwing: { dyes: { white: "#f6f1e6", back: "#7f9aa8", tip: "#123f4c", band: "#d9a441", neck: "#2a78b8", neck2: "#2fae82", beak: "#c9694a", leg: "#6f5a52", glow: "#5ff0dc" }, far: [26, 420] },
};

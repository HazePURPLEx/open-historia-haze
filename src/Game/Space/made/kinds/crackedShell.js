/*! Open Historia — made worlds: a cracked shell © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A shell of ice over a deep dark sea. Tides bend it until it cracks, and what seeps up freezes rust red along every crack; where it broke through, rafts of ice stand on edge, and here and there the sea still breathes out.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), [dark, red] = p.pick([["#5e2c1a", "#a05a3a"], ["#6a3a22", "#b0704a"], ["#5a2a26", "#96544a"]]), [low, high] = p.pick([["#cfc4b0", "#faf5ea"], ["#d2cbc0", "#f8f6f0"], ["#c8bca4", "#f4ecd8"]]), half = p.span(17, 23), say = {
    name: "Cracked shell", seed: p.seed, base: 0, pull: p.span(1.6, 3.4), skins: ["snow", "ice", "rock", "gravel"], own: { look: "ice", colours: ["#2a5f78", "#a8d4dc"], drift: high, blows: [wind, 0.2] },
    sky: skyOf(p, { high: [7, 11], strong: 4.6, far: 4800, deep: 260, haze: "#f0d2b8", top: "#4c6c9c", shade: ["#9fb4cc", "#c0ae94", 0.7] }),
    land: [{ shape: "rolling", high: p.span(5, 9), wide: 1300 }, { shape: "veins", high: p.span(9, 13), wide: p.span(620, 860), half, nets: 2, dip: 1 }, { shape: "veins", high: p.span(2, 3), wide: p.span(190, 260), half: 9, nets: 2, dip: 0.9 }, { shape: "pieces", wide: p.span(60, 90), rim: -0.7, edge: 3.2, odd: 1.3, slope: 9 }, { shape: "rolling", high: 0.35, wide: 9, turns: 3 }],
    ground: [{ skin: "snow", colours: [low, high], wide: 100 }, { skin: "snow", colours: ["#c2cdd2", "#e6ecee"], patch: [300, 0.50, 0.62], much: 0.7 }, { skin: "ice", colours: ["#7fa8b4", "#d4e6e6"], patch: [230, 0.58, 0.64], flat: [0.08, 0.03], own: 0.8 }, { skin: "gravel", colours: [red, "#d0a284"], where: [3, "seam"], much: 0.65 }, { skin: "gravel", colours: [dark, red], where: [2, "vein"], much: 0.75 }, { skin: "gravel", colours: [dark, red], where: [1, "vein"], much: 0.9 }],
    dyes: { ice: ["#3a7c98", "#b4dce4"], top: [low, high], stain: [dark, red] }, grows: [
      { net: "tall", shape: "raft", kinds: 2, every: 40, above: [-900, 900], level: 0.4, patch: [360, 0.54, 0.61], size: [1.6, 7], sink: 0.02, chance: 0.75 }, { net: "tall", shape: "iceblock", kinds: 2, every: 17, above: [-900, 900], level: 0.6, patch: [170, 0.52, 0.62], size: [0.4, 1.9], sink: 0.3, chance: 0.6 },
      { net: "mid", shape: "block", kinds: 3, every: 6, above: [-900, 900], level: 0.8, patch: [50, 0.48, 0.60], size: [0.12, 0.6], sink: 0.3, tints: [high, low, red, "#b4c8cc"], chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.5, above: [-900, 900], patch: [16, 0.46, 0.60], size: [0.03, 0.14], sink: 0.2, tints: [high, low, red], chance: 0.55 },
    ],
  };
  const at = p.span(0, 6.28); say.plumes = Array.from({ length: 4 }, (_, n) => { const a = at + n * 1.7, d = p.span(500, 1700); return { at: [Math.cos(a) * d, Math.sin(a) * d], y: -6, high: p.span(420, 800), wide: p.span(40, 80), lean: 0.05, up: 0.05, colour: "#f4f6f8" }; });
  return settled(say, p, [{ shape: "raft0", near: [40, 66], size: [10, 14], level: 0.35, sink: 0.02, with: [{ shape: ["raft0", "raft1"], many: 5, near: [-1, 18], size: [2, 6], sink: 0.02 }, { shape: ["iceblock0", "iceblock1"], many: 9, near: [-2, 14], size: [0.5, 2.2], sink: 0.25 }] }, { shape: "raft1", near: [60, 130], size: [7, 12], level: 0.4, sink: 0.02, part: 60, with: [{ shape: ["iceblock0", "iceblock1"], many: 6, near: [-1, 12], size: [0.6, 2.4], sink: 0.25 }] }, ...traces(p, "#d8d0c0")], { facing: [28, 46] });
};

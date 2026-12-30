/*! Open Historia — made worlds: a furrowed moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A shell of ice that the pull of its giant tore open and froze again, over and over: band across band of long ridges, bright where it is young and grey where it is old, with cliffs of blue ice between them.
import { between, settled, skyOf, traces, underGiant } from "./parts.js";

export default (known) => {
  const { p, toward, free, sunWay, shine } = underGiant(known), [low, mid, high] = p.pick([["#6b645a", "#a59c8e", "#d8d2c6"], ["#5c6066", "#979da2", "#d2d7da"], ["#746555", "#ac9a84", "#e0d4c2"]]), blue = p.pick([["#2f7090", "#bfe0ea"], ["#3a6a98", "#c6daee"], ["#2c7a86", "#c0e6e6"]]), say = {
    name: "Furrowed moon", seed: p.seed, base: 0, pull: p.span(1.2, 1.9), skins: ["snow", "gravel", "rock", "ice"], own: { look: "ice", colours: blue, drift: high, blows: [0, 0] },
    sky: skyOf(p, { seen: 0.84, high: [8, 13], sunWay, shade: [between(shine, "#8fa6c4", 0.35), high, 0.5] }),
    land: [{ shape: "rolling", high: p.span(16, 28), wide: 1500, turns: 4 }, { shape: "furrows", high: p.span(54, 80), wide: p.span(200, 270), many: 3, some: 0.60 }, { shape: "canyons", deep: p.span(110, 150), wide: p.span(2300, 3000), broad: 0.085 }, { shape: "craters", every: 1100, wide: [70, 260], deep: 0.22, chance: 0.4, floor: 0.8, worn: 0.3 }, { shape: "rolling", high: 0.5, wide: 10, turns: 3 }],
    ground: [{ colours: [mid, high], wide: 90 }, { skin: "gravel", colours: [low, mid], patch: [900, 0.48, 0.56], much: 0.9 }, { skin: "gravel", colours: [low, mid], patch: [70, 0.54, 0.64], much: 0.6 }, { colours: ["#e4ecef", "#fbfcfc"], rays: [3, 5, 0.5], much: 0.9 }, { skin: "ice", colours: ["#6f9db0", "#d8ebf0"], steep: [0.17, 0.30], own: 0.55 }],
    dyes: { ice: ["#4f90ac", "#d2ecf2"] }, grows: [
      { net: "tall", shape: "iceblock", kinds: 2, every: 30, above: [-900, 900], level: 0.7, patch: [240, 0.48, 0.60], size: [0.6, 5], sink: 0.25, chance: 0.6 }, { net: "tall", shape: "crag", kinds: 3, every: 34, above: [-900, 900], level: 0.7, patch: [180, 0.50, 0.62], size: [0.5, 3], sink: 0.35, tints: [low, mid], chance: 0.5 },
      { net: "mid", shape: "block", kinds: 3, every: 6.5, above: [-900, 900], level: 0.9, patch: [54, 0.46, 0.60], size: [0.12, 0.6], sink: 0.3, tints: [low, mid, high, "#eef4f5"], chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.4, above: [-900, 900], patch: [16, 0.44, 0.60], size: [0.03, 0.13], sink: 0.2, tints: [low, mid, high], chance: 0.6 },
    ],
  };
  return settled(say, p, [{ shape: "serac0", near: [40, 90], size: [14, 22], level: 0.45, sink: 0.08, with: [{ shape: ["iceblock0", "iceblock1"], many: 9, near: [0, 16], size: [0.8, 4], sink: 0.2, level: 0.6 }] }, { shape: "fangs0", near: [26, 60], size: [5, 9], level: 0.45, sink: 0.08, part: 60 }, { shape: "serac1", near: [110, 240], size: [16, 28], level: 0.5, sink: 0.1, part: 70 }, ...traces(p, "#a8a294")], { over: 60, brink: true, toward, free });
};

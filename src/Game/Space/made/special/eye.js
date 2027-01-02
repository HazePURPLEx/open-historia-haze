/*! Open Historia — made worlds: the eye, Teegarden's Star b © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: the rim of the eye. Its star stands over one spot for ever and has melted one round sea there; everything else is ice. He arrives where the ice breaks up: flat floes with blue edges, dark leads of water between them, more water towards the star, which hangs low and never moves.
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const sky = skyOf(p, { high: [15, 16], strong: 5.0, far: 6200, deep: 260, own: true, haze: "#f3cdb8", top: "#2a7f9e", clouds: { many: 34, high: [500, 1500], wide: [900, 2800], tall: 0.26, ring: [3600, 11000] }, shade: ["#8fc0d8", "#7fb0bc", 1.0], ripples: 0.25 }), sun = sky.light.from[1], to = (sun * Math.PI) / 180;
  const wide = { shape: "rifts", wide: 330, half: 58, deep: 15, odd: 0.5, some: 0.92 }, say = {
    name: "The eye", seed: p.seed, base: 2.3, skins: ["snow", "ice", "rock", "gravel"], own: { look: "ice", colours: ["#0e6a80", "#a6e2e6"], drift: "#ffffff", blows: [sun, 0.45] }, sea: { at: 0, colour: "#0f7480", drink: [0.16, 0.030, 0.028], foam: "#eafafa" }, sky,
    land: [wide, { shape: "rifts", wide: 92, half: 10, deep: 12, odd: 0.35, some: 0.62, aside: { ...wide, seed: p.seed + 101 } }, { shape: "pieces", wide: 27, rim: 0.35, edge: 1.1, odd: 0.10, slope: 3 }, { shape: "rolling", high: 0.16, wide: 9, turns: 3 }, { shape: "coast", deep: 16, wide: 900, way: to, off: 700 }],
    ground: [{ skin: "snow", colours: ["#dbe7ee", "#fbfdfe"], wide: 70 }, { skin: "ice", colours: ["#57b0bf", "#b4e4e8"], patch: [150, 0.52, 0.60], flat: [0.12, 0.05], own: 0.9 }, { skin: "snow", colours: ["#c3d9e4", "#e6f0f4"], patch: [60, 0.54, 0.66], much: 0.6 }, { skin: "ice", colours: ["#1f8ea0", "#8fdde2"], steep: [0.16, 0.32], own: 0.85 }, { skin: "ice", colours: ["#0f6f80", "#3aa9b4"], below: [0.5, -0.4], own: 0.5 }],
    dyes: { ice: ["#1f8ea0", "#c4eef0"], top: ["#dde8ee", "#fbfdfe"], stain: ["#2a7f90", "#7fcdd4"] }, grows: [
      { net: "tall", shape: "raft", kinds: 2, every: 44, above: [0.6, 30], level: 0.5, patch: [240, 0.48, 0.58], size: [1.2, 4.6], sink: 0.10, chance: 0.6 }, { net: "tall", shape: "berg", kinds: 2, every: 190, above: [-40, -6], size: [9, 40], sink: 0.16, afloat: true, chance: 0.5 }, { net: "tall", shape: "iceblock", kinds: 2, every: 16, above: [0.6, 30], level: 0.6, patch: [110, 0.50, 0.62], size: [0.4, 1.8], sink: 0.3, chance: 0.5 },
      { net: "mid", shape: "floe", kinds: 2, every: 11, above: [-40, -2], patch: [70, 0.44, 0.56], size: [0.8, 3.6], sink: 0.02, afloat: true, chance: 0.75 }, { net: "low", shape: "frostflower", kinds: 2, every: 2.6, above: [0.8, 30], level: 0.4, patch: [22, 0.54, 0.62], size: [0.10, 0.26], chance: 0.8 },
    ],
    weather: { kind: "snow", many: 500, colour: "#ffffff", wind: [sun, 1.6] },
  };
  return settled(say, p, [{ shape: "raft0", near: [26, 44], size: [5.5, 7], level: 0.35, sink: 0.10, over: 1, with: [{ shape: ["raft0", "raft1"], many: 5, near: [0, 12], size: [1.4, 3.6], sink: 0.12 }, { shape: ["iceblock0", "iceblock1"], many: 8, near: [0, 10], size: [0.4, 1.4], sink: 0.25 }] }, { shape: "raft1", near: [40, 90], size: [4, 6], level: 0.4, sink: 0.10, over: 1, part: 60 }, { shape: "raft0", near: [70, 150], size: [5, 8], level: 0.4, sink: 0.10, over: 1, part: 50 }], { water: [8, 60, 1], facing: [24, 40] });
};

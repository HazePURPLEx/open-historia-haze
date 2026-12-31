/*! Open Historia — made worlds: a snowball © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Frozen to the last drop: a sea whose last waves stand where they broke, snow in long soft drifts, and rocks that carry it like pillows.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const way = p.span(0, 3.1), wind = (way * 180) / Math.PI + 90, cold = p.pick(["#b9ccd9", "#c0cbdc", "#b4d0d6"]), rock = p.pick(["#5a5f66", "#6a625c", "#4e5a62"]), say = {
    name: "Snowball", seed: p.seed, base: 0, skins: ["snow", "ice", "rock", "gravel"], own: { look: "ice", colours: ["#4a86a8", "#bfe2ee"], drift: "#ffffff", blows: [wind, 0.6] },
    sky: skyOf(p, { high: [7, 11], strong: 4.4, far: 4400, deep: 220, haze: "#f4d2c4", top: "#5c88c4", shade: ["#8fb4de", "#b4ccdc", 0.95] }),
    land: [{ shape: "downs", high: p.span(50, 100), wide: p.span(1000, 1500) }, { shape: "stacks", every: p.span(700, 1000), wide: [40, 110], high: [30, 120], chance: 0.4 }, { shape: "dunes", high: p.span(9, 17), wide: p.span(150, 230), way }, { shape: "dunes", high: p.span(1.4, 2.4), wide: p.span(24, 36), way: way + p.span(0.2, 0.5) }, { shape: "rolling", high: 0.25, wide: 5, turns: 3 }],
    ground: [{ skin: "snow", colours: ["#dfe8ef", "#fbfdfe"], wide: 120 }, { skin: "snow", colours: [cold, "#e2ebf1"], patch: [190, 0.50, 0.66], much: 0.75 }, { skin: "snow", colours: ["#a9c3d4", "#cfdfe9"], steep: [0.05, 0.18], much: 0.7 }, { skin: "ice", colours: ["#6fa8c4", "#cfe8f2"], patch: [420, 0.58, 0.64], flat: [0.07, 0.03], own: 0.85 }, { skin: "rock", colours: [rock, "#8f979c"], steep: [0.32, 0.46], much: 0.9 }],
    dyes: { ice: ["#4f94b4", "#cdeaf4"] }, grows: [
      { net: "tall", shape: "wave", kinds: 2, every: 74, above: [-900, 900], level: 0.35, patch: [420, 0.50, 0.58], size: [2, 8], sink: 0.03, chance: 0.8 }, { net: "tall", shape: "snowcap", kinds: 2, every: 48, above: [-900, 900], level: 0.45, patch: [260, 0.46, 0.60], size: [1, 5], sink: 0.05, tints: [rock, "#7c8186"], chance: 0.7 }, { net: "tall", shape: "snowcap", kinds: 2, every: 22, above: [-900, 900], level: 0.5, patch: [90, 0.52, 0.62], size: [0.4, 1.6], sink: 0.10, tints: [rock, "#7c8186"], chance: 0.6 },
      { net: "mid", shape: "block", kinds: 3, every: 7, above: [-900, 900], level: 0.7, patch: [50, 0.50, 0.62], size: [0.1, 0.45], sink: 0.35, tints: ["#eef4f8", "#c8dae6", rock], chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.8, above: [-900, 900], patch: [16, 0.52, 0.66], size: [0.03, 0.12], sink: 0.25, tints: ["#f4f8fb", "#cfdfe9"], chance: 0.5 },
    ],
    weather: { kind: "snow", many: 1800, colour: "#ffffff", wind: [wind, 2.6] },
  };
  return settled(say, p, [{ shape: "wave0", near: [34, 58], size: [10, 15], tall: [1.2, 1.5], level: 0.35, sink: 0.03, broad: 90, foot: 0.8, with: [{ shape: ["wave0", "wave1"], many: 3, near: [6, 34], size: [3, 7], sink: 0.03, level: 0.35 }] }, { shape: "wave1", near: [60, 140], size: [8, 14], tall: [1.1, 1.5], level: 0.4, sink: 0.03, part: 70, foot: 0.8 }, { shape: "snowcap1", near: [18, 50], size: [3, 5], level: 0.35, sink: 0.04, tint: rock, part: 60, with: [{ shape: ["snowcap0", "snowcap1"], many: 7, near: [0, 12], size: [0.8, 2.8], sink: 0.06, tint: [rock, "#7c8186"] }] }, ...traces(p, "#dfe6ea")], { facing: [28, 48] });
};

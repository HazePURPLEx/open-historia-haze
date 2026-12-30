/*! Open Historia — made worlds: blue glaciers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Ice in motion: white backs of snow, cracks one could fall into, towers of blue ice where it broke, and bare places where one sees metres down.
import { by, settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const way = p.span(0, 3.1), wind = p.span(0, 360), deep = p.pick(["#0d4a70", "#0a5a78", "#1a4a86"]), pale = "#8fd0e6", say = {
    name: "Blue glaciers", seed: p.seed, base: 0, skins: ["snow", "ice", "rock", "gravel"], own: { look: "ice", colours: [deep, pale], drift: "#ffffff", blows: [wind, 0.55] },
    sky: skyOf(p, { high: [9, 14], strong: 4.5, far: 5200, deep: 300, haze: "#f0d4c4", top: "#2f5fa8", clouds: { many: 12, high: [1500, 2600], wide: [800, 2400], tall: 0.15 }, shade: ["#7fb0e8", "#9fc6dc", 0.95] }),
    land: [{ shape: "downs", high: p.span(60, 110), wide: 1500 }, { shape: "ridges", high: p.span(190, 330), wide: p.span(1300, 1900), some: p.span(0.34, 0.5), turns: 6 }, { shape: "blades", high: p.span(16, 34), wide: p.span(70, 120), long: 5, way, some: 0.42, lean: 0.60 }, { shape: "crevasses", deep: p.span(18, 30), wide: p.span(52, 76), long: 7, way: way + 1.3, some: p.span(0.42, 0.56), half: 0.17 }, { shape: "rolling", high: 1.1, wide: 26, turns: 4 }],
    ground: [{ skin: "snow", colours: ["#cfdde8", "#f4f8fb"], wide: 90 }, { skin: "snow", colours: ["#b4cbdc", "#d6e4ee"], patch: [260, 0.52, 0.66], much: 0.7 }, { skin: "ice", colours: ["#2f86ac", "#7fc4dc"], patch: [760, 0.50, 0.565], flat: [0.20, 0.09], own: 1 }, { skin: "snow", colours: ["#dfe9f0", "#f6fafc"], patch: [210, 0.54, 0.68], flat: [0.2, 0.08], much: 0.9 }, { skin: "ice", colours: ["#2a7ea6", "#8fd0e6"], steep: [0.15, 0.30], bands: 3.4, own: 0.9 }],
    dyes: { ice: [by(deep, 1.25), "#a6dcee"] }, grows: [
      { net: "tall", shape: "serac", kinds: 2, every: 58, above: [-900, 900], level: 0.45, patch: [260, 0.52, 0.62], size: [3, 13], sink: 0.08, chance: 0.75 }, { net: "tall", shape: "iceblock", kinds: 2, every: 21, above: [-900, 900], level: 0.6, patch: [120, 0.5, 0.62], size: [0.5, 2.6], sink: 0.3, chance: 0.6 }, { net: "tall", shape: "fangs", kinds: 2, every: 10, above: [-900, 900], level: 0.35, patch: [150, 0.57, 0.63], size: [0.8, 2.3], sink: 0.05, chance: 0.9 },
      { net: "mid", shape: "iceblock", kinds: 2, every: 6, above: [-900, 900], level: 0.8, patch: [40, 0.5, 0.64], size: [0.12, 0.6], sink: 0.3, chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.7, above: [-900, 900], patch: [16, 0.5, 0.64], size: [0.03, 0.13], sink: 0.2, tints: ["#d8ecf4", "#9fd0e2"], chance: 0.5 },
    ],
    weather: { kind: "snow", many: 2200, colour: "#ffffff", wind: [wind, 3.2] },
  };
  return settled(say, p, [{ shape: "serac1", near: [52, 86], size: [11, 15], tall: [1.4, 1.9], level: 0.4, sink: 0.06, with: [{ shape: ["iceblock0", "iceblock1"], many: 8, near: [0, 14], size: [0.7, 3], sink: 0.25 }] }, { shape: "serac0", near: [90, 170], size: [9, 15], tall: [1.4, 2.2], level: 0.4, sink: 0.06, part: 60, with: [{ shape: ["iceblock0", "iceblock1"], many: 6, near: [0, 16], size: [1, 4], sink: 0.25 }] }, ...traces(p, "#dfe8ee")], { facing: [32, 54] });
};

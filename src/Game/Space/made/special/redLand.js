/*! Open Historia — made worlds: red land and blue seas, Alpha Centauri IV © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: a red desert that runs down into a warm blue sea. Table mountains stand with their feet in the water, and the two colours never mix.
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const wind = p.span(0, 360), [deep, red, pale] = ["#76331f", "#96512f", "#c98a60"], tones = [red, "#8a4a30", "#5a3020"], say = {
    name: "Red land", seed: p.seed, base: 3, skins: ["sand", "gravel", "rock", "stone"], own: { look: "layered", colours: ["#5e2c1c", "#c27a50"], drift: pale, blows: [wind, 0.4] }, sea: { at: 0, colour: "#0a6ea0", drink: [0.34, 0.060, 0.030], foam: "#fdf4ea" },
    sky: skyOf(p, { own: true, high: [17, 20], strong: 4.9, far: 9000, deep: 320, haze: "#dccfc4", top: "#1f78ae", ripples: 0.3, clouds: { many: 30, high: [900, 1900], wide: [700, 2400], tall: 0.3 }, shade: ["#9cc0d8", "#a8603c", 1.0] }),
    land: [{ shape: "rolling", high: 15, wide: 1500, turns: 4 }, { shape: "mesas", high: 130, wide: 900, from: 0.57, ledges: 3 }, { shape: "stacks", every: 230, wide: [22, 60], high: [30, 105], chance: 0.55 }, { shape: "coast", deep: 20, wide: 700, way: 0.9, off: 250 }, { shape: "dunes", high: 0.5, wide: 24, way: (wind * Math.PI) / 180 }, { shape: "rolling", high: 0.25, wide: 6, turns: 3 }],
    ground: [{ skin: "sand", colours: [red, pale], wide: 90 }, { skin: "sand", colours: [deep, red], patch: [200, 0.50, 0.62], much: 0.75 }, { skin: "gravel", colours: ["#7a3d26", "#a8683f"], patch: [90, 0.55, 0.64], much: 0.7 }, { skin: "sand", colours: ["#e0ae8c", "#f2d0b0"], below: [2.2, 0.8] }, { skin: "sand", colours: ["#a86c4c", "#c48c68"], below: [0.5, 0.05], much: 0.85 }, { skin: "rock", colours: [deep, "#b8704a"], steep: [0.18, 0.32], strata: 7 }],
    dyes: {}, grows: [
      { net: "tall", shape: "crag", kinds: 3, every: 32, above: [-2, 400], level: 0.7, patch: [160, 0.48, 0.60], size: [0.6, 4], sink: 0.35, tints: tones, chance: 0.55 }, { net: "tall", shape: "hoodoo", kinds: 3, every: 130, above: [3, 90], level: 0.4, patch: [360, 0.52, 0.62], size: [7, 22], sink: 0.03, tints: ["#a85c38", red], chance: 0.55 },
      { net: "mid", shape: "block", kinds: 3, every: 6.5, above: [-1, 400], level: 0.9, patch: [48, 0.46, 0.60], size: [0.12, 0.7], sink: 0.3, tints: tones, chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-0.6, 400], patch: [14, 0.44, 0.60], size: [0.03, 0.14], sink: 0.2, tints: [...tones, pale], chance: 0.6 },
    ],
  };
  return settled(say, p, [{ shape: "arch1", near: [110, 190], size: [34, 46], broad: true, level: 0.8, over: -6, under: 2.5, sink: 0.08, tint: "#a85c38", feet: [[-0.80, 0, 0.22], [0.80, 0, 0.22]], part: 30 }, { shape: "crag1", near: [30, 70], size: [3, 5], level: 0.5, sink: 0.25, tint: red, part: 60 }, { shape: "hoodoo1", near: [70, 160], size: [16, 24], level: 0.5, over: 1, sink: 0.03, tint: red, part: 70 }], { water: [10, 90, 1], facing: [70, 120] });
};

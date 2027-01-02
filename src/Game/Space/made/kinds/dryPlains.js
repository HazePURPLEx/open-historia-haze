/*! Open Historia — made worlds: dry plains © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Grass the colour of straw as far as one sees, and it moves; a flat-headed tree here and there, piles of great round stones to climb, dry pans of cracked mud, and a very large sky.
import { between, settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), [low, mid, high] = p.pick([["#8a7038", "#bc9c56", "#dcc488"], ["#7c6c3c", "#ac985a", "#d2c08c"], ["#946c34", "#c89a52", "#e4c080"]]), stone = p.pick([["#9a8068", "#b89a7c", "#7a6452"], ["#8e8478", "#aea292", "#6c645a"]]), say = {
    name: "Dry plains", seed: p.seed, base: 0, skins: ["grass", "gravel", "rock", "plates"], own: { look: "dry", drift: high, blows: [wind, 0.35] },
    sky: skyOf(p, { high: [11, 16], strong: 5.0, far: 5000, deep: 240, haze: "#f4dcae", top: "#3f78b0", clouds: { many: 40, high: [1100, 2100], wide: [600, 2400], tall: 0.36 }, shade: ["#b4c8dc", "#b09458", 1.08] }),
    land: [{ shape: "rolling", high: p.span(9, 14), wide: 1100 }, { shape: "stacks", every: p.span(700, 1000), wide: [60, 150], high: [26, 80], chance: 0.42 }, { shape: "craters", every: 260, wide: [26, 60], deep: 0.05, chance: 0.4, floor: 0.7 }, { shape: "rolling", high: 0.5, wide: 12, turns: 3 }],
    ground: [{ skin: "grass", colours: [mid, high], wide: 110 }, { skin: "grass", colours: [low, mid], patch: [280, 0.46, 0.62], much: 0.85 }, { skin: "grass", colours: ["#7c7a3a", "#a89c50"], patch: [170, 0.58, 0.70], much: 0.7 }, { skin: "gravel", colours: ["#94744c", "#c0a074"], patch: [60, 0.60, 0.68], much: 0.8 }, { skin: "rock", colours: [stone[2], stone[1]], steep: [0.24, 0.40], strata: 10 }],
    dyes: { leaf: ["#41492c", "#767748"], grass: [between(low, "#5c5a3f", 0.3), between(high, "#c8b88c", 0.3)], bark: ["#54453a", "#8c7664"], accent: [high] }, grows: [
      { net: "tall", shape: "umbrella", kinds: 2, every: 48, above: [-900, 900], level: 0.35, patch: [420, 0.42, 0.60], size: [0.9, 1.7], sink: 0.02, chance: 0.55 }, { net: "tall", shape: "eggs", kinds: 2, every: 34, above: [-900, 900], level: 0.7, patch: [230, 0.52, 0.62], size: [0.8, 6], sink: 0.12, tints: stone, chance: 0.65 }, { net: "tall", shape: "mound", kinds: 2, every: 44, above: [-900, 900], level: 0.35, patch: [260, 0.48, 0.60], size: [0.7, 2.6], sink: 0.02, tints: ["#a8875c", "#8e6e48"], chance: 0.6 },
      { net: "mid", shape: "bush", every: 9, above: [-900, 900], level: 0.6, patch: [70, 0.54, 0.64], size: [0.5, 1.2], chance: 0.7 }, { net: "mid", shape: "tussock", every: 2.6, above: [-900, 900], level: 0.6, patch: [60, 0.40, 0.56], size: [0.7, 1.4], chance: 0.8 }, { net: "low", shape: "grass", every: 0.84, above: [-900, 900], level: 0.7, patch: [26, 0.36, 0.48], size: [0.7, 1.5] }, { net: "low", shape: "pebble", kinds: 2, every: 1.8, above: [-900, 900], patch: [15, 0.48, 0.62], size: [0.03, 0.13], sink: 0.2, tints: stone, chance: 0.5 },
    ],
    weather: { kind: "dust", many: 400, colour: high, wind: [wind, 2.2] },
  };
  return settled(say, p, [{ shape: "eggs0", near: [36, 60], size: [9, 13], level: 0.35, sink: 0.08, tint: stone[0], foot: 0.5, with: [{ shape: ["eggs0", "eggs1"], many: 7, near: [-1, 12], size: [1.4, 5], sink: 0.10, tint: stone }] }, { shape: "umbrella0", near: [30, 60], size: [1.7, 2.2], level: 0.3, sink: 0.02, room: 5, part: 45 }, { shape: "balanced1", near: [60, 130], size: [6, 9], level: 0.35, sink: 0.05, tint: stone[1], part: 70 }, ...traces(p, "#b89a7c")], { facing: [34, 58] });
};

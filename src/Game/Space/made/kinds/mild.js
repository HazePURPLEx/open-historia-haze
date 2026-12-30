/*! Open Historia — made worlds: a mild green world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Round hills under soft grass, trees that hold their leaves up like open hands, still ponds with reeds, flowers, and warm grey rocks that somebody could have put there but nobody did.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), [leafA, leafB, grassA, grassB] = p.pick([["#324c2e", "#69814f", "#465a36", "#7b8a5c"], ["#2e4a38", "#668560", "#425a3e", "#748b62"], ["#43512c", "#79854d", "#4e5a34", "#878c5c"]]), bloom = p.pick([["#e8c84a", "#f6efd4", "#d9783a"], ["#e6e2d4", "#d86a5a", "#f0c860"], ["#5f8fd0", "#f0ecd8", "#e8b84a"]]), stone = ["#8a8474", "#a59c86", "#6e6a5e"], say = {
    name: "Mild", seed: p.seed, base: 5, skins: ["grass", "gravel", "rock", "sand"], sea: { at: 0, colour: "#4a7c7c", drink: [0.20, 0.09, 0.09], foam: "#f2f6f0" },
    sky: skyOf(p, { high: [13, 19], strong: 4.7, far: 4600, deep: 240, haze: "#f0e0c0", top: "#3f78b8", clouds: { many: 34, high: [800, 1600], wide: [500, 1800], tall: 0.4 }, shade: ["#b2cbe0", "#8a8c62", 1.12] }),
    land: [{ shape: "downs", high: p.span(70, 130), wide: p.span(900, 1300) }, { shape: "rolling", high: p.span(7, 10), wide: 330 }, { shape: "canyons", deep: 9, wide: p.span(900, 1300), broad: 0.05 }, { shape: "rolling", high: 0.5, wide: 14, turns: 3 }],
    ground: [{ skin: "grass", colours: [grassA, grassB], wide: 90 }, { skin: "grass", colours: ["#4a5a2a", "#7c843e"], patch: [260, 0.46, 0.62], much: 0.8 }, { skin: "grass", colours: ["#93854a", "#b8a868"], patch: [130, 0.60, 0.72], much: 0.45 }, { skin: "gravel", colours: ["#6a5c42", "#94825e"], patch: [60, 0.64, 0.70], much: 0.7 }, { skin: "rock", colours: [stone[2], stone[1]], steep: [0.26, 0.42], strata: 7 }, { skin: "gravel", colours: ["#5c5440", "#9a8c6c"], below: [0.9, 0.1], much: 0.9 }],
    dyes: { leaf: [leafA, leafB], grass: [grassA, grassB], bark: ["#5e4e40", "#9a8670"], flower: bloom, accent: [bloom[0]] }, grows: [
      { net: "tall", shape: "umbrella", kinds: 2, every: 21, above: [1.4, 400], level: 0.5, patch: [210, 0.50, 0.62], size: [0.8, 1.5], sink: 0.02, chance: 0.6 }, { net: "tall", shape: "crown", kinds: 2, every: 29, above: [1, 60], level: 0.6, patch: [160, 0.54, 0.64], size: [0.7, 1.2], chance: 0.6 }, { net: "tall", shape: "eggs", kinds: 2, every: 40, above: [0.4, 400], level: 0.6, patch: [180, 0.48, 0.60], size: [0.6, 3.2], sink: 0.2, tints: stone, chance: 0.5 },
      { net: "mid", shape: "bush", every: 9, above: [1, 400], level: 0.7, patch: [46, 0.52, 0.64], size: [0.6, 1.6], chance: 0.8 }, { net: "mid", shape: "reed", every: 2.6, above: [-0.7, 0.5], level: 0.5, patch: [24, 0.42, 0.56], size: [0.6, 1.1], chance: 0.85 }, { net: "mid", shape: "fern", every: 5, above: [0.8, 60], level: 0.7, patch: [26, 0.52, 0.64], size: [0.6, 1.2] },
      { net: "low", shape: "grass", every: 0.92, above: [0.7, 400], level: 0.8, patch: [30, 0.38, 0.50], size: [0.45, 1.05] }, { net: "low", shape: "flower", every: 2.1, above: [0.9, 400], level: 0.6, patch: [15, 0.50, 0.60], size: [0.8, 1.4] },
    ],
    weather: { kind: "spores", many: 260, colour: "#fff4d0", wind: [wind, 0.8] },
  };
  return settled(say, p, [{ shape: "umbrella0", near: [26, 44], size: [1.7, 2.1], level: 0.35, sink: 0.02, room: 5, with: [{ shape: ["eggs0", "eggs1"], many: 4, near: [3, 9], size: [0.6, 1.6], sink: 0.2, tint: stone }] }, { shape: "balanced0", near: [50, 120], size: [5, 8], level: 0.35, sink: 0.05, tint: stone[1], part: 60 }, { shape: "umbrella1", near: [36, 90], size: [1.4, 1.9], level: 0.4, sink: 0.02, room: 5, part: 70 }, ...traces(p, "#a59c86")], { water: [14, 60], facing: [38, 62] });
};

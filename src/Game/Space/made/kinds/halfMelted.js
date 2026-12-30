/*! Open Historia — made worlds: a world half melted © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// So near its star that the rock gives way: hills that sagged like candles, hollows in which it stands molten, brown and red, and the air trembles.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), [dark, mid, pale] = p.pick([["#4a2015", "#74402a", "#a87a58"], ["#43241c", "#6c4634", "#9c7c64"], ["#521f12", "#7e3a20", "#b0744a"]]), say = {
    name: "Half melted", seed: p.seed, base: 5, skins: ["rock", "crust", "gravel", "plates"], sea: { look: "lava", at: 0, colour: "#7a2a0c", drink: [0, 0, 0] }, own: { look: "molten", drift: pale, blows: [wind, 0.15] },
    sky: skyOf(p, { high: [14, 20], strong: 5.0, far: 3600, deep: 420, haze: "#e0986a", top: "#5a4450", shade: ["#d0a088", "#8a4424", 1.0] }),
    land: [
      { shape: "downs", high: p.span(44, 80), wide: p.span(620, 900) }, { shape: "craters", every: p.span(260, 340), wide: [40, 105], deep: 0.46, chance: 0.72, floor: 0.8 }, { shape: "mesas", high: p.span(18, 30), wide: 420, from: 0.53, ledges: 2 }, { shape: "blisters", every: 74, wide: [10, 26], chance: 0.6, steep: 0.5 }, { shape: "rolling", high: 1.1, wide: 26, turns: 2 },
    ],
    ground: [
      { skin: "rock", colours: [mid, pale], wide: 70 }, { skin: "crust", colours: [dark, mid], patch: [170, 0.46, 0.60], much: 0.9 }, { skin: "gravel", colours: [mid, "#c09470"], patch: [120, 0.56, 0.66], much: 0.7 }, { skin: "rock", colours: [dark, mid], steep: [0.18, 0.34], strata: 6 }, { skin: "crust", colours: ["#2a120c", "#451c10"], below: [2.6, 0.7], own: 0.7 },
    ],
    dyes: {}, grows: [
      { net: "tall", shape: "sagged", kinds: 2, every: 52, above: [2, 400], level: 0.5, patch: [320, 0.44, 0.58], size: [3, 17], sink: 0.02, tints: [mid, dark, pale], chance: 0.75 }, { net: "tall", shape: "crag", kinds: 3, every: 26, above: [1.5, 400], level: 0.6, patch: [150, 0.48, 0.60], size: [0.6, 3], sink: 0.35, tints: [mid, dark], chance: 0.6 },
      { net: "mid", shape: "block", kinds: 3, every: 6.5, above: [0.6, 400], level: 0.9, patch: [48, 0.46, 0.60], size: [0.14, 0.7], sink: 0.3, tints: [dark, mid, pale], chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.35, above: [0.4, 400], patch: [15, 0.42, 0.58], size: [0.03, 0.15], sink: 0.2, tints: [dark, mid, pale], chance: 0.65 },
    ],
    weather: { kind: "embers", many: 160, colour: "#ff8a3a", wind: [wind, 1.0] },
  };
  return settled(say, p, [{ shape: "sagged0", near: [34, 62], size: [19, 27], level: 0.4, sink: 0.01, tint: mid, foot: 0.5, with: [{ shape: ["sagged0", "sagged1"], many: 4, near: [2, 22], size: [3, 10], sink: 0.02, tint: [mid, dark, pale], level: 0.5 }] }, { shape: "sagged1", near: [60, 130], size: [14, 26], level: 0.5, sink: 0.01, tint: dark, foot: 0.5, part: 60 }, { shape: "vent0", near: [20, 44], size: [2.6, 4], level: 0.35, tint: mid, part: 70, plume: { high: 12, wide: 3, colour: "#a08474", glow: 0.9, up: 0.1 } }, ...traces(p, pale)], { water: [14, 60], facing: [32, 54] });
};

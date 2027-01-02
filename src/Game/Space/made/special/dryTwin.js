/*! Open Historia — made worlds: the dry twin, 61 Cygni II B © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: the world that lost its water, under the one that kept it. Red sand over the beds of old rivers, a white line where the last of the sea dried, and the blue twin, seven times as wide as our Moon and more, always in the same place over it.
import { settled, skyOf } from "../kinds/parts.js";

export default (known) => {
  const way = known.span(0, 360), blue = { skin: "earth", from: [19, way], wide: 9.5, lean: 18, way: way + 70, spin: 0.3, tint: [0.50, 0.98, 1.30] }, p = { ...known, air: Math.max(0.14, known.air), bodies: [blue] }, [deep, red, pale] = ["#6e2a16", "#a9532c", "#d99a68"], wind = way + 80, say = {
    name: "The dry twin", seed: p.seed, base: 0, skins: ["sand", "gravel", "rock", "salt"], own: { look: "dry", drift: pale, blows: [wind, 0.5] },
    sky: { ...skyOf(p, { own: true, thin: true, high: [11, 13], sunWay: way + 108, strong: 4.8, far: 5200, deep: 260, haze: "#e0a07c", top: "#5a4658", shade: ["#a8b4d0", "#a85c38", 0.95] }), through: 0.95 },
    land: [{ shape: "mesas", high: 150, wide: 1500, from: 0.57, ledges: 3 }, { shape: "canyons", deep: 26, wide: 1100, broad: 0.055 }, { shape: "dunes", high: 11, wide: 170, way: (wind * Math.PI) / 180 }, { shape: "dunes", high: 1.2, wide: 21, way: (wind * Math.PI) / 180 + 0.2 }, { shape: "rolling", high: 0.3, wide: 6, turns: 3 }],
    ground: [{ skin: "sand", colours: [red, pale], wide: 110 }, { skin: "sand", colours: [deep, red], patch: [240, 0.50, 0.64], much: 0.75 }, { skin: "gravel", colours: ["#7a3a22", "#b06a44"], patch: [110, 0.55, 0.65], much: 0.7 }, { skin: "salt", colours: ["#d8b89c", "#f4e6d6"], below: [-9, -17], flat: [0.16, 0.06], much: 0.92 }, { skin: "rock", colours: [deep, "#c27a50"], steep: [0.18, 0.34], strata: 8 }],
    dyes: {}, grows: [
      { net: "tall", shape: "hoodoo", kinds: 3, every: 120, above: [-900, 900], level: 0.45, patch: [420, 0.52, 0.62], size: [8, 30], sink: 0.03, tints: [red, "#b8683e"], chance: 0.55 }, { net: "tall", shape: "crag", kinds: 3, every: 30, above: [-900, 900], level: 0.7, patch: [160, 0.48, 0.60], size: [0.5, 3.4], sink: 0.35, tints: [deep, red], chance: 0.5 }, { net: "mid", shape: "block", kinds: 3, every: 7, above: [-900, 900], level: 0.9, patch: [48, 0.46, 0.60], size: [0.12, 0.7], sink: 0.3, tints: [deep, red, "#8a4a30"], chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.4, above: [-900, 900], patch: [14, 0.44, 0.60], size: [0.03, 0.14], sink: 0.2, tints: [deep, red, pale], chance: 0.6 },
    ],
    weather: { kind: "dust", many: 420, colour: pale, wind: [wind, 2.2] },
  };
  return settled(say, p, [{ shape: "arch0", near: [70, 120], size: [22, 28], broad: true, level: 0.45, sink: 0.06, tint: red, foot: 0.85, feet: [[-0.80, 0, 0.20], [0.80, 0, 0.20]], part: 20 }, { shape: "hoodoo1", near: [40, 90], size: [13, 20], level: 0.4, sink: 0.03, tint: "#b8683e", part: 50, with: [{ shape: ["hoodoo0", "hoodoo2"], many: 4, near: [2, 22], size: [5, 14], sink: 0.03, tint: [red, "#b8683e"] }] }, { shape: "hoodoo2", near: [90, 200], size: [16, 26], level: 0.45, sink: 0.03, tint: red, part: 60 }], { over: 16, toward: way, free: 10 });
};

/*! Open Historia — made worlds: Ceres © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Occator: ground as dark as asphalt, and on it salt so white that ships saw it shine from half a million kilometres. It came up as brine through the cracks and dried. On the horizon one lone mountain of mud and ice.
import { settled, skyOf, stones, traces } from "./parts.js";

export default (known) => {
  const p = known, tones = ["#3c3935", "#625d57", "#8a847b"], [low, mid, high] = tones, salt = ["#dfe6e8", "#ffffff"], sunWay = p.span(0, 360), say = {
    name: "Ceres", seed: p.seed, base: 0, pull: 0.27, skins: ["gravel", "snow", "rock", "sand"],
    sky: skyOf(p, { seen: 1.0, high: [11, 15], sunWay, shade: ["#93a2b4", mid, 0.40] }),
    land: [{ shape: "rolling", high: 24, wide: 1300, turns: 5 }, { shape: "cones", every: 4300, wide: [700, 900], chance: 1, steep: 0.72, mouth: 0.012 }, { shape: "veins", high: 5, wide: 620, half: 16, nets: 2, dip: 1 }, { shape: "blisters", every: 420, wide: [40, 120], chance: 0.6, steep: 0.22 }, { shape: "craters", every: 520, wide: [36, 190], deep: 0.24, chance: 0.55, floor: 0.75, worn: 0.5 }, { shape: "craters", every: 90, wide: [5, 26], deep: 0.24, chance: 0.5, worn: 0.6 }],
    ground: [{ colours: [low, mid], wide: 90 }, { colours: [mid, high], patch: [420, 0.50, 0.62], much: 0.7 }, { skin: "rock", colours: [low, high], steep: [0.18, 0.32], wide: 24 }, { skin: "snow", colours: salt, where: [2, "vein"], much: 0.95 }, { skin: "snow", colours: salt, patch: [260, 0.53, 0.58], much: 0.95 }, { skin: "snow", colours: salt, patch: [44, 0.57, 0.63], much: 0.85 }, { skin: "snow", colours: salt, where: [1, "runs"], much: 0.75 }],
    dyes: { mats: ["#c4ced2", "#ffffff"] }, grows: [{ net: "tall", shape: "domes", kinds: 2, every: 40, above: [-900, 300], level: 0.6, patch: [300, 0.58, 0.66], size: [0.4, 2.6], sink: 0.1, chance: 0.7 }, ...stones(tones)],
  };
  return settled(say, p, [{ shape: "domes0", near: [22, 42], size: [4.5, 7], level: 0.4, sink: 0.1, with: [{ shape: ["domes0", "domes1"], many: 8, near: [0, 12], size: [0.7, 3], sink: 0.1, level: 0.5 }] }, { shape: "crag1", near: [44, 90], size: [6, 10], level: 0.4, sink: 0.25, tint: mid, part: 60 }, { shape: "domes1", near: [60, 140], size: [4, 8], level: 0.45, sink: 0.1, part: 70 }, ...traces(p, "#66615a")], { facing: [48, 74] });
};

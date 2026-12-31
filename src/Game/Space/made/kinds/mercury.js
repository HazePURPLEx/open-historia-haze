/*! Open Historia — made worlds: Mercury © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The planet shrank as it cooled, and its skin broke into cliffs that run for hundreds of kilometres. Grey brown rock under a Sun three times as wide as ours, pits with bright blue edges where something in the ground has gone up in smoke, and pieces of iron.
import { settled, skyOf, stones, traces } from "./parts.js";

export default (known) => {
  const p = known, tones = ["#4c453f", "#7a6e63", "#a89a8a"], [low, mid, high] = tones, pits = ["#8fa4b0", "#d4e0e4"], sunWay = p.span(0, 360), face = ((sunWay + 40) * Math.PI) / 180, say = {
    name: "Mercury", seed: p.seed, base: 0, pull: 3.7, skins: ["gravel", "sand", "rock", "plates"],
    sky: skyOf(p, { seen: 0.8, high: [9, 12], sunWay, shade: ["#a09488", mid, 0.30] }),
    land: [{ shape: "rolling", high: 34, wide: 1500, turns: 6 }, { shape: "coast", deep: 260, wide: 240, way: face, off: 200 }, { shape: "craters", every: 1900, wide: [260, 620], deep: 0.24, chance: 0.75, floor: 0.75, peak: 320, worn: 0.35 }, { shape: "craters", every: 420, wide: [40, 150], deep: 0.24, chance: 0.7, floor: 0.8, worn: 0.6 }, { shape: "craters", every: 150, wide: [12, 46], deep: 0.16, chance: 0.55, floor: 0.95, worn: 0.2 }, { shape: "rolling", high: 0.5, wide: 9, turns: 3 }],
    ground: [{ colours: [mid, high], wide: 100 }, { colours: [low, mid], patch: [800, 0.46, 0.60], much: 0.8 }, { skin: "gravel", colours: [low, high], patch: [54, 0.50, 0.63], much: 0.6 }, { skin: "sand", colours: ["#c8bcaa", "#e6dccb"], rays: [3, 5.5, 0.25], much: 0.8 }, { skin: "sand", colours: pits, rays: [4, 1.5, 0.45], much: 0.9 }, { skin: "rock", colours: [low, high], steep: [0.18, 0.32], wide: 28 }],
    dyes: {}, grows: stones(tones, { crag: [0.6, 5] }),
  };
  return settled(say, p, [{ shape: "crag2", near: [34, 64], size: [9, 14], level: 0.4, sink: 0.22, tint: mid, with: [{ shape: ["crag0", "crag1"], many: 9, near: [0, 14], size: [0.9, 4], sink: 0.3, tint: tones }] }, { shape: "meteor0", near: [12, 26], size: [1, 1.8], level: 0.4, sink: 0.2, part: 55 }, { shape: "split1", near: [50, 130], size: [5, 9], level: 0.4, sink: 0.06, tint: high, part: 60 }, ...traces(p, "#7a7066")], { over: 120, brink: true, facing: [30, 50] });
};

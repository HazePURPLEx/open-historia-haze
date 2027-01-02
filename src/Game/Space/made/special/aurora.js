/*! Open Historia — made worlds: the aurora world, Ross 248 IV © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: curtains of light over dead ice. Its magnet is so strong that they stand there day and night. The star is hardly a lamp, so the light on the ground is theirs: green from above, and blue ice that one sees into.
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const sky = { ...skyOf(p, { high: [5, 6], strong: 1.3, seen: 1.0, shade: ["#58b4b4", "#1d4a78", 0.80] }) }, sun = sky.light.from[1], way = p.span(0, 3.1), say = {
    name: "The aurora world", seed: p.seed, base: 0, skins: ["snow", "ice", "rock", "gravel"], own: { look: "ice", colours: ["#06283e", "#4aa4b8"], drift: "#dff4ee", blows: [0, 0] }, sky: { ...sky, light: { ...sky.light, colour: "#ffe0cc" } }, over: { look: "aurora", way: sun + 62 },
    land: [{ shape: "rolling", high: 10, wide: 900, turns: 4 }, { shape: "ridges", high: 210, wide: 1500, some: 0.42, turns: 6 }, { shape: "blades", high: 15, wide: 90, long: 5, way, some: 0.34, lean: 0.62 }, { shape: "crevasses", deep: 16, wide: 74, long: 7, way: way + 1.3, some: 0.40, half: 0.12 }, { shape: "pieces", wide: 44, rim: 0.5, edge: 1.3, odd: 0.25, slope: 4 }, { shape: "rolling", high: 0.3, wide: 9, turns: 3 }],
    ground: [{ skin: "ice", colours: ["#1d6274", "#57a6ae"], wide: 90, own: 0.95 }, { skin: "snow", colours: ["#a9c4cf", "#dcebee"], patch: [260, 0.50, 0.58], flat: [0.24, 0.10], much: 0.95 }, { skin: "snow", colours: ["#c6dade", "#eef6f6"], patch: [60, 0.56, 0.66], flat: [0.2, 0.08], much: 0.8 }, { skin: "ice", colours: ["#12566a", "#6cc0c0"], steep: [0.15, 0.30], bands: 4, own: 0.9 }],
    dyes: { ice: ["#0f5468", "#9fe0d8"] }, grows: [
      { net: "tall", shape: "serac", kinds: 2, every: 64, above: [-900, 900], level: 0.45, patch: [280, 0.50, 0.60], size: [3, 15], sink: 0.08, chance: 0.7 }, { net: "tall", shape: "iceblock", kinds: 2, every: 22, above: [-900, 900], level: 0.6, patch: [120, 0.50, 0.62], size: [0.5, 2.4], sink: 0.3, chance: 0.55 }, { net: "tall", shape: "fangs", kinds: 2, every: 11, above: [-900, 900], level: 0.35, patch: [150, 0.57, 0.63], size: [0.7, 2], sink: 0.05, chance: 0.8 },
      { net: "mid", shape: "iceblock", kinds: 2, every: 6, above: [-900, 900], level: 0.8, patch: [40, 0.50, 0.64], size: [0.12, 0.6], sink: 0.3, chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.8, above: [-900, 900], patch: [16, 0.52, 0.66], size: [0.03, 0.12], sink: 0.2, tints: ["#cfe6ea", "#7fb8c2"], chance: 0.5 },
    ],
  };
  return settled(say, p, [{ shape: "serac1", near: [48, 74], size: [12, 16], tall: [1.4, 1.9], level: 0.4, sink: 0.06, with: [{ shape: ["iceblock0", "iceblock1"], many: 8, near: [0, 14], size: [0.7, 3], sink: 0.25 }] }, { shape: "serac0", near: [90, 190], size: [10, 17], tall: [1.4, 2.2], level: 0.4, sink: 0.06, part: 55, with: [{ shape: ["iceblock0", "iceblock1"], many: 5, near: [0, 16], size: [1, 3.4], sink: 0.25 }] }, { shape: "serac1", near: [120, 260], size: [12, 20], tall: [1.2, 2], level: 0.4, sink: 0.06, part: 60 }], { facing: [40, 62] });
};

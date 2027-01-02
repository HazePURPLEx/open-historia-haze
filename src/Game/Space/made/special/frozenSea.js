/*! Open Historia — made worlds: the frozen sea, Proxima Centauri III © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: a sea frozen over under a dim star. Flat blue ice that one sees into, white cracks from one horizon to the other, and walls of slabs where two floes met and pushed each other up.
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const wind = p.span(0, 360), say = {
    name: "The frozen sea", seed: p.seed, base: 0, skins: ["snow", "ice", "rock", "gravel"], own: { look: "ice", colours: ["#08283c", "#3f9cc6"], drift: "#eef5fa", blows: [wind, 0.6] },
    sky: { ...skyOf(p, { own: true, thin: true, high: [9, 11], strong: 4.4, far: 6000, deep: 160, haze: "#8fc4e6", top: "#16335c", shade: ["#8fc0e4", "#3f7ca4", 0.9], ripples: 0.2 }), through: 0.85 },
    land: [{ shape: "rolling", high: 1.4, wide: 900 }, { shape: "ridges", high: 190, wide: 1900, some: 0.26, turns: 6 }, { shape: "pieces", wide: 210, rim: 1.3, edge: 3.4, odd: 0.45, slope: 9 }, { shape: "pieces", wide: 46, rim: 0.14, edge: 0.7, odd: 0.06, slope: 2 }, { shape: "rolling", high: 0.07, wide: 7, turns: 3 }],
    ground: [{ skin: "ice", colours: ["#165276", "#3f8fb8"], wide: 140, own: 0.95 }, { skin: "snow", colours: ["#c4d6e4", "#f2f7fb"], patch: [170, 0.53, 0.58], flat: [0.2, 0.08], much: 0.95 }, { skin: "snow", colours: ["#dbe8f2", "#ffffff"], where: [2, "seam"], much: 0.9 }, { skin: "ice", colours: ["#a9d4ea", "#e6f4fb"], where: [3, "seam"], much: 0.55, own: 0.6 }, { skin: "ice", colours: ["#1c5f88", "#8cc6e2"], steep: [0.14, 0.3], bands: 5, own: 0.85 }],
    dyes: { ice: ["#1c5f88", "#cfe8f5"], frost: ["#a9c4d8", "#f2f7fb"] }, grows: [
      { net: "tall", shape: "press", kinds: 2, every: 58, above: [0.9, 40], level: 0.7, size: [4, 11], sink: 0.10, chance: 0.8 }, { net: "tall", shape: "iceblock", kinds: 2, every: 20, above: [0.5, 40], level: 0.7, patch: [110, 0.50, 0.62], size: [0.4, 2.2], sink: 0.3, chance: 0.6 },
      { net: "mid", shape: "iceblock", kinds: 2, every: 6, above: [0.5, 40], level: 0.8, patch: [40, 0.52, 0.64], size: [0.12, 0.5], sink: 0.3, chance: 0.6 }, { net: "low", shape: "frostflower", kinds: 2, every: 2.0, above: [-9, 40], level: 0.4, patch: [26, 0.56, 0.64], size: [0.08, 0.22], chance: 0.8 },
    ],
    weather: { kind: "snow", many: 700, colour: "#eef5fa", wind: [wind, 2.4] },
  };
  return settled(say, p, [{ shape: "press0", near: [26, 40], size: [10, 13], tall: [1, 1.3], broad: true, level: 0.5, sink: 0.08, with: [{ shape: ["iceblock0", "iceblock1"], many: 10, near: [0, 9], size: [0.4, 1.8], sink: 0.25 }] }, { shape: "press1", near: [40, 90], size: [9, 14], tall: [1, 1.5], level: 0.5, sink: 0.08, part: 55 }, { shape: "press0", near: [90, 190], size: [12, 18], tall: [1, 1.5], level: 0.5, sink: 0.08, part: 50 }], { facing: [30, 52] });
};

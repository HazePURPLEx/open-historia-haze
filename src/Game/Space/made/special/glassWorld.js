/*! Open Historia — made worlds: the glass world, Barnard's Star e © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: a whole world of banded glass, blue and violet all the way down, poured in layers and struck. One sees into the floor he walks on; blades of it stand as high as towers; no sand, no stones, a black sky.
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const way = p.span(0, 3.1), say = {
    name: "The glass world", seed: p.seed, base: 0, skins: ["ice", "slate", "rock", "salt"], underfoot: false, own: { look: "glass", colours: ["#0a1340", "#7186d2"], drift: "#c9d0ff", blows: [0, 0] },
    sky: { ...skyOf({ ...p, air: 0 }, { high: [15, 18], strong: 5.0, seen: 0.95, shade: ["#8a8cf0", "#4a2c9c", 0.75] }) },
    land: [{ shape: "rolling", high: 9, wide: 900, turns: 3 }, { shape: "craters", every: 1500, wide: [180, 520], deep: 0.17, chance: 0.8, floor: 0.7 }, { shape: "blades", high: 110, wide: 190, long: 3, way, some: 0.48, lean: 0.66 }, { shape: "crevasses", deep: 26, wide: 120, long: 9, way: way + 1.2, some: 0.42, half: 0.09 }, { shape: "pieces", wide: 24, rim: -0.10, edge: 0.45, odd: 0.55, slope: 0.9 }],
    ground: [{ skin: "ice", colours: ["#123a8c", "#3b4bb8"], wide: 120, own: 1 }, { skin: "ice", colours: ["#3a2a9c", "#8a45d0"], patch: [230, 0.50, 0.56], own: 1, much: 0.9 }, { skin: "ice", colours: ["#0b1238", "#16307c"], patch: [110, 0.56, 0.60], own: 1, much: 0.9 }, { skin: "ice", colours: ["#9aa4f4", "#c9d0ff"], where: [4, "seam"], much: 0.6, own: 0.9 }, { skin: "ice", colours: ["#0b1238", "#7a50d8"], steep: [0.10, 0.22], strata: 7, own: 0.9 }],
    dyes: { ice: ["#16307c", "#b9c4ff"] }, grows: [
      { net: "tall", shape: "prism", kinds: 3, every: 88, above: [-900, 900], level: 0.5, patch: [360, 0.47, 0.57], size: [9, 48], stretch: [0.8, 1.3], sink: 0.004, chance: 0.75 }, { net: "tall", shape: "shoot", kinds: 3, every: 22, above: [-900, 900], level: 0.6, patch: [130, 0.52, 0.62], size: [1.2, 6], sink: 0.01, chance: 0.6 },
      { net: "mid", shape: "shoot", kinds: 3, every: 6, above: [-900, 900], level: 0.7, patch: [44, 0.53, 0.64], size: [0.25, 1.1], sink: 0.02, chance: 0.6 },
      { net: "mid", shape: "splint", kinds: 2, every: 3.2, above: [-900, 900], level: 0.7, patch: [44, 0.47, 0.62], size: [0.10, 0.55], sink: 0.02, chance: 0.7 },
    ],
  };
  return settled(say, p, [{ shape: "prism0", near: [52, 74], size: [30, 36], level: 0.35, sink: 0.004, with: [{ shape: ["prism0", "prism1", "prism2"], many: 9, near: [-4, 16], size: [2, 11], sink: 0.01 }] }, { shape: "prism1", near: [90, 170], size: [30, 46], tall: [1, 1.3], level: 0.4, sink: 0.004, part: 55 }, { shape: "prism2", near: [120, 260], size: [40, 64], tall: [1, 1.3], level: 0.4, sink: 0.004, part: 60 }], { facing: [38, 62] });
};

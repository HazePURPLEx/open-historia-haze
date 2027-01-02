/*! Open Historia — made worlds: the diamond world, Van Maanen's Star II © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: clear stone out of soot. The ground is graphite, black and dull; wherever it has broken, diamond stands out of it in facets, as small as gravel and as tall as a tower. Black and clear, and no colour but what the stones make of the light.
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const way = p.span(0, 3.1), soot = ["#17181b", "#26282d", "#0f1012"], gem = { ice: ["#3d5a66", "#e6f6fb"] }, say = {
    name: "The diamond world", seed: p.seed, base: 0, skins: ["gravel", "slate", "rock", "ice"], underfoot: { scree: "", ledge: "" }, own: { look: "ice", colours: ["#101c22", "#9fc8d6"], drift: "#3a3d44", blows: [0, 0] }, sky: skyOf({ ...p, air: 0, bodies: p.bodies.slice(0, 1) }, { high: [13, 15], strong: 5, seen: 0.95, shade: ["#9fb6c8", "#3c4650", 0.62] }),
    land: [{ shape: "downs", high: 70, wide: 1300 }, { shape: "blades", high: 62, wide: 260, long: 3.4, way, some: 0.50, lean: 0.60 }, { shape: "blades", high: 9, wide: 54, long: 4.5, way: way + 0.3, some: 0.5, lean: 0.85 }, { shape: "pieces", wide: 19, rim: -0.25, edge: 0.8, odd: 0.30, slope: 1.4 }, { shape: "rolling", high: 0.4, wide: 8, turns: 3 }],
    ground: [{ skin: "gravel", colours: [soot[2], soot[1]], wide: 50 }, { skin: "slate", colours: [soot[0], "#34373d"], patch: [180, 0.48, 0.60], much: 0.9 }, { skin: "ice", colours: ["#111a1f", "#3c525c"], patch: [110, 0.61, 0.66], flat: [0.30, 0.14], own: 1 }, { skin: "ice", colours: ["#2a3c45", "#a4c4d0"], steep: [0.14, 0.26], own: 1, much: 0.95 }],
    dyes: gem, grows: [
      { net: "tall", shape: "brilliant", kinds: 3, every: 38, above: [-900, 900], level: 0.7, patch: [260, 0.46, 0.58], size: [2.5, 19], sink: 0.10, chance: 0.75 }, { net: "tall", shape: "brilliant", kinds: 3, every: 17, above: [-900, 900], level: 0.9, patch: [120, 0.50, 0.62], size: [0.5, 2.4], sink: 0.12, chance: 0.6 }, { net: "tall", shape: "crag", kinds: 3, every: 24, above: [-900, 900], level: 0.8, patch: [130, 0.47, 0.60], size: [0.5, 2.8], sink: 0.32, tints: soot, chance: 0.5 },
      { net: "mid", shape: "stone", kinds: 2, every: 4.2, above: [-900, 900], patch: [40, 0.44, 0.60], size: [0.10, 0.5], sink: 0.15, chance: 0.6 }, { net: "low", shape: "stone", kinds: 2, every: 1.1, above: [-900, 900], patch: [14, 0.44, 0.60], size: [0.02, 0.09], sink: 0.1, chance: 0.75 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-900, 900], patch: [15, 0.42, 0.58], size: [0.03, 0.14], sink: 0.2, tints: soot, chance: 0.6 },
    ],
  };
  return settled(say, p, [{ shape: "brilliant0", near: [30, 42], size: [20, 25], level: 0.5, sink: 0.08, foot: 0.5, with: [{ shape: ["brilliant1", "brilliant2"], many: 6, near: [1, 16], size: [1.5, 6], sink: 0.10, level: 0.7 }, { shape: ["stone0", "stone1"], many: 14, near: [0, 16], size: [0.3, 1], sink: 0.15, level: 0.9 }] }, { shape: "brilliant1", near: [70, 150], size: [14, 24], level: 0.6, sink: 0.08, part: 55 }, { shape: "brilliant2", near: [110, 260], size: [18, 34], level: 0.7, sink: 0.08, part: 50 }], { facing: [20, 32] });
};

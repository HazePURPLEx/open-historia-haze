/*! Open Historia — made worlds: an amber moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Tar has rained on it for ages and dried to sand: dark dunes as long as countries over pale orange ground, ice worn round like the stones of a river, and river beds in which nothing runs any more. Over it all stands its giant.
import { between, settled, skyOf, traces, underGiant } from "./parts.js";

export default (known) => {
  const { p, toward, free, sunWay, shine } = underGiant(known), [low, mid, high] = p.pick([["#4e2f1c", "#a8683c", "#dfa877"], ["#4a2a1c", "#a05c36", "#d99a6c"], ["#58381f", "#b07844", "#e4b888"]]), way = (toward * Math.PI) / 180 + p.span(0.5, 0.9), say = {
    name: "Amber moon", seed: p.seed, base: 0, pull: p.span(1.2, 1.7), skins: ["sand", "gravel", "rock", "plates"], own: { look: "layered", colours: [low, high], drift: high, blows: [0, 0] },
    sky: skyOf(p, { seen: 0.8, high: [8, 13], sunWay, ripples: 0.9, shade: [between(shine, "#b8a090", 0.35), mid, 0.5] }),
    land: [{ shape: "rolling", high: p.span(14, 24), wide: 1500, turns: 4 }, { shape: "gorge", deep: p.span(90, 140), wide: p.span(2600, 3200), broad: 0.08, ledges: 2, left: 0.25 }, { shape: "dunes", high: p.span(26, 40), wide: p.span(300, 420), way }, { shape: "dunes", high: 2.2, wide: 46, way: way + 0.3 }, { shape: "stacks", every: 900, wide: [50, 130], high: [60, 170], chance: 0.4 }],
    ground: [{ colours: [mid, high], wide: 100 }, { colours: [low, "#7c4a2c"], patch: [420, 0.46, 0.56], much: 0.85 }, { skin: "plates", colours: ["#c89468", high], flat: [0.05, 0.015], patch: [260, 0.52, 0.62], much: 0.8 }, { skin: "gravel", colours: ["#b08a64", "#dcc4a4"], patch: [120, 0.60, 0.68], much: 0.8 }, { skin: "rock", colours: [low, mid], steep: [0.22, 0.36], wide: 26 }],
    dyes: {}, grows: [
      { net: "tall", shape: "eggs", kinds: 2, every: 34, above: [-900, 900], level: 0.5, patch: [230, 0.50, 0.60], size: [0.5, 4], sink: 0.15, tints: ["#c4a884", "#b09070", "#d0b898"], chance: 0.65 }, { net: "tall", shape: "crag", kinds: 3, every: 38, above: [-900, 900], level: 0.6, patch: [200, 0.50, 0.62], size: [0.6, 3.4], sink: 0.35, tints: [low, mid], chance: 0.5 },
      { net: "mid", shape: "pebble", kinds: 2, every: 5, above: [-900, 900], level: 0.7, patch: [60, 0.46, 0.60], size: [0.14, 0.6], sink: 0.25, tints: ["#ccb498", "#c8a878", mid], chance: 0.65 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-900, 900], patch: [18, 0.44, 0.60], size: [0.03, 0.15], sink: 0.2, tints: ["#ccb498", low, mid], chance: 0.65 },
    ],
  };
  return settled(say, p, [{ shape: "arch0", near: [80, 140], size: [24, 34], broad: true, foot: 0.85, level: 0.4, sink: 0.05, tint: mid, feet: [[-0.80, 0, 0.20], [0.80, 0, 0.20]] }, { shape: "eggs0", near: [20, 44], size: [4, 7], level: 0.35, sink: 0.10, tint: "#ccb290", part: 55, with: [{ shape: ["eggs0", "eggs1"], many: 6, near: [0, 9], size: [0.7, 2.6], sink: 0.12, tint: ["#c4a884", "#b09070"] }] }, { shape: "fin0", near: [110, 240], size: [18, 32], level: 0.5, sink: 0.08, tint: low, part: 70 }, ...traces(p, "#b08048")], { toward, free });
};

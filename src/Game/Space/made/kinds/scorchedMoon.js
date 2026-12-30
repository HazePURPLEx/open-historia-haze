/*! Open Historia — made worlds: a scorched moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its giant glows like a coal and its star is close: between the two nothing here has ever been cold. Clay baked red, tall sheets of rock with one side burnt black, splinters of glass, and cracks that show how thin the ground is.
import { between, settled, skyOf, traces, underGiant } from "./parts.js";

export default (known) => {
  const { p, toward, free, sunWay, shine } = underGiant(known, [56, 78]), [low, mid, high] = p.pick([["#4a3028", "#a87860", "#dcb498"], ["#46332e", "#9c7a6c", "#d0b4a4"], ["#50342a", "#b07f5c", "#e2bc94"]]), way = (toward * Math.PI) / 180, say = {
    name: "Scorched moon", seed: p.seed, base: 0, pull: p.span(1.4, 2.4), skins: ["plates", "gravel", "rock", "crust"], own: { look: "molten", drift: mid, blows: [0, 0] },
    sky: skyOf(p, { seen: 1.05, high: [14, 20], sunWay, shade: [between(shine, "#a89c98", 0.6), mid, 0.55] }),
    land: [{ shape: "rolling", high: p.span(14, 24), wide: 1100, turns: 5 }, { shape: "blades", high: p.span(60, 95), wide: p.span(190, 260), long: 4, way: way + 0.5, some: 0.46 }, { shape: "crevasses", deep: p.span(16, 26), wide: p.span(110, 150), long: 7, way: way + 0.25, some: 0.62, half: 0.10 }, { shape: "craters", every: 420, wide: [20, 90], deep: 0.22, chance: 0.4, worn: 0.5, floor: 0.7 }, { shape: "rolling", high: 0.4, wide: 8, turns: 3 }],
    ground: [{ colours: [mid, high], wide: 80 }, { skin: "gravel", colours: [low, mid], patch: [260, 0.48, 0.60], much: 0.85 }, { skin: "crust", colours: ["#1c1412", "#3a2620"], patch: [340, 0.58, 0.66], own: 0.45, much: 0.95 }, { skin: "rock", colours: [low, mid], steep: [0.18, 0.32], wide: 24 }, { skin: "crust", colours: ["#2a120a", "#4a1c0c"], where: [2, "gap"], own: 1 }],
    dyes: { sides: [high, "#1c1210"] }, grows: [
      { net: "tall", shape: "faced", kinds: 2, every: 48, above: [-10, 900], level: 0.4, turn: toward - 90, patch: [300, 0.46, 0.58], size: [2, 11], sink: 0.08, chance: 0.6 }, { net: "tall", shape: "glass", kinds: 2, every: 26, above: [-10, 900], level: 0.6, patch: [150, 0.52, 0.62], size: [0.5, 2.6], sink: 0.08, chance: 0.65 }, { net: "tall", shape: "crag", kinds: 3, every: 32, above: [-10, 900], level: 0.7, patch: [180, 0.48, 0.60], size: [0.6, 3.6], sink: 0.35, tints: [low, mid, "#241816"], chance: 0.55 },
      { net: "mid", shape: "block", kinds: 3, every: 6, above: [-10, 900], level: 0.9, patch: [54, 0.44, 0.58], size: [0.12, 0.6], sink: 0.3, tints: [low, mid, high], chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-10, 900], patch: [16, 0.42, 0.58], size: [0.03, 0.14], sink: 0.2, tints: [low, mid, "#241816"], chance: 0.65 },
    ],
  };
  return settled(say, p, [{ shape: "faced0", near: [44, 80], size: [18, 26], turn: toward - 90, level: 0.35, sink: 0.06, with: [{ shape: ["faced0", "faced1"], many: 5, near: [0, 18], size: [4, 11], turn: toward - 90, sink: 0.06, level: 0.45 }, { shape: ["glass0", "glass1"], many: 6, near: [0, 14], size: [0.8, 2.6], sink: 0.06 }] }, { shape: "glass0", near: [14, 34], size: [2.2, 3.6], level: 0.4, sink: 0.06, part: 55 }, { shape: "faced1", near: [100, 200], size: [16, 26], turn: toward - 90, level: 0.45, sink: 0.08, part: 60 }, ...traces(p, "#7a4632")], { toward, free });
};

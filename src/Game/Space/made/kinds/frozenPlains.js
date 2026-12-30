/*! Open Historia — made worlds: frozen plains © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Brown land under frost that comes and goes with the seasons: great pieces of pale ice with dark furrows between them, chimneys of hoarfrost where the ground breathes, and meadows of frost flowers.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), [dark, mid, tan] = p.pick([["#4e2e20", "#8a5a3e", "#c49a78"], ["#56362c", "#946450", "#cca48c"], ["#4a3022", "#7e583c", "#bc986c"]]), cream = p.pick(["#f8ecd8", "#f4e8e0", "#f6f0dc"]), say = {
    name: "Frozen plains", seed: p.seed, base: 0, skins: ["snow", "gravel", "rock", "plates"], own: { look: "dry", drift: cream, blows: [wind, 0.4] },
    sky: skyOf(p, { high: [6, 10], strong: 4.8, far: 4400, deep: 200, haze: "#f4c8a4", top: "#5c6c9c", shade: ["#a4b0cc", "#b08a6a", 0.75] }),
    land: [{ shape: "rolling", high: p.span(8, 15), wide: 1000 }, { shape: "ridges", high: p.span(160, 280), wide: p.span(1300, 1900), some: p.span(0.36, 0.48), turns: 5 }, { shape: "pieces", wide: p.span(48, 74), rim: -2.2, edge: 7, odd: 0.7, slope: 16 }, { shape: "craters", every: 60, wide: [5, 15], deep: 0.20, chance: 0.45, floor: 0.8, worn: 0.6 }, { shape: "rolling", high: 0.3, wide: 8, turns: 3 }],
    ground: [{ skin: "snow", colours: [tan, cream], wide: 120 }, { skin: "snow", colours: [cream, "#fffaf0"], patch: [260, 0.44, 0.58], much: 0.85 }, { skin: "gravel", colours: [mid, tan], patch: [180, 0.57, 0.66], much: 0.85 }, { skin: "gravel", colours: [dark, mid], where: [2, "seam"], much: 0.9 }, { skin: "rock", colours: [dark, mid], steep: [0.20, 0.36], wide: 30 }],
    dyes: { ice: ["#8fb0c0", "#d8e6ea"], frost: ["#a9b2ba", "#dfe0de"] }, grows: [
      { net: "tall", shape: "chimney", kinds: 2, every: 120, above: [-900, 900], level: 0.3, patch: [520, 0.50, 0.60], size: [4, 13], tall: [0.8, 1.4], sink: 0.02, chance: 0.7 }, { net: "tall", shape: "crag", kinds: 3, every: 30, above: [-900, 900], level: 0.7, patch: [190, 0.50, 0.62], size: [0.5, 3.4], sink: 0.35, tints: [mid, dark, tan], chance: 0.5 },
      { net: "mid", shape: "frostflower", kinds: 2, every: 2.7, above: [-900, 900], level: 0.35, patch: [64, 0.50, 0.58], size: [0.10, 0.42], chance: 0.8 }, { net: "mid", shape: "block", kinds: 3, every: 6.5, above: [-900, 900], level: 0.8, patch: [50, 0.48, 0.60], size: [0.12, 0.6], sink: 0.3, tints: [mid, dark, cream], chance: 0.55 }, { net: "low", shape: "pebble", kinds: 2, every: 1.4, above: [-900, 900], patch: [16, 0.46, 0.60], size: [0.03, 0.13], sink: 0.2, tints: [mid, dark, tan], chance: 0.6 },
    ],
    weather: { kind: "snow", many: 700, colour: "#fff6e8", wind: [wind, 1.4] },
  };
  const breath = (high, wide) => ({ high, wide, colour: "#f4f4f2", up: 0.05 });
  return settled(say, p, [{ shape: "chimney0", near: [34, 60], size: [13, 18], level: 0.3, sink: 0.02, plume: breath(34, 5), with: [{ shape: ["chimney0", "chimney1"], many: 4, near: [0, 20], size: [3, 9], sink: 0.02, level: 0.3 }, { shape: ["crag0", "crag2"], many: 5, near: [0, 14], size: [0.7, 2.6], sink: 0.3, tint: [mid, dark] }] }, { shape: "chimney1", near: [60, 140], size: [8, 14], level: 0.35, sink: 0.02, part: 70, plume: breath(24, 4) }, { shape: "frostflower0", near: [7, 13], size: [0.6, 0.9], level: 0.3, part: 40, with: [{ shape: ["frostflower0", "frostflower1"], many: 9, near: [0, 4], size: [0.2, 0.6], sink: 0 }] }, ...traces(p, "#c0a68c")], { facing: [24, 42] });
};

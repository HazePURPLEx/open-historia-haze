/*! Open Historia — made worlds: moons in the colour of their giant © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Four moons like no others, each in the light of a giant that has a picture of its own: silver under the violet one, dark blue slate under the thunder, cream under the blue one, and old copper gone green.
// He stands on the wall of a great crater, and the giant hangs over the wall across from him.
import { between, settled, skyOf, traces, underGiant } from "./parts.js";

const LOOKS = {
  silver: { tones: ["#33454f", "#6d8290", "#b9c8d2"], fresh: ["#dfeaf2", "#ffffff"], land: { shape: "blisters", every: 210, wide: [16, 60], chance: 0.5, steep: 0.30 }, big: ["split0", "split1"], small: "orbs" },
  slate: { tones: ["#1b2738", "#3c526c", "#7f9ab6"], fresh: ["#a8c0da", "#d4e4f2"], land: { shape: "blades", high: 46, wide: 170, long: 5, some: 0.34 }, big: ["fin0", "fin1"], small: "crag" },
  cream: { tones: ["#7a6458", "#bca08e", "#eadbcb"], fresh: ["#f6ece0", "#fffaf2"], land: { shape: "blisters", every: 190, wide: [20, 58], chance: 0.45, steep: 0.40 }, big: ["balanced0", "balanced1"], small: "eggs" },
  patina: { tones: ["#4a2e1e", "#87694c", "#a8bba4"], fresh: ["#7fae98", "#cfe4d4"], land: { shape: "yardangs", high: 30, wide: 60, long: 6, some: 0.42 }, big: ["crag1", "crag2"], small: "malachite" },
};
export default (known) => {
  const { p, toward, free, sunWay, shine } = underGiant(known, [66, 92]), it = LOOKS[p.moon], [low, mid, high] = it.tones, wide = p.span(420, 620), way = (toward * Math.PI) / 180, say = {
    name: `${p.moon[0].toUpperCase()}${p.moon.slice(1)} moon`, seed: p.seed, base: 0, pull: p.span(1.2, 1.9), skins: ["sand", "gravel", "rock", "snow"],
    sky: skyOf(p, { seen: { slate: 1.1, patina: 1.05 }[p.moon] || 0.82, high: [12, 17], sunWay, shade: [between(shine, "#8fa0b8", 0.2), mid, 0.6] }),
    land: [{ shape: "rolling", high: p.span(16, 28), wide: 1400, turns: 5 }, { way: way + 0.6, ...it.land }, { shape: "craters", every: 1800, wide: [wide * 0.9, wide * 1.35], deep: 0.25, chance: 1, floor: 0.7, peak: 300, worn: 0.1 }, { shape: "craters", every: 520, wide: [40, 170], deep: 0.24, chance: 0.6, floor: 0.8, worn: 0.5 }, { shape: "craters", every: 90, wide: [5, 24], deep: 0.24, chance: 0.5, worn: 0.6 }, { shape: "rolling", high: 0.5, wide: 9, turns: 3 }],
    ground: [{ colours: [mid, high], wide: 100 }, { colours: [low, mid], patch: [700, 0.46, 0.58], much: 0.8 }, { skin: "gravel", colours: [low, high], patch: [60, 0.52, 0.64], much: 0.6 }, { skin: "snow", colours: it.fresh, rays: [3, 5.5, 0.5], much: 0.9 }, { skin: "snow", colours: it.fresh, rays: [4, 4, 0.15], much: 0.7 }, { skin: "rock", colours: [low, high], steep: [0.17, 0.32], wide: 26 }],
    dyes: {}, grows: [
      { net: "tall", shape: it.small, kinds: it.small === "crag" ? 3 : 2, every: 30, above: [-900, 900], level: 0.6, patch: [210, 0.48, 0.60], size: [0.6, 3.6], sink: 0.2, ...(it.small === "malachite" ? {} : { tints: it.tones }), chance: 0.6 }, { net: "tall", shape: "crag", kinds: 3, every: 34, above: [-900, 900], level: 0.8, patch: [170, 0.48, 0.60], size: [0.6, 4], sink: 0.35, tints: it.tones, chance: 0.5 },
      { net: "mid", shape: "block", kinds: 3, every: 6.5, above: [-900, 900], level: 0.9, patch: [56, 0.44, 0.60], size: [0.14, 0.8], sink: 0.3, tints: it.tones, chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.35, above: [-900, 900], patch: [16, 0.42, 0.60], size: [0.03, 0.15], sink: 0.25, tints: it.tones, chance: 0.6 },
    ],
  };
  return settled(say, p, [{ shape: it.big[0], near: [40, 80], size: [11, 17], level: 0.45, sink: 0.08, tint: high, with: [{ shape: ["crag0", "crag1", "crag2"], many: 8, near: [0, 14], size: [0.8, 3.6], sink: 0.3, tint: it.tones }, { shape: [`${it.small}0`, `${it.small}1`], many: 5, near: [0, 10], size: [0.6, 2.2], sink: 0.15, ...(it.small === "malachite" ? {} : { tint: it.tones }) }] }, { shape: it.big[1], near: [70, 170], size: [8, 15], level: 0.5, sink: 0.08, tint: mid, part: 70 }, { shape: "meteor0", near: [14, 40], size: [0.8, 1.8], level: 0.45, sink: 0.2, part: 60 }, ...traces(p, mid)], { over: 90, brink: true, toward, free });
};

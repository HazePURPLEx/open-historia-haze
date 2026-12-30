/*! Open Historia — made worlds: Triton © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The coldest ground there is, rose and cream, dimpled all over like the skin of a melon. Under the ice gas boils in the faint sunlight and bursts out in dark columns, which rise straight up and then all bend one way, and leave black streaks on the snow.
import { between, settled, skyOf, stones, traces, underGiant } from "./parts.js";

export default (known) => {
  const { p, toward, free, sunWay, shine } = underGiant(known, [58, 80]), tones = ["#b48c78", "#dcb6a0", "#f3dccb"], [low, mid, high] = tones, soot = ["#3a322f", "#5e504a"], wind = toward + p.pick([-1, 1]) * 80, along = (wind * Math.PI) / 180, say = {
    name: "Triton", seed: p.seed, base: 0, pull: 0.78, skins: ["snow", "gravel", "rock", "ice"], own: { look: "ice", colours: ["#7fa8b8", "#e4eef0"], drift: high, blows: [0, 0] },
    sky: skyOf(p, { seen: 0.8, high: [10, 14], sunWay, shade: [between(shine, "#8fa0c8", 0.25), high, 0.50] }),
    land: [{ shape: "rolling", high: 14, wide: 1400, turns: 4 }, { shape: "craters", every: 330, wide: [120, 185], deep: 0.26, chance: 1, floor: 0.85 }, { shape: "veins", high: 24, wide: 1300, half: 34, nets: 1, dip: 1 }, { shape: "rolling", high: 0.6, wide: 11, turns: 3 }],
    ground: [{ colours: [mid, high], wide: 100 }, { colours: ["#b8c4c4", "#e6ecea"], patch: [500, 0.52, 0.62], much: 0.7 }, { colours: [low, mid], patch: [90, 0.54, 0.64], much: 0.6 }, { skin: "ice", colours: ["#a8c4cc", "#eef4f4"], where: [2, "vein"], own: 0.4, much: 0.8 }, { skin: "gravel", colours: [low, mid], steep: [0.18, 0.32] }],
    dyes: { ice: ["#8fb4c4", "#eef6f6"] }, grows: [{ net: "tall", shape: "iceblock", kinds: 2, every: 34, above: [-900, 900], level: 0.7, patch: [220, 0.52, 0.62], size: [0.5, 3], sink: 0.25, chance: 0.55 }, ...stones(tones, { thick: 0.7, crag: [0.5, 2.4] })],
  };
  const here = settled(say, p, [{ shape: "mound0", near: [70, 130], size: [7, 10], level: 0.4, sink: 0.05, tint: "#6e5e58", plume: { high: 300, wide: 46, lean: 0.9, colour: "#94827a", glow: 0, up: 0.035 } }, { shape: "serac0", near: [34, 70], size: [8, 13], level: 0.4, sink: 0.08, part: 55, with: [{ shape: ["iceblock0", "iceblock1"], many: 7, near: [0, 12], size: [0.6, 2.6], sink: 0.2, level: 0.6 }] }, { shape: "mound1", near: [260, 520], size: [8, 12], level: 0.5, sink: 0.05, tint: "#6e5e58", part: 34, plume: { high: 420, wide: 62, lean: 0.9, colour: "#94827a", glow: 0, up: 0.03 } }, { shape: "mound0", near: [500, 900], size: [9, 14], level: 0.5, sink: 0.05, tint: "#6e5e58", part: 40, plume: { high: 560, wide: 84, lean: 0.9, colour: "#94827a", glow: 0, up: 0.026 } }, ...traces(p, "#c4a898")], { over: 26, brink: true, toward, free });
  // (All the columns bend with the thin wind that blows high up, and what falls out of them lies in streaks under them.)
  return { ...here, weather: { kind: "dust", many: 1, colour: soot[1], wind: [wind, 0.3] }, ground: [...here.ground, ...here.plumes.map((one) => ({ skin: "gravel", colours: soot, streak: [...one.at, along, one.high * 1.1, one.wide * 1.6], much: 0.8 }))] };
};

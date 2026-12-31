/*! Open Historia — made worlds: Titania © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Once frozen, once broken, once frozen again: valleys a hundred kilometres long with walls of grey ice, a little rose in the light, and frost on the sides the Sun has not reached for forty years. Uranus stands on its side over the end of the valley.
import { between, settled, skyOf, stones, traces, underGiant } from "./parts.js";

export default (known) => {
  const { p, toward, free, sunWay, shine } = underGiant(known, [60, 82]), tones = ["#6a5e5a", "#a09490", "#cfc4be"], [low, mid, high] = tones, frost = ["#dfe9ea", "#fbfdfd"], say = {
    name: "Titania", seed: p.seed, base: 0, pull: 0.37, skins: ["gravel", "snow", "rock", "sand"],
    sky: skyOf(p, { seen: 0.86, high: [11, 15], sunWay, shade: [between(shine, "#8fa0b8", 0.2), mid, 0.52] }),
    land: [{ shape: "rolling", high: 26, wide: 1500, turns: 5 }, { shape: "gorge", deep: 330, wide: 3000, broad: 0.13, ledges: 2, left: 0.2 }, { shape: "craters", every: 900, wide: [80, 330], deep: 0.24, chance: 0.6, floor: 0.75, worn: 0.4 }, { shape: "craters", every: 150, wide: [8, 40], deep: 0.24, chance: 0.6, worn: 0.6 }, { shape: "rolling", high: 0.5, wide: 9, turns: 3 }],
    ground: [{ colours: [mid, high], wide: 90 }, { colours: [low, mid], patch: [600, 0.47, 0.58], much: 0.8 }, { skin: "snow", colours: frost, rays: [2, 5, 0.4], much: 0.9 }, { skin: "snow", colours: frost, rays: [3, 3.5, 0.2], much: 0.7 }, { skin: "rock", colours: [low, high], steep: [0.18, 0.32], wide: 30 }, { skin: "snow", colours: frost, steep: [0.20, 0.34], patch: [190, 0.50, 0.62], much: 0.85 }],
    dyes: {}, grows: [{ net: "tall", shape: "iceblock", kinds: 2, every: 32, above: [-900, 900], level: 0.7, patch: [220, 0.52, 0.62], size: [0.5, 3.4], sink: 0.25, chance: 0.55 }, ...stones(tones)],
  };
  return settled(say, p, [{ shape: "crag1", near: [70, 120], size: [9, 14], level: 0.4, sink: 0.22, tint: mid, with: [{ shape: ["crag0", "crag1", "crag2"], many: 7, near: [0, 14], size: [0.8, 3.6], sink: 0.3, tint: tones }, { shape: ["iceblock0", "iceblock1"], many: 5, near: [0, 12], size: [0.6, 2.4], sink: 0.2, level: 0.6 }] }, { shape: "split0", near: [20, 46], size: [3, 5], level: 0.4, sink: 0.06, tint: high, part: 60 }, { shape: "serac1", near: [90, 220], size: [12, 20], level: 0.5, sink: 0.1, part: 60 }, ...traces(p, "#928680")], { over: 160, brink: true, toward, free });
};

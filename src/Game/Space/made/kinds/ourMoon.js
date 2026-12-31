/*! Open Historia — made worlds: the Moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The wall of Shackleton, at the south pole: the Sun never rises more than a hand over the hills there, every stone throws a shadow as long as a street, and the floor of the crater has been dark for two billion years. The Earth stands low over the far side.
import { settled, skyOf, stones, traces, underGiant } from "./parts.js";

export default (known) => {
  const { p, toward, free, sunWay } = underGiant({ ...known, bodies: known.bodies.map((one) => ({ ...one, wide: one.wide * 1.3 })) }, [62, 84], 3.4), tones = ["#5a5854", "#85827c", "#b2aea6"], [low, mid, high] = tones, bright = ["#c4c0b6", "#e8e4da"], say = {
    name: "The Moon", seed: p.seed, base: 0, pull: 1.6, skins: ["sand", "gravel", "rock", "plates"],
    sky: skyOf(p, { seen: 1.1, high: [6, 9], sunWay, shade: ["#8fa6c8", mid, 0.36] }),
    land: [{ shape: "rolling", high: 60, wide: 1900, turns: 6 }, { shape: "craters", every: 2500, wide: [700, 1150], deep: 0.36, chance: 1, floor: 0.75, worn: 0.1 }, { shape: "craters", every: 640, wide: [60, 240], deep: 0.23, chance: 0.7, floor: 0.85, worn: 0.6 }, { shape: "craters", every: 160, wide: [9, 48], deep: 0.24, chance: 0.6, worn: 0.7 }, { shape: "craters", every: 36, wide: [2.4, 9], deep: 0.24, chance: 0.5, worn: 0.7 }, { shape: "rolling", high: 0.5, wide: 9, turns: 3 }],
    ground: [{ colours: [mid, high], wide: 100 }, { colours: [low, mid], patch: [900, 0.47, 0.60], much: 0.7 }, { skin: "gravel", colours: [mid, high], patch: [50, 0.50, 0.63], much: 0.7 }, { skin: "gravel", colours: bright, rays: [2, 5, 0.3], much: 0.85 }, { skin: "gravel", colours: bright, rays: [3, 4, 0.2], much: 0.7 }, { skin: "rock", colours: [low, high], steep: [0.18, 0.32], wide: 26 }],
    dyes: {}, grows: stones(tones, { crag: [0.6, 5] }),
  };
  return settled(say, p, [{ shape: "split0", near: [20, 44], size: [5, 8], level: 0.4, sink: 0.05, tint: high, with: [{ shape: ["crag0", "crag1", "crag2"], many: 9, near: [0, 15], size: [0.8, 4], sink: 0.3, tint: tones }] }, { shape: "crag1", near: [16, 40], size: [2.4, 4], level: 0.4, sink: 0.25, tint: mid, part: 60 }, { shape: "meteor1", near: [20, 60], size: [0.7, 1.6], level: 0.4, sink: 0.2, part: 80 }, ...traces(p, "#8a867e")], { over: 240, brink: true, toward, free });
};

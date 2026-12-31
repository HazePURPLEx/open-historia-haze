/*! Open Historia — made worlds: a struck moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A dark moon of a giant that nothing has smoothed since it was made. One blow long ago made the land ripple in rings of walls; frost has gathered on every height, and stands in white spires with dark dust at their feet.
import { between, settled, skyOf, traces, underGiant } from "./parts.js";

export default (known) => {
  const { p, toward, free, sunWay, shine } = underGiant(known), [low, mid, high] = p.pick([["#3a322c", "#6a5c50", "#9a8b7a"], ["#38342f", "#645d54", "#968c80"], ["#40332a", "#72594a", "#a48a76"]]), frost = ["#cfd3d4", "#f4f5f3"], away = (p.span(150, 210) * Math.PI) / 180 + (toward * Math.PI) / 180, say = {
    name: "Struck moon", seed: p.seed, base: 0, pull: p.span(1.1, 1.8), skins: ["gravel", "snow", "rock", "sand"],
    sky: skyOf(p, { seen: 0.95, high: [9, 14], sunWay, shade: [between(shine, "#8fa0b8", 0.3), mid, 0.5] }),
    land: [{ shape: "rolling", high: p.span(18, 30), wide: 1300, turns: 5 }, { shape: "ripples", at: [Math.sin(away) * 3400, -Math.cos(away) * 3400], from: 900, to: 9000, every: p.span(620, 820), high: p.span(110, 160) }, { shape: "craters", every: 900, wide: [90, 330], deep: 0.24, chance: 0.6, floor: 0.75, worn: 0.4 }, { shape: "craters", every: 160, wide: [8, 44], deep: 0.24, chance: 0.6, worn: 0.6 }, { shape: "rolling", high: 0.5, wide: 9, turns: 3 }],
    ground: [{ colours: [low, mid], wide: 80 }, { skin: "sand", colours: [mid, high], patch: [190, 0.50, 0.62], much: 0.6 }, { skin: "snow", colours: frost, rays: [2, 4.5, 0.4], much: 0.9 }, { skin: "snow", colours: frost, rays: [3, 3, 0.2], much: 0.75 }, { skin: "rock", colours: [low, high], steep: [0.16, 0.30], wide: 24 }, { skin: "snow", colours: frost, above: [40, 110], patch: [150, 0.30, 0.52], much: 0.9 }],
    dyes: {}, grows: [
      { net: "tall", shape: "needle", kinds: 2, every: 62, above: [-900, 900], level: 0.55, patch: [420, 0.47, 0.57], size: [5, 34], sink: 0.10, tints: [...frost, "#b9b4ab"], chance: 0.6 }, { net: "tall", shape: "crag", kinds: 3, every: 28, above: [-900, 900], level: 0.7, patch: [180, 0.46, 0.60], size: [0.6, 4], sink: 0.35, tints: [low, mid, high], chance: 0.6 },
      { net: "mid", shape: "block", kinds: 3, every: 6, above: [-900, 900], level: 0.9, patch: [54, 0.44, 0.58], size: [0.12, 0.7], sink: 0.3, tints: [low, mid, high, "#d8d8d4"], chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-900, 900], patch: [16, 0.42, 0.58], size: [0.03, 0.15], sink: 0.2, tints: [low, mid, high], chance: 0.65 },
    ],
  };
  return settled(say, p, [{ shape: "needle0", near: [60, 110], size: [30, 44], level: 0.4, sink: 0.06, tint: frost[1], with: [{ shape: ["needle0", "needle1"], many: 5, near: [0, 26], size: [8, 22], sink: 0.08, tint: frost, level: 0.5 }, { shape: ["crag0", "crag1", "crag2"], many: 8, near: [0, 22], size: [0.8, 3.4], sink: 0.32, tint: [low, mid] }] }, { shape: "needle1", near: [90, 220], size: [18, 32], level: 0.5, sink: 0.08, tint: frost[0], part: 60 }, ...(known.place === "jupiter" ? [] : [{ shape: "split1", near: [34, 64], size: [2.4, 4], level: 0.4, sink: 0.06, tint: mid, part: 55 }, ...traces(p, "#6e6458")])], { over: 50, brink: true, toward, free });
};

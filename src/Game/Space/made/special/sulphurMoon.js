/*! Open Historia — made worlds: the yellow sulphur moon, Wolf 359 V © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: a moon that is kneaded until it melts. Everything is sulphur, yellow or rust, or lava, black with fire in its cracks. No air: its fountains fall back as snow, and the violet giant that does the kneading fills the sky.
import { mouths, settled, skyOf, underGiant } from "../kinds/parts.js";

export default (known) => {
  const { p, toward, free, sunWay } = underGiant(known, [62, 78], 21), [rust, gold, pale] = ["#8a4a18", "#c99a35", "#e8dcae"], tones = ["#a8742a", "#6b4a28", "#c99a35"], wide = { shape: "rifts", wide: 380, half: 20, deep: 12, odd: 1.4, some: 0.55 }, say = {
    name: "The sulphur moon", seed: p.seed, base: 9, skins: ["crust", "salt", "rock", "gravel"], sea: { look: "lava", at: 0, colour: "#5a1c08", drink: [0, 0, 0] }, own: { look: "molten", drift: pale, blows: [0, 0] },
    sky: skyOf({ ...p, air: 0 }, { high: [13, 17], sunWay, strong: 5.0, seen: 0.8, shade: ["#a08ad8", "#a06a24", 0.42] }),
    land: [{ shape: "rolling", high: 7, wide: 700 }, { shape: "cones", every: 1900, wide: [320, 800], chance: 0.8, steep: 0.26, mouth: 0.24 }, { shape: "flows", high: 6, wide: 300, many: 2 }, wide, { shape: "craters", every: 420, wide: [30, 110], deep: 0.24, chance: 0.4, floor: 0.9 }, { shape: "rolling", high: 0.4, wide: 8, turns: 3 }],
    ground: [{ skin: "crust", colours: [gold, "#e4cc7c"], wide: 70 }, { skin: "salt", colours: [pale, "#f7f0cc"], patch: [190, 0.50, 0.60], flat: [0.3, 0.1], much: 0.9 }, { skin: "crust", colours: [rust, "#b8702a"], patch: [240, 0.55, 0.66], much: 0.9 }, { skin: "crust", colours: ["#5a2c12", rust], where: [1, "cone"], much: 0.85 }, { skin: "crust", colours: ["#3a1408", "#4a1a0a"], where: [1, "mouth"], own: 1 }, { skin: "rock", colours: ["#6b4a28", "#b88a3a"], steep: [0.17, 0.32], strata: 4 }, { skin: "crust", colours: ["#17120f", "#3a2418"], below: [2.4, 0.5], own: 0.8 }],
    dyes: { crust: [rust, gold, pale], salt: [gold, pale] }, grows: [
      { net: "tall", shape: "spout", kinds: 2, every: 52, above: [3, 200], level: 0.35, patch: [260, 0.50, 0.60], size: [1, 6], stretch: [0.8, 1.3], sink: 0.03, chance: 0.65 }, { net: "tall", shape: "crag", kinds: 3, every: 30, above: [3, 600], level: 0.7, patch: [170, 0.50, 0.62], size: [0.5, 3.4], sink: 0.35, tints: tones, chance: 0.5 },
      { net: "mid", shape: "halite", kinds: 2, every: 5.5, above: [3, 90], level: 0.6, patch: [44, 0.54, 0.64], size: [0.08, 0.36], sink: 0.2, chance: 0.6 }, { net: "mid", shape: "block", kinds: 3, every: 6.5, above: [2, 600], level: 0.9, patch: [50, 0.48, 0.60], size: [0.12, 0.6], sink: 0.3, tints: tones, chance: 0.55 }, { net: "low", shape: "pebble", kinds: 2, every: 1.4, above: [2, 600], patch: [15, 0.44, 0.58], size: [0.03, 0.13], sink: 0.2, tints: [...tones, pale], chance: 0.6 },
    ],
  };
  say.plumes = mouths(say, 1, 7000).slice(0, 6).map((one) => ({ at: [one.x, one.z], y: one.y, high: p.span(900, 1500), wide: p.span(260, 420), lean: 0.05, up: 0.016, colour: "#d8d0b4", glow: 0.5 }));
  const made = settled(say, p, [{ shape: "spout0", near: [34, 60], size: [9, 13], level: 0.5, foot: 0.7, sink: 0.03, with: [{ shape: ["spout0", "spout1"], many: 6, near: [0, 20], size: [1.6, 5], tall: [0.8, 1.3], sink: 0.03, level: 0.35 }], plume: { high: 34, wide: 6, colour: "#f0e8c4", up: 0.06 } }, { shape: "spout1", near: [70, 150], size: [6, 11], level: 0.5, sink: 0.03, part: 55 }, { shape: "crag1", near: [50, 130], size: [3, 6], level: 0.5, sink: 0.25, tint: tones[1], part: 70 }], { toward, free });
  return { ...made, weather: { kind: "snow", many: 300, colour: "#f4ecc4", wind: [0, 0.2] } };
};

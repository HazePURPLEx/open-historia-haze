/*! Open Historia — made worlds: half dark, half bright © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It always turns the same side to its star. He stands on the line between: the sun never rises and never sets, the land is bleached where it looks that way and black where it looks away, and frost lies in every shadow.
import { settled, skyOf, traces } from "./parts.js";

const RAD = Math.PI / 180;
export default (p) => {
  const [pale, sand] = p.pick([["#efe6d6", "#c8b69c"], ["#efe2d0", "#ccb08c"], ["#ece8e0", "#bcb4a6"]]), dark = p.pick(["#26201e", "#201f22", "#2a211c"]), sky = skyOf(p, { high: [5, 8], strong: 5.0, far: 4600, deep: 260, haze: "#ecb080", top: "#46567c", clouds: { many: 12, high: [900, 1700], wide: [900, 2600], tall: 0.16 }, shade: ["#a09cac", "#6a5a4c", 0.95] }), sun = sky.light.from[1], away = (sun + 180) * RAD, turn = sun - 90, say = {
    name: "Half dark, half bright", seed: p.seed, base: 0, skins: ["gravel", "sand", "rock", "snow"], own: { look: "dry", drift: "#e8e4dc", blows: [sun, 0.5] }, sky,
    land: [{ shape: "rolling", high: p.span(14, 22), wide: 760 }, { shape: "coast", deep: p.span(34, 60), wide: p.span(420, 620), way: away, off: -40 }, { shape: "blades", high: p.span(30, 58), wide: p.span(300, 420), long: 2.6, way: away + 1.5708, some: 0.5, lean: 0.55 }, { shape: "stacks", every: p.span(300, 420), wide: [24, 60], high: [20, 90], chance: 0.5 }, { shape: "rolling", high: 0.9, wide: 16, turns: 3 }],
    ground: [
      { skin: "sand", colours: [sand, pale], wide: 70 }, { skin: "gravel", colours: ["#a0927e", pale], patch: [140, 0.50, 0.62], much: 0.8 }, { skin: "rock", colours: ["#8f806c", pale], steep: [0.18, 0.32], strata: 8 }, { skin: "gravel", colours: [dark, "#3f3733"], where: [1, "below"], much: 0.96 }, { skin: "rock", colours: ["#171516", "#3a3331"], steep: [0.18, 0.32], where: [1, "below"], much: 0.95 },
      { skin: "snow", colours: ["#c4d4e2", "#eef4f8"], where: [1, "below"], patch: [60, 0.53, 0.60], flat: [0.22, 0.10], much: 0.92 },
    ],
    dyes: { sides: [pale, dark] }, grows: [
      { net: "tall", shape: "faced", kinds: 2, every: 46, above: [-900, 900], level: 0.5, patch: [300, 0.44, 0.58], size: [2.5, 14], sink: 0.02, turn, chance: 0.7 }, { net: "tall", shape: "crag", kinds: 3, every: 22, above: [-900, 900], level: 0.7, patch: [120, 0.46, 0.60], size: [0.5, 3.2], sink: 0.35, tints: ["#8a7c6a", "#5a4e46", dark], chance: 0.6 },
      { net: "mid", shape: "block", kinds: 3, every: 6, above: [-900, 900], level: 0.9, patch: [46, 0.46, 0.60], size: [0.12, 0.65], sink: 0.3, tints: ["#8a7c6a", "#4a403a", dark], chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-900, 900], patch: [14, 0.42, 0.58], size: [0.03, 0.15], sink: 0.2, tints: [pale, sand, dark, "#6a5c4e"], chance: 0.65 },
    ],
    weather: { kind: "dust", many: 700, colour: "#efe0c8", wind: [sun, 5] },
  };
  return settled(say, p, [{ shape: "faced0", near: [34, 60], size: [17, 24], level: 0.4, sink: 0.02, turn, foot: 0.4, with: [{ shape: ["faced0", "faced1"], many: 7, near: [0, 22], size: [2.5, 10], sink: 0.03, turn }] }, { shape: "faced1", near: [60, 130], size: [14, 26], level: 0.45, sink: 0.02, turn, foot: 0.4, part: 60, with: [{ shape: ["faced0", "faced1"], many: 5, near: [0, 24], size: [3, 9], sink: 0.03, turn }] }, ...traces(p, sand)], { facing: [22, 38] });
};

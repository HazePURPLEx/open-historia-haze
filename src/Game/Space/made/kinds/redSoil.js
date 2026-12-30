/*! Open Historia — made worlds: green on red soil © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Red earth that shows wherever the green lets it: trees that keep their water in trunks like bottles, towers of red clay built by something small, table hills, and paths the rain has washed out.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), [deep, red, pale] = p.pick([["#742c16", "#a8502c", "#cf8a5c"], ["#6e3320", "#9c5636", "#c88e68"], ["#80301a", "#b25a2c", "#d8965a"]]), [leafA, leafB] = p.pick([["#3c5a2a", "#7c9450"], ["#36583a", "#74945e"], ["#505c28", "#929848"]]), say = {
    name: "Red soil", seed: p.seed, base: 0, skins: ["gravel", "grass", "rock", "sand"], own: { look: "dry", drift: pale, blows: [wind, 0.2] },
    sky: skyOf(p, { high: [28, 42], strong: 5.0, far: 7600, haze: "#e6d2ba", top: "#4c86b4", clouds: { many: 24, high: [1000, 1900], wide: [500, 1700], tall: 0.42 }, shade: ["#b6cade", "#b0704a", 1.1] }),
    land: [{ shape: "rolling", high: p.span(12, 20), wide: 760 }, { shape: "mesas", high: p.span(70, 130), wide: p.span(1100, 1500), from: 0.545, ledges: 3 }, { shape: "canyons", deep: p.span(6, 10), wide: 860, broad: 0.045 }, { shape: "rolling", high: 0.6, wide: 13, turns: 3 }],
    ground: [{ skin: "gravel", colours: [red, pale], wide: 60 }, { skin: "sand", colours: [deep, red], patch: [160, 0.50, 0.64], much: 0.8 }, { skin: "grass", colours: ["#5c6430", "#98924c"], patch: [70, 0.53, 0.61], flat: [0.26, 0.10], much: 0.85 }, { skin: "grass", colours: ["#8a7c3c", "#b8a45c"], patch: [130, 0.56, 0.66], flat: [0.26, 0.10], much: 0.7 }, { skin: "rock", colours: [deep, pale], steep: [0.18, 0.34], strata: 9 }],
    dyes: { leaf: [leafA, leafB], grass: ["#5a682e", "#9c9852"], bark: ["#8a6a54", "#c8a88c"], flower: ["#f0d060", "#f4e8d0", "#e89a3c"] }, grows: [
      { net: "tall", shape: "bottle", kinds: 2, every: 26, above: [-900, 900], level: 0.4, patch: [260, 0.46, 0.60], size: [0.7, 1.4], sink: 0.02, chance: 0.6 }, { net: "tall", shape: "mound", kinds: 2, every: 21, above: [-900, 900], level: 0.4, patch: [150, 0.48, 0.60], size: [0.8, 4.2], sink: 0.02, tints: [red, deep, "#b8683e"], chance: 0.6 }, { net: "tall", shape: "crag", kinds: 3, every: 32, above: [-900, 900], level: 0.7, patch: [150, 0.48, 0.60], size: [0.5, 3], sink: 0.35, tints: [deep, red], chance: 0.5 },
      { net: "mid", shape: "bush", every: 6, above: [-900, 900], level: 0.7, patch: [50, 0.48, 0.60], size: [0.5, 1.3], chance: 0.75 }, { net: "mid", shape: "block", kinds: 3, every: 8, above: [-900, 900], level: 0.9, patch: [50, 0.48, 0.60], size: [0.12, 0.6], sink: 0.3, tints: [deep, red, pale], chance: 0.6 },
      { net: "low", shape: "grass", every: 0.85, above: [-900, 900], level: 0.6, patch: [30, 0.50, 0.60], size: [0.6, 1.2] }, { net: "low", shape: "flower", every: 2.4, above: [-900, 900], level: 0.6, patch: [16, 0.54, 0.64], size: [0.7, 1.2] }, { net: "low", shape: "pebble", kinds: 2, every: 1.5, above: [-900, 900], patch: [15, 0.44, 0.60], size: [0.03, 0.13], sink: 0.2, tints: [deep, red, pale], chance: 0.6 },
    ],
    weather: { kind: "dust", many: 350, colour: pale, wind: [wind, 1.6] },
  };
  return settled(say, p, [{ shape: "bottle0", near: [24, 40], size: [1.5, 1.9], level: 0.3, sink: 0.02, room: 5, with: [{ shape: ["mound0", "mound1"], many: 3, near: [5, 14], size: [1.4, 3.4], sink: 0.02, tint: [red, "#b8683e"] }] }, { shape: "mound0", near: [22, 50], size: [5, 7], level: 0.35, sink: 0.02, tint: red, foot: 0.4, part: 45, with: [{ shape: ["mound0", "mound1"], many: 5, near: [1, 12], size: [1, 3.4], sink: 0.02, tint: [red, deep, "#b8683e"] }] }, { shape: "bottle1", near: [50, 110], size: [1.3, 1.8], level: 0.35, sink: 0.02, room: 5, part: 70 }, ...traces(p, pale)]);
};

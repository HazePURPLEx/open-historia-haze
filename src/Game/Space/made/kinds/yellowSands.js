/*! Open Historia — made worlds: yellow sands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A sea of sand that the wind still moves: crests that smoke, arches it has cut out of what rock was there, and the bones of something that lived when there was water.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const way = p.span(0, 3.1), wind = (way * 180) / Math.PI + 90, [low, mid, high] = p.pick([["#a87440", "#d09c5c", "#f0cf98"], ["#9c7048", "#c8996a", "#eccca0"], ["#b07c38", "#daa650", "#f4d692"]]), stone = p.pick(["#c08a58", "#b89868", "#a87a5c"]), say = {
    name: "Yellow sands", seed: p.seed, base: 0, skins: ["sand", "gravel", "rock", "plates"], own: { look: "dry", drift: high, blows: [wind, 0.55] },
    sky: skyOf(p, { high: [17, 28], strong: 4.5, far: 6500, haze: "#ecd4a2", top: "#5a7f94", ripples: 1, shade: ["#b8b4b0", "#d8a468", 0.80], clouds: { many: 8, high: [2200, 3200], wide: [900, 2600], tall: 0.09 } }),
    land: [{ shape: "downs", high: p.span(30, 70), wide: 1700 }, { shape: "dunes", high: p.span(48, 78), wide: p.span(300, 440), way }, { shape: "dunes", high: p.span(3.5, 6), wide: p.span(52, 84), way: way + p.span(0.35, 0.8) }, { shape: "stacks", every: p.span(520, 800), wide: [30, 80], high: [50, 130], chance: 0.42 }],
    ground: [{ colours: [mid, high], wide: 120 }, { colours: [low, mid], patch: [380, 0.50, 0.66], much: 0.6 }, { skin: "gravel", colours: ["#8c6644", "#b0845a"], patch: [240, 0.60, 0.68], flat: [0.10, 0.03], much: 0.8 }, { colours: [low, mid], steep: [0.05, 0.16], much: 0.35 }, { skin: "rock", colours: [stone, "#dcb888"], steep: [0.24, 0.36], bands: 4.2 }],
    dyes: {}, grows: [{ net: "tall", shape: "hoodoo", kinds: 3, every: 210, above: [-900, 900], level: 0.3, patch: [600, 0.52, 0.60], size: [14, 34], sink: 0.03, tints: [stone, "#c9a070"], chance: 0.8 }, { net: "tall", shape: "crag", kinds: 3, every: 40, above: [-900, 900], level: 0.45, patch: [260, 0.54, 0.64], size: [0.6, 3.4], sink: 0.35, tints: [stone, "#c9a070"], chance: 0.6 }, { net: "mid", shape: "block", kinds: 3, every: 8, above: [-900, 900], level: 0.4, patch: [60, 0.55, 0.66], size: [0.1, 0.5], sink: 0.3, tints: [stone, "#b89468"], chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.6, above: [-900, 900], level: 0.3, patch: [18, 0.55, 0.66], size: [0.03, 0.11], sink: 0.2, tints: [stone, "#d8bc8c", "#7f6a50"], chance: 0.6 }],
    weather: { kind: "dust", many: 1300, colour: high, wind: [wind, 5] },
  }, big = p.dice() < 0.5;
  const arch = { shape: p.pick(["arch0", "arch1"]), near: [80, 130], size: [28, 40], level: 0.3, sink: 0.03, tint: stone, feet: [[-0.80, 0, 0.20], [0.80, 0, 0.20]], room: 30 }, bones = { shape: "bones", near: big ? [60, 95] : [100, 180], size: [1, 1.25], level: 0.14, sink: 1.1, room: 22, part: 60 };
  return settled(say, p, [...(big ? [bones, arch] : [arch, bones]), { shape: "hoodoo1", near: [70, 150], size: [18, 28], level: 0.3, sink: 0.03, tint: "#c9a070", part: 70, feet: [] }, ...traces(p, low)]);
};

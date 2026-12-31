/*! Open Historia — made worlds: Pluto © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The shore of the frozen heart: a plain of cream ice in cells like the bottom of a dry lake, each slowly boiling up in its middle, and mountains of ice as high as the Rockies floating in it. The Sun is only the brightest star, and the haze over the horizon is blue.
import { settled, skyOf, stones, traces } from "./parts.js";

export default (known) => {
  const p = known, tones = ["#8a6a54", "#bfa48a", "#e6d6bf"], [low, mid, high] = tones, cream = ["#e2d3b8", "#fbf4e4"], sunWay = p.span(0, 360), sky = skyOf(p, { own: true, thin: true, seen: 0.86, high: [8, 11], sunWay, strong: 3.4, far: 5200, deep: 60, haze: "#9cc0ea", top: "#0c1424", shade: ["#7f98c4", "#b09c84", 0.85] }), say = {
    name: "Pluto", seed: p.seed, base: 0, pull: 0.62, skins: ["snow", "gravel", "rock", "ice"], own: { look: "ice", colours: ["#8fb0c4", "#eef4f8"], drift: high, blows: [0, 0] },
    sky: { ...sky, space: 1, through: 0.9, top: "#04060c", fall: 11 },
    land: [{ shape: "rolling", high: 4, wide: 1600, turns: 3 }, { shape: "pieces", wide: 150, rim: -7, edge: 20, odd: 1.2, slope: 34 }, { shape: "ridges", high: 620, wide: 1300, some: 0.34, turns: 5 }, { shape: "stacks", every: 460, wide: [50, 150], high: [40, 190], chance: 0.35 }, { shape: "craters", every: 26, wide: [2.4, 7], deep: 0.14, chance: 0.5 }],
    ground: [{ colours: cream, wide: 120 }, { colours: ["#c8b294", "#dfceb0"], where: [1, "seam"], much: 0.85 }, { skin: "gravel", colours: [mid, high], above: [14, 40], much: 0.6 }, { skin: "ice", colours: ["#a4b8c4", "#e8eef0"], steep: [0.16, 0.30], own: 0.25 }, { skin: "gravel", colours: ["#6e3a26", "#9a5a3c"], above: [20, 60], patch: [210, 0.56, 0.66], much: 0.7 }],
    dyes: { ice: ["#7fa4bc", "#eaf2f6"] }, grows: [{ net: "tall", shape: "iceblock", kinds: 2, every: 40, above: [-900, 900], level: 0.7, patch: [300, 0.52, 0.62], size: [0.6, 5], sink: 0.25, chance: 0.55 }, ...stones(["#c8b49a", "#e6d6bf", "#8a5a44"], { thick: 0.55, crag: [0.5, 2.6] })],
  };
  return settled(say, p, [{ shape: "serac1", near: [50, 90], size: [16, 24], level: 0.4, sink: 0.08, with: [{ shape: ["iceblock0", "iceblock1", "serac0"], many: 8, near: [0, 18], size: [1, 6], sink: 0.2, level: 0.6 }] }, { shape: "frostflower0", near: [12, 26], size: [1.4, 2.2], level: 0.4, sink: 0.05, part: 55 }, { shape: "serac0", near: [110, 240], size: [18, 30], level: 0.5, sink: 0.1, part: 60 }, ...traces(p, "#cbb79a")], { over: 34, brink: true, facing: [44, 70] });
};

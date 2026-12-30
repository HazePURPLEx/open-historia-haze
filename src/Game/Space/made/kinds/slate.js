/*! Open Historia — made worlds: grey-blue slate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Old sea floor stood on edge: blue-grey sheets in long rows like the backs of books, screes of flakes that would ring under a boot, rust where iron runs out of it, and deep cold ravines.
import { between, settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const way = p.span(0, 3.1), wind = p.span(0, 360), rust = p.pick(["#77533f", "#6e4e44", "#7f6244"]), say = {
    name: "Grey-blue slate", seed: p.seed, base: 0, skins: ["slate", "gravel", "rock", "sand"], own: { look: "dry", drift: "#9fb0b8", blows: [wind, 0.3] },
    sky: skyOf(p, { high: [16, 28], strong: 4.7, far: 7000, haze: "#c0ccd2", top: "#465f74", clouds: { many: 22, high: [1100, 2000], wide: [900, 2600], tall: 0.2 }, shade: ["#b4cadb", "#76808a", 1.25] }),
    land: [{ shape: "downs", high: p.span(90, 150), wide: 1300 }, { shape: "blades", high: p.span(48, 90), wide: p.span(190, 280), long: 4.5, way, some: p.span(0.5, 0.64), lean: 0.62 }, { shape: "blades", high: p.span(7, 14), wide: p.span(44, 66), long: 5, way: way + 0.08, some: 0.55, lean: 0.62 }, { shape: "canyons", deep: p.span(40, 80), wide: 1600, broad: 0.035 }, { shape: "rolling", high: 0.7, wide: 11, turns: 3 }],
    ground: [{ skin: "slate", colours: ["#4a5a66", "#70828c"], wide: 70 }, { skin: "slate", colours: ["#333f4a", "#4c5a64"], patch: [300, 0.50, 0.64], much: 0.8 }, { skin: "gravel", colours: ["#5f6f78", "#8b9a9f"], patch: [130, 0.54, 0.64], much: 0.8 }, { skin: "sand", colours: [rust, "#94796a"], patch: [210, 0.62, 0.72], flat: [0.16, 0.05], much: 0.65 }, { skin: "rock", colours: ["#37444f", "#8496a0"], steep: [0.16, 0.30], bands: 5.5 }],
    dyes: {}, grows: [{ net: "tall", shape: "slabs", kinds: 2, every: 34, above: [-900, 900], level: 0.55, patch: [200, 0.50, 0.62], size: [1.4, 7], sink: 0.08, tints: ["#6b7d88", "#84969f", "#5a6a75"], chance: 0.6 }, { net: "tall", shape: "crag", kinds: 3, every: 24, above: [-900, 900], level: 0.7, patch: [130, 0.47, 0.6], size: [0.5, 2.6], sink: 0.3, tints: ["#53636e", "#42505a"], chance: 0.5 }, { net: "mid", shape: "block2", every: 4.4, above: [-900, 900], level: 0.9, patch: [40, 0.42, 0.58], size: [0.12, 0.62], sink: 0.2, tints: ["#566670", "#7a8c94", "#42505a", between(rust, "#566670", 0.45)], chance: 0.65 }, { net: "low", shape: "pebble", kinds: 2, every: 1.15, above: [-900, 900], patch: [14, 0.40, 0.58], size: [0.04, 0.16], sink: 0.1, tints: ["#566670", "#8496a0", "#3a4650"], chance: 0.7 }],
    weather: { kind: "dust", many: 500, colour: "#b8c4ca", wind: [wind, 2.4] },
  };
  return settled(say, p, [{ shape: "slabs1", near: [34, 60], size: [11, 16], tall: [1.1, 1.5], level: 0.35, sink: 0.06, tint: "#84969f" }, { shape: "slabs0", near: [48, 90], size: [7, 12], tall: [1.1, 1.6], level: 0.4, sink: 0.06, tint: "#788a94", part: 40 }, ...traces(p, "#8b9498")]);
};

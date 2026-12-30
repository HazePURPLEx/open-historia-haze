/*! Open Historia — made worlds: layered canyons © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Water cut it, layer under layer of red, cream and brown, then went away. He stands at the edge.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), deep = p.span(150, 260), [dark, mid, pale] = p.pick([["#8a4630", "#c07a4a", "#ecc898"], ["#7c3c34", "#b0684a", "#e4b890"], ["#94583a", "#c88c54", "#f0d4a2"]]), say = {
    name: "Layered canyons", seed: p.seed, base: 0, skins: ["gravel", "sand", "rock", "plates"], own: { look: "dry", drift: pale, blows: [wind, 0.4] },
    sky: skyOf(p, { high: [20, 32], strong: 4.6, far: 9000, haze: "#e4c4a0", top: "#5c7c90", clouds: { many: 7, high: [2000, 3000], wide: [900, 2400], tall: 0.1 }, shade: ["#a8b8c8", "#b87c54", 0.95] }),
    land: [{ shape: "downs", high: p.span(20, 45), wide: 1500 }, { shape: "canyons", deep: deep * 0.42, wide: p.span(1500, 2100), broad: p.span(0.13, 0.17) }, { shape: "canyons", deep: deep * 0.58, wide: p.span(1500, 2100), broad: p.span(0.085, 0.11) }, { shape: "stacks", every: 640, wide: [36, 90], high: [40, 120], chance: 0.35 }, { shape: "rolling", high: 0.8, wide: 14, turns: 3 }],
    ground: [{ colours: [mid, pale], wide: 90 }, { skin: "sand", colours: [dark, mid], patch: [300, 0.48, 0.62], much: 0.7 }, { skin: "plates", colours: [mid, pale], patch: [240, 0.55, 0.64], flat: [0.06, 0.02], much: 0.8 }, { skin: "rock", colours: [mid, pale], steep: [0.10, 0.22], bands: 7.5 }, { skin: "rock", colours: [dark, pale], steep: [0.20, 0.34], bands: 3.1, much: 0.75 }, { skin: "sand", colours: ["#d6b487", "#ecd6ae"], below: [-deep * 0.72, -deep * 0.86], flat: [0.16, 0.06], much: 0.9 }],
    dyes: {}, grows: [{ net: "tall", shape: "hoodoo", kinds: 3, every: 90, above: [-900, 900], level: 0.45, patch: [430, 0.54, 0.62], size: [9, 26], sink: 0.04, tints: [mid, dark], chance: 0.6 }, { net: "tall", shape: "crag", kinds: 3, every: 30, above: [-900, 900], level: 0.6, patch: [200, 0.46, 0.60], size: [0.6, 4], sink: 0.35, tints: [dark, mid, "#d8a878"], chance: 0.6 }, { net: "mid", shape: "block2", every: 5.5, above: [-900, 900], level: 0.7, patch: [54, 0.44, 0.58], size: [0.14, 0.8], sink: 0.2, tints: [dark, mid, pale], chance: 0.65 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-900, 900], patch: [18, 0.42, 0.58], size: [0.03, 0.14], sink: 0.2, tints: [dark, mid, pale], chance: 0.65 }],
    weather: { kind: "dust", many: 600, colour: pale, wind: [wind, 3] },
  };
  return settled(say, p, [{ shape: "hoodoo0", near: [36, 70], size: [11, 16], level: 0.3, sink: 0.03, tint: mid }, { shape: "hoodoo2", near: [50, 120], size: [12, 20], level: 0.4, sink: 0.03, tint: dark, part: 70 }, { shape: "arch0", near: [70, 170], size: [16, 26], level: 0.35, sink: 0.04, tint: mid, feet: [[-0.80, 0, 0.20], [0.80, 0, 0.20]], part: 130, room: 20 }, ...traces(p, dark)], { over: deep * 0.75 });
};

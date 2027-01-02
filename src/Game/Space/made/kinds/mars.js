/*! Open Historia — made worlds: Mars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Jezero: a lake lay here once, and a river laid down the red and cream beds that the wind now cuts into steps. Evening, when the dust turns the sky round the Sun blue, and whirls of dust go over the plain.
import { settled, skyOf, stones } from "./parts.js";

export default (known) => {
  const p = known, tones = ["#6a4432", "#a07458", "#cfa784"], [low, mid, high] = tones, stone = ["#5c4238", "#7c5644", "#4a3a36"], wind = p.span(0, 360), sky = skyOf(p, { own: true, thin: true, seen: 0.8, high: [9, 12], strong: 3.9, far: 3300, deep: 240, haze: "#e8b890", top: "#a07858", ripples: 0.6, shade: ["#b09a98", "#a06a50", 1.05] }), say = {
    name: "Mars", seed: p.seed, base: 0, pull: 3.7, skins: ["sand", "gravel", "rock", "plates"], own: { look: "layered", colours: ["#7c4a34", "#dcb692"], drift: high, blows: [wind, 0.45] },
    sky: { ...sky, warm: "#8fc0ee" },
    land: [{ shape: "rolling", high: 14, wide: 1200, turns: 5 }, { shape: "cones", every: 9000, wide: [3600, 4300], chance: 1, steep: 0.17, mouth: 0.15 }, { shape: "gorge", deep: 300, wide: 3600, broad: 0.12, ledges: 5, left: 0.3 }, { shape: "mesas", high: 80, wide: 1700, from: 0.60, ledges: 4 }, { shape: "craters", every: 460, wide: [16, 90], deep: 0.18, chance: 0.45, worn: 0.6, floor: 0.6 }, { shape: "dunes", high: 1.6, wide: 34, way: (wind * Math.PI) / 180 }],
    ground: [{ colours: [mid, high], wide: 110 }, { colours: ["#4c3a36", "#6e4e40"], patch: [420, 0.58, 0.66], flat: [0.12, 0.05], much: 0.8 }, { skin: "gravel", colours: [low, mid], patch: [140, 0.50, 0.63], much: 0.8 }, { skin: "plates", colours: ["#b88462", "#dcb694"], patch: [230, 0.54, 0.64], flat: [0.06, 0.02], much: 0.9 }, { skin: "rock", colours: [low, high], steep: [0.18, 0.32], strata: 14 }],
    dyes: {}, grows: [...stones([...stone, mid], { crag: [0.5, 2.8] }), { net: "low", shape: "orbs", kinds: 2, every: 3.4, above: [-900, 900], patch: [70, 0.62, 0.70], size: [0.04, 0.10], sink: 0.15, tints: ["#4c5660", "#3c444c"], chance: 0.6 }],
    weather: { kind: "dust", many: 800, colour: high, wind: [wind, 3] },
    plumes: Array.from({ length: 5 }, (_, n) => ({ at: [p.span(-1700, 1700), p.span(-1700, 1700)], y: -4, high: p.span(220, 520), wide: p.span(18, 32), lean: 0.14, up: 0.045 + n * 0.005, spin: p.span(1.1, 1.8), colour: "#dcae88" })),
  };
  return settled(say, p, [{ shape: "crag0", near: [18, 34], size: [2.6, 4], level: 0.35, sink: 0.26, tint: "#7c5644", with: [{ shape: ["crag0", "crag1", "crag2"], many: 12, near: [0, 14], size: [0.5, 2.2], sink: 0.32, tint: stone }] }, { shape: "crag2", near: [40, 90], size: [3, 5], tall: [0.6, 0.9], level: 0.35, sink: 0.28, tint: "#6a4a3e", part: 60 }, { shape: "meteor0", near: [12, 26], size: [0.5, 0.9], level: 0.35, sink: 0.25, part: 55 }], { over: 170, brink: true, facing: [22, 48] });
};

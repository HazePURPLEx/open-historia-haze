/*! Open Historia — made worlds: rivers of fire © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Black land that broke into plates over a sea of lava. It runs in deep winding valleys, mountains of fire smoke on the horizon, and chimneys spit beside the way. He comes down on the shore of one of the bright lakes seen from space.
import { shoreNear } from "../onGlobe.js";
import { by, mouths, settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wide = { shape: "rifts", wide: p.span(120, 160), half: p.span(9, 12), deep: p.span(6.5, 8.5), odd: p.span(1.6, 2.6), some: 0.72 };
  const lake = { key: p.place, style: "fire" }, tones = ["#2b2523", "#3a312d", "#1d1a1a"], wind = p.span(0, 360), say = {
    name: "Rivers of fire", seed: p.seed, base: 26, skins: ["crust", "plates", "rock", "gravel"], sea: { look: "lava", at: 0, colour: "#5a1c08", drink: [0, 0, 0] }, own: { look: "molten", drift: "#4a3c34", blows: [wind, 0.25] },
    sky: skyOf(p, { own: true, high: [12, 24], strong: 5.4, far: 5200, deep: 900, haze: "#d07a3c", top: "#33211f", thin: false, clouds: { many: 14, high: [900, 1700], wide: [900, 2600], tall: 0.22 }, shade: ["#c0694a", "#5a2412", 0.95], dim: 0.74 }),
    land: [
      { shape: "rolling", high: p.span(9, 15), wide: 520 }, { shape: "cones", every: p.span(3300, 4600), wide: [900, 1500], chance: 0.8, steep: 0.46, mouth: 0.17 }, { shape: "canyons", deep: p.span(46, 58), wide: p.span(1150, 1700), broad: p.span(0.050, 0.068) }, { shape: "flows", high: p.span(7, 12), wide: p.span(210, 340) }, { shape: "blisters", every: 95, wide: [6, 17], chance: 0.35, steep: 0.42 }, { shape: "rolling", high: 0.5, wide: 7, turns: 3 }, { shape: "pools", ...lake, at: shoreNear(lake, p.spot), radius: p.radius, deep: 9 },
      wide, { shape: "rifts", wide: p.span(36, 48), half: p.span(1.9, 2.6), deep: p.span(1.9, 2.5), odd: p.span(0.3, 0.5), some: 0.50, aside: { ...wide, seed: p.seed + 808 } },
    ],
    ground: [
      { skin: "crust", colours: ["#2e2826", "#5a4a42"], wide: 60 }, { skin: "crust", colours: ["#251f1e", "#40332f"], patch: [240, 0.52, 0.64] }, { skin: "gravel", colours: ["#54453c", "#7a6454"], patch: [150, 0.55, 0.66], much: 0.85 }, { skin: "plates", colours: ["#302725", "#4c3e38"], flat: [0.05, 0.015], patch: [330, 0.50, 0.60] },
      { skin: "rock", colours: ["#352b29", "#6e594c"], steep: [0.16, 0.32], wide: 20 }, { skin: "crust", colours: ["#2a1410", "#3a1a12"], where: [1, "runs"], own: 1, much: 0.9 }, { skin: "crust", colours: ["#3a1408", "#4a1a0a"], where: [1, "mouth"], own: 1 }, { skin: "crust", colours: ["#1c1412", "#2a1a16"], below: [1.6, 0.3], own: 0.8 },
      { skin: "rock", colours: ["#2a1d19", "#46302a"], where: [7, "walls"], own: 0.12, much: 0.9 }, { skin: "crust", colours: ["#1c1210", "#2c1a15"], where: [7, "floor"], flat: [0.36, 0.22], own: 0.72 },
      { skin: "rock", colours: ["#2a1d19", "#46302a"], where: [8, "walls"], own: 0.2, much: 0.9 }, { skin: "crust", colours: ["#3a1408", "#4a1a0a"], where: [8, "floor"], flat: [0.36, 0.22], own: 1 },
    ],
    dyes: {}, grows: [
      { net: "tall", shape: "needle", kinds: 2, every: 74, above: [3, 400], level: 0.6, patch: [420, 0.50, 0.62], size: [6, 26], sink: 0.12, tints: ["#2a2220", "#3a2f2a"], chance: 0.5 }, { net: "tall", shape: "crag", kinds: 3, every: 27, above: [2, 400], level: 0.7, patch: [160, 0.44, 0.6], size: [0.6, 3.6], sink: 0.3, tints: tones, chance: 0.6 }, { net: "tall", shape: "vent", kinds: 2, every: 120, above: [4, 60], level: 0.35, patch: [300, 0.5, 0.6], size: [2.2, 6], sink: 0.02, tints: ["#352a26", "#463731"], chance: 0.6 },
      { net: "mid", shape: "block", kinds: 3, every: 6.5, above: [1, 400], level: 0.9, patch: [48, 0.44, 0.6], size: [0.15, 0.8], sink: 0.3, tints: tones, chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [1, 400], patch: [14, 0.42, 0.6], size: [0.04, 0.17], sink: 0.2, tints: [...tones, by("#2b2523", 1.8)], chance: 0.6 },
    ],
    weather: { kind: "embers", colour: "#ff7a2a", wind: [wind, 1.6] },
  };
  say.plumes = mouths(say, 1).map((one) => ({ at: [one.x, one.z], y: one.y, high: p.span(1100, 1700), wide: p.span(260, 420), lean: 0.55, up: 0.012, colour: "#3a302c", glow: 0.9 }));
  const made = settled(say, p, [{ shape: "vent0", near: [34, 62], size: [6, 8.5], level: 0.25, tint: "#463731", plume: { high: 26, wide: 5, colour: "#6a5a50", glow: 1.2, up: 0.09 } }, { shape: "vent1", near: [50, 120], size: [3, 5], level: 0.3, tint: "#3c302b", part: 60, plume: { high: 16, wide: 3, colour: "#6a5a50", glow: 1.2, up: 0.11 } }, { shape: "crag1", near: [70, 150], size: [6, 10], tall: [1.1, 1.5], level: 0.35, sink: 0.08, tint: "#4a403b", part: 70 }, { shape: "columns1", near: [60, 150], size: [11, 16], tall: [1.3, 2.0], level: 2, over: -9, under: -2, sink: 0.05, tint: "#3a302c", part: 40 }, { shape: "arch0", near: [110, 240], size: [22, 32], broad: true, level: 2, over: -9, under: -2, sink: 0.05, tint: "#3a302c", part: 60 }, ...traces(p, "#4a3c34")], { water: [20, 190, 1], beside: [[7, "floor"], [8, "floor"]], facing: [30, 80] });
  // (He looks along the shore, the chimney on the one side and the lake on the other.)
  const [seen] = made.finds, to = Math.atan2(seen.at[0] - made.start.x, made.start.z - seen.at[1]), aside = Math.atan2(Math.sin(made.start.turn - to), Math.cos(made.start.turn - to)); made.start.turn = to + Math.sign(aside) * Math.min(Math.abs(aside), 0.30);
  // Its night: no lamp but the lava. It throws its light over the shore from the side of the lake, reddens what hangs over it, and high above are the stars.
  const lakeward = (made.start.turn * 180) / Math.PI + p.pick([-1, 1]) * 42;
  return { ...made, night: { top: "#050305", rim: "#6a2410", warm: "#c8480f", fall: 6.5, space: 0.75, through: 0.8, clouds: null, light: { colour: "#ff7a34", strong: 5.2, from: [9, lakeward] }, suns: [{ from: [9, lakeward], colour: "#000000", wide: 0.0001 }], shade: ["#6a3a2c", "#8a3412", 1.5], film: { bright: 1.05 } } };
};

/*! Open Historia — made worlds: the great swamp, Delta Pavonis III © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: a drowned wood under violet mist. Mushrooms as high as trees stand in still black water, everything is teal or violet and wet, and only what is alive shines, in cyan. A ringed moon hangs in the mist.
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const moon = { ...p.bodies[0], from: [22, p.bodies[0].from[1]], wide: 11 }, side = p.pick([-1, 1]), say = {
    name: "The great swamp", seed: p.seed, base: 0.02, drowned: [60, 0.25], skins: ["bark", "grass", "gravel", "rock"], own: { look: "dry", drift: "#a99ad6", blows: [0, 0] }, sea: { at: 0, colour: "#0b2e36", drink: [0.9, 0.42, 0.40], foam: "#8fa8b8", froth: 0 },
    sky: { ...skyOf({ ...p, bodies: [moon] }, { own: true, high: [13, 15], sunWay: moon.from[1] + side * 74, strong: 3.0, far: 620, deep: 75, haze: "#a78ad0", top: "#1f6f90", shade: ["#7a8ac8", "#1f6a6c", 1.05], dim: 0.72, seen: 0.84 }), through: 0.8 },
    land: [{ shape: "rolling", high: 1.9, wide: 130, turns: 4 }, { shape: "pieces", wide: 17, rim: -0.5, edge: 1.6, odd: 0.25, slope: 4 }, { shape: "rolling", high: 0.3, wide: 6, turns: 3 }],
    ground: [{ skin: "bark", colours: ["#16242c", "#2f4450"], wide: 40 }, { skin: "grass", colours: ["#135048", "#28827a"], above: [0.15, 0.6], patch: [46, 0.40, 0.54] }, { skin: "grass", colours: ["#3f2c70", "#6d4fa8"], above: [0.3, 0.9], patch: [90, 0.54, 0.64], much: 0.85 }, { skin: "gravel", colours: ["#101c20", "#1f343c"], below: [0.22, 0] }],
    dyes: { leaf: ["#12504c", "#2f9a92"], grass: ["#0f4648", "#3aa39c"], weed: ["#0f4648", "#28827a"], accent: ["#6d3fa6", "#a99ad6"], flower: ["#7a52c4", "#45e0e6"], bark: ["#1a222e", "#4a4a6a"] }, grows: [
      { net: "tall", shape: "cap", kinds: 3, every: 23, above: [-1.3, 30], level: 0.6, patch: [170, 0.42, 0.52], size: [7, 25], stretch: [0.9, 1.25], sink: 0.02, chance: 0.7 }, { net: "tall", shape: "snag", kinds: 2, every: 26, above: [-1.5, 30], level: 0.6, patch: [120, 0.48, 0.58], size: [4, 11], sink: 0.03, chance: 0.6 },
      { net: "mid", shape: "bell", kinds: 2, every: 4.4, above: [0.1, 30], level: 0.6, patch: [34, 0.48, 0.60], size: [0.4, 1.3], sink: 0.02, chance: 0.7 }, { net: "mid", shape: "reed", every: 2.1, above: [-0.45, 0.15], patch: [26, 0.46, 0.58], size: [0.6, 1.2], chance: 0.8 }, { net: "low", shape: "grass", every: 0.95, above: [0.25, 30], level: 0.6, patch: [18, 0.44, 0.56], size: [0.4, 0.9] }, { net: "low", shape: "fern", every: 1.8, above: [0.2, 30], level: 0.6, patch: [20, 0.48, 0.60], size: [0.4, 0.9], chance: 0.7 },
    ],
    weather: { kind: "spores", many: 520, colour: "#7cecf0", wind: [40, 0.25] },
  };
  return settled(say, p, [{ shape: "cap1", near: [20, 30], size: [19, 23], level: 0.6, over: -1, sink: 0.02, with: [{ shape: ["bell0", "bell1"], many: 8, near: [-6, 6], size: [0.8, 1.8], sink: 0.02 }] }, { shape: "cap2", near: [34, 60], size: [22, 28], level: 0.6, over: -1.2, sink: 0.02, part: 45 }, { shape: "cap0", near: [50, 100], size: [24, 32], level: 0.6, over: -1.2, sink: 0.02, part: 45 }], { water: [6, 34, 1], toward: moon.from[1], free: 30 });
};

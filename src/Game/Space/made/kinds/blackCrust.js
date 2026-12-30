/*! Open Historia — made worlds: a black crust © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The fire is still there, only shut in: black plates that closed over it, cracks in which it can be seen, swellings that burst, splinters of black glass, and ash that falls without a sound.
import { mouths, settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), tones = ["#1b1a1c", "#262427", "#121113"], ash = p.pick(["#5a5654", "#4f4d52", "#625a54"]), say = {
    name: "A black crust", seed: p.seed, base: 0, skins: ["crust", "plates", "rock", "gravel"], own: { look: "molten", drift: ash, blows: [wind, 0.4] },
    sky: skyOf(p, { seen: 0.95, high: [9, 14], strong: 3.7, far: 2800, deep: 360, haze: "#b0806a", top: "#3a3844", clouds: { many: 26, high: [700, 1400], wide: [1100, 3000], tall: 0.2 }, shade: ["#8f8c94", "#4a2c22", 0.95] }),
    land: [
      { shape: "rolling", high: p.span(10, 18), wide: 620 }, { shape: "cones", every: p.span(2600, 3800), wide: [500, 1100], chance: 0.7, steep: 0.40, mouth: 0.24 }, { shape: "pieces", wide: p.span(150, 210), rim: -1.6, edge: 4.5, odd: p.span(2.4, 4), slope: 16 }, { shape: "pieces", wide: p.span(26, 38), rim: -0.42, edge: 1.5, odd: 0.35, slope: 3 }, { shape: "blisters", every: 60, wide: [6, 16], chance: 0.35, steep: 0.36 }, { shape: "rolling", high: 0.4, wide: 7, turns: 3 },
    ],
    ground: [
      { skin: "crust", colours: ["#131214", "#29272a"], wide: 60 }, { skin: "plates", colours: ["#1a191b", "#312f32"], patch: [260, 0.48, 0.60], flat: [0.12, 0.04] }, { skin: "gravel", colours: [ash, "#7a736e"], patch: [170, 0.60, 0.70], much: 0.5 }, { skin: "rock", colours: ["#161516", "#3a3738"], steep: [0.18, 0.34], wide: 18 },
      { skin: "crust", colours: ["#241210", "#301610"], where: [3, "seam"], patch: [170, 0.38, 0.52], own: 0.95, much: 0.9 }, { skin: "crust", colours: ["#30130a", "#421a0c"], where: [2, "seam"], own: 1 }, { skin: "crust", colours: ["#30130a", "#421a0c"], where: [1, "mouth"], own: 1 },
    ],
    dyes: {}, grows: [
      { net: "tall", shape: "swell", kinds: 2, every: 52, above: [-900, 900], level: 0.3, patch: [300, 0.46, 0.58], size: [2, 8], tall: [0.8, 1.2], sink: 0.04, tints: tones, chance: 0.7 }, { net: "tall", shape: "glass", kinds: 2, every: 36, above: [-900, 900], level: 0.5, patch: [220, 0.52, 0.62], size: [0.6, 3], sink: 0.05, chance: 0.7 }, { net: "tall", shape: "crag", kinds: 3, every: 25, above: [-900, 900], level: 0.7, patch: [150, 0.46, 0.60], size: [0.5, 3.2], sink: 0.35, tints: tones, chance: 0.55 },
      { net: "mid", shape: "block", kinds: 3, every: 6, above: [-900, 900], level: 0.9, patch: [46, 0.44, 0.58], size: [0.14, 0.8], sink: 0.25, tints: [...tones, "#3a3638"], chance: 0.65 }, { net: "low", shape: "pebble", kinds: 2, every: 1.25, above: [-900, 900], patch: [14, 0.42, 0.58], size: [0.03, 0.16], sink: 0.2, tints: [...tones, ash], chance: 0.65 },
    ],
    weather: { kind: "ash", many: 1100, colour: "#8a8482", wind: [wind, 1.1] },
  };
  say.plumes = mouths(say, 1, 5000).slice(0, 5).map((one) => ({ at: [one.x, one.z], y: one.y, high: p.span(700, 1300), wide: p.span(130, 240), lean: 0.5, up: 0.014, colour: "#4a4444", glow: 0.35 }));
  return settled(say, p, [{ shape: "swell0", near: [26, 44], size: [9, 13], tall: [0.9, 1.2], level: 0.3, foot: 0.8, sink: 0.03, tint: "#2a282b", broad: 75, plume: { high: 9, wide: 2.4, colour: "#5a5250", glow: 0.7, up: 0.08, off: 0.35 }, with: [{ shape: ["glass0", "glass1"], many: 5, near: [0, 14], size: [1, 3.2], sink: 0.05 }] }, { shape: "glass0", near: [34, 80], size: [6, 9], level: 0.4, sink: 0.05, part: 50, with: [{ shape: ["glass0", "glass1"], many: 6, near: [0, 12], size: [0.8, 3], sink: 0.05 }] }, { shape: "swell1", near: [44, 110], size: [7, 12], level: 0.3, broad: 75, foot: 0.8, sink: 0.03, tint: "#222023", part: 80 }, ...traces(p, ash)], { facing: [28, 46] });
};

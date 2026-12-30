/*! Open Historia — made worlds: iron plains © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Dark rust as far as one sees. The rock has weathered away between its veins of iron, so that they stand as walls, and round stones of iron lie where they rolled out.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), [low, mid, high] = p.pick([["#2a1a16", "#58362c", "#8a6250"], ["#2c1e1c", "#4e3834", "#836860"], ["#30190f", "#633a26", "#96664a"]]), rust = p.pick(["#86402a", "#94502e", "#7a3830"]), say = {
    name: "Iron plains", seed: p.seed, base: 0, skins: ["plates", "sand", "rock", "gravel"], own: { look: "dry", drift: "#8c5c48", blows: [wind, 0.35] },
    sky: skyOf(p, { high: [13, 23], strong: 4.8, far: 7000, haze: "#c49a84", top: "#575a68", shade: ["#a8a4b0", "#7c5444", 1.0] }),
    land: [{ shape: "rolling", high: p.span(12, 22), wide: 1100, turns: 4 }, { shape: "veins", high: p.span(5, 9), wide: p.span(330, 480), half: 9, nets: 2, dip: 0.2 }, { shape: "pieces", wide: p.span(17, 26), rim: 1.3, edge: 1.5, odd: 0.35, slope: 3 }, { shape: "craters", every: 520, wide: [30, 120], deep: 0.16, chance: 0.4, worn: 0.6, floor: 0.8 }],
    ground: [{ colours: [low, mid], wide: 60 }, { skin: "sand", colours: [mid, high], patch: [190, 0.48, 0.60], flat: [0.10, 0.04], much: 0.85 }, { skin: "gravel", colours: [low, "#453638"], patch: [110, 0.54, 0.64], much: 0.8 }, { skin: "rock", colours: [rust, "#b4683e"], where: [1, "vein"], much: 0.85 }, { skin: "rock", colours: ["#4a3432", rust], where: [2, "seam"], much: 0.8 }, { skin: "rock", colours: [low, rust], steep: [0.18, 0.32], wide: 14 }],
    dyes: {}, grows: [{ net: "tall", shape: "fin", kinds: 2, every: 40, above: [-900, 900], level: 0.4, patch: [300, 0.48, 0.60], size: [3, 11], tall: [0.4, 0.9], sink: 0.05, tints: [rust, "#6a3c30", "#4a3436"], chance: 0.75 }, { net: "tall", shape: "crag", kinds: 3, every: 30, above: [-900, 900], level: 0.7, patch: [170, 0.48, 0.60], size: [0.5, 3], sink: 0.35, tints: [low, mid, rust], chance: 0.5 }, { net: "mid", shape: "orbs", kinds: 2, every: 3.4, above: [-900, 900], level: 0.4, patch: [70, 0.48, 0.60], size: [0.3, 1.0], sink: 0.02, chance: 0.75 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-900, 900], patch: [16, 0.42, 0.58], size: [0.03, 0.14], sink: 0.2, tints: [low, mid, rust, "#5a5258"], chance: 0.65 }],
    weather: { kind: "dust", many: 600, colour: "#b07a60", wind: [wind, 3] },
  };
  return settled(say, p, [{ shape: "fin0", near: [34, 60], size: [15, 22], tall: [0.7, 0.9], level: 0.35, sink: 0.04, tint: rust }, { shape: "fin1", near: [46, 90], size: [10, 18], tall: [0.6, 0.9], level: 0.4, sink: 0.04, tint: "#6a3c30", part: 50 }, { shape: "meteor0", near: [16, 36], size: [1.4, 2.6], level: 0.4, sink: 0.2, part: 60 }, { shape: "fin0", near: [40, 100], size: [8, 14], tall: [0.6, 1], level: 0.4, sink: 0.04, tint: "#94583c" }, ...traces(p, "#5a4038")]);
};

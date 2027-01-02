/*! Open Historia — made worlds: the basalt coast, 61 Cygni II © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: islands that cooled slowly. The land is made of black columns with six sides: a pavement in steps along the sea, cliffs behind it, a jade sea between, and over it all, large, the red twin that lost its water.
import { settled, skyOf } from "../kinds/parts.js";

export default (known) => {
  const way = known.span(0, 360), twin = { ...known.bodies[0], from: [16, way], wide: 9.5 }, p = { ...known, bodies: [twin] }, tones = ["#3c4043", "#4c4e4e", "#2c2f32"], say = {
    name: "The basalt coast", seed: p.seed, base: 2, drowned: [60, 2], skins: ["rock", "gravel", "crust", "sand"], own: { look: "layered", colours: ["#1e2124", "#434646"], drift: "#6b6861", blows: [0, 0] }, sea: { at: 0, colour: "#2f8a74", drink: [0.26, 0.055, 0.075], foam: "#f6f4ec" },
    sky: { ...skyOf(p, { own: true, high: [13, 15], sunWay: way + 84, strong: 5.0, far: 7000, deep: 200, haze: "#efd2ae", top: "#4f8fae", seen: 1.05, ripples: 0.35, clouds: { many: 22, high: [1000, 2000], wide: [900, 2800], tall: 0.2 }, shade: ["#b4c8d0", "#5c6660", 1.1] }), through: 0.62 },
    land: [{ shape: "rolling", high: 11, wide: 700 }, { shape: "stacks", every: 300, wide: [40, 110], high: [28, 92], chance: 0.5 }, { shape: "flows", high: 5, wide: 180, many: 3 }, { shape: "pieces", wide: 5.2, rim: 0, edge: 0.3, odd: 0.28, slope: 0.35 }],
    ground: [{ skin: "rock", colours: ["#33363a", "#55554f"], wide: 50 }, { skin: "gravel", colours: ["#4a4a47", "#6b6861"], patch: [110, 0.52, 0.62], much: 0.8 }, { skin: "sand", colours: ["#2a2d30", "#44474a"], below: [1.1, 0.3], flat: [0.14, 0.05], much: 0.9 }, { skin: "crust", colours: ["#6a4427", "#8a5e36"], above: [0.9, 1.5], below: [3.0, 2.0], patch: [40, 0.44, 0.6], much: 0.6 }, { skin: "rock", colours: ["#25282b", "#4a4a47"], steep: [0.2, 0.36] }],
    dyes: {}, grows: [
      { net: "tall", shape: "pave", kinds: 2, every: 14, above: [-1.4, 3], level: 0.5, patch: [170, 0.34, 0.44], size: [6.5, 9.5], sink: 0.02, tints: tones, chance: 0.9 }, { net: "tall", shape: "columns", kinds: 2, every: 46, above: [-7, -1.4], level: 0.9, patch: [240, 0.50, 0.60], size: [5, 15], stretch: [0.8, 1.8], sink: 0.08, tints: tones, chance: 0.7 },
      { net: "mid", shape: "block", kinds: 3, every: 6, above: [-1, 90], level: 0.9, patch: [44, 0.48, 0.60], size: [0.14, 0.7], sink: 0.3, tints: tones, chance: 0.6 }, { net: "low", shape: "pebble", kinds: 2, every: 1.3, above: [-0.6, 90], patch: [14, 0.44, 0.60], size: [0.03, 0.14], sink: 0.2, tints: [...tones, "#8a8478"], chance: 0.6 },
    ],
  };
  return settled(say, p, [{ shape: "pave0", near: [12, 18], size: [9, 10.5], turn: way, level: 0.7, over: -1.5, under: 2.5, sink: 0.02, tint: tones[1], with: [{ shape: ["pave0", "pave1"], many: 7, near: [-3, 9], size: [6, 10], turn: way, sink: 0.02, tint: tones }] }, { shape: "columns1", near: [95, 150], size: [18, 24], tall: [1.3, 1.9], level: 1.5, over: -5, sink: 0.05, tint: tones[0], part: 30 }, { shape: "columns0", near: [150, 300], size: [22, 34], tall: [1.2, 1.9], level: 1.5, over: -9, sink: 0.05, tint: tones[2], part: 45 }], { water: [9, 80, 1], toward: way, free: 11 });
};

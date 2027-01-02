/*! Open Historia — made worlds: living light, Eta Cassiopeiae IV © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: living light. By day a quiet land of dark moss and pale grass; after dusk all that lives there shines in a soft yellow green, and the ground with it, under a moon with seas. Its night is the picture to see.
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const wind = p.span(0, 360), all = [0.6, 200], moon = { ...p.bodies[0], wide: 6.5 }, say = {
    name: "Living light", seed: p.seed, base: 4, skins: ["grass", "gravel", "rock", "bark"], own: { look: "dry", drift: "#c9d2bd", blows: [wind, 0] }, sea: { at: 0, colour: "#2c5f58", drink: [0.30, 0.10, 0.13], foam: "#e6ecd8", froth: 0.2, calm: [0, 0, -1e3] },
    sky: skyOf({ ...p, bodies: [moon] }, { own: true, high: [17, 20], strong: 4.0, far: 3200, deep: 170, haze: "#ead9b0", top: "#56808c", clouds: { many: 24, high: [900, 1700], wide: [800, 2400], tall: 0.24 }, shade: ["#a8bcae", "#5c6c48", 1.05], ripples: 0.08 }),
    land: [{ shape: "rolling", high: 13, wide: 560, turns: 4 }, { shape: "downs", high: 46, wide: 1500 }, { shape: "rolling", high: 0.35, wide: 9, turns: 3 }],
    ground: [{ skin: "grass", colours: ["#3e6040", "#6f8a58"], wide: 50 }, { skin: "grass", colours: ["#5c6645", "#93a680"], patch: [150, 0.50, 0.62], much: 0.8 }, { skin: "bark", colours: ["#2c3a2a", "#4d6d48"], patch: [70, 0.56, 0.66], much: 0.8 }, { skin: "gravel", colours: ["#4a5244", "#7f8a6a"], below: [1.4, 0.4] }, { skin: "rock", colours: ["#3a4038", "#6d745e"], steep: [0.22, 0.38] }],
    dyes: { leaf: ["#3d5240", "#93a680"], grass: ["#3e5a3a", "#b9c4ae"], flower: ["#d6f59a", "#c9d2bd"], accent: ["#c8ff7a", "#d6f59a"], bark: ["#1f2b22", "#5b6358"] }, grows: [
      { net: "tall", shape: "crook", kinds: 2, every: 24, above: all, level: 0.45, patch: [190, 0.45, 0.56], size: [6, 15], sink: 0.02, chance: 0.7 }, { net: "tall", shape: "globe", kinds: 2, every: 14, above: all, level: 0.5, patch: [110, 0.48, 0.58], size: [1.6, 4.6], sink: 0.02, chance: 0.6 }, { net: "tall", shape: "crag", kinds: 3, every: 42, above: [-1, 200], level: 0.7, patch: [140, 0.5, 0.62], size: [0.6, 3], sink: 0.35, tints: ["#5b6358", "#6d745e"], chance: 0.5 },
      { net: "mid", shape: "sprout", kinds: 2, every: 6.5, above: all, level: 0.6, patch: [40, 0.52, 0.62], size: [0.35, 0.9], sink: 0.02, chance: 0.6 }, { net: "mid", shape: "thread", kinds: 2, every: 3.4, above: all, level: 0.12, patch: [60, 0.40, 0.54], size: [1.2, 2.6], sink: -0.012, chance: 0.85 }, { net: "low", shape: "grass", every: 1.3, above: [0.9, 200], level: 0.5, patch: [26, 0.34, 0.48], size: [0.4, 0.95] }, { net: "low", shape: "fern", every: 3.0, above: all, level: 0.5, patch: [22, 0.52, 0.62], size: [0.4, 0.8], chance: 0.7 },
    ],
    weather: { kind: "spores", many: 420, colour: "#d6f59a", wind: [wind, 0.4] },
  };
  const made = settled(say, p, [{ shape: "crook0", near: [18, 28], size: [12, 14], level: 0.35, sink: 0.02, with: [{ shape: ["globe0", "globe1"], many: 8, near: [0, 10], size: [1.4, 3.4], sink: 0.02 }] }, { shape: "crook1", near: [26, 60], size: [11, 16], level: 0.4, sink: 0.02, part: 50 }, { shape: "globe0", near: [10, 18], size: [3.4, 4.4], level: 0.4, sink: 0.02, part: 45 }, { shape: "crook0", near: [50, 110], size: [13, 18], level: 0.4, sink: 0.02, part: 50 }], { water: [18, 90, 1], toward: moon.from[1], free: 16 });
  const looks = (made.start.turn * 180) / Math.PI;
  return { ...made, night: { top: "#04100f", rim: "#1a3a34", warm: "#1a3a34", fall: 5, space: 0.95, through: 0.95, clouds: null, heavens: { ...made.sky.heavens, bright: 1, sun: [14, looks + 110] }, light: { colour: "#b8d8c4", strong: 1.35, from: [38, looks + 46] }, suns: [{ from: [30, looks], colour: "#000000", wide: 0.0001 }], shade: ["#4c7a68", "#5c8a3c", 0.72], film: { bright: 1.0 }, sea: { colour: "#0a2420", foam: "#5c7a60" } } };
};

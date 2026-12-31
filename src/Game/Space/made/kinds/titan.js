/*! Open Historia — made worlds: Titan © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one moon with real air: thick, orange and still. Lakes of liquid gas as flat as glass lie between dark hills, rivers run into them, rain falls slowly in big drops, and the stones of the shore are ice as hard as rock, worn round.
import { settled, skyOf, stones, traces, underGiant } from "./parts.js";

export default (known) => {
  const { p, toward, sunWay } = underGiant(known, [40, 60]), tones = ["#5a3c20", "#8a5e30", "#b98a4e"], [low, mid, high] = tones, ice = ["#c8a878", "#a88858", "#dcc49a"], sky = skyOf(p, { own: true, thin: false, seen: 0.9, high: [14, 18], sunWay, strong: 2.0, far: 1700, deep: 300, haze: "#dc9446", top: "#a86428", shade: ["#d8984e", "#7a5028", 1.35], wind: 0.12 }), say = {
    name: "Titan", seed: p.seed, base: 5, pull: 1.35, skins: ["sand", "gravel", "rock", "plates"], sea: { at: 0, colour: "#3c2812", drink: [0.10, 0.16, 0.30], foam: "#a87c48" }, own: { look: "dry", drift: high, blows: [0, 0] },
    sky: { ...sky, through: 0.5, suns: [{ ...sky.suns[0], colour: "#5a3410" }] },
    land: [{ shape: "rolling", high: 17, wide: 900, turns: 5 }, { shape: "ridges", high: 150, wide: 900, some: 0.42, turns: 5 }, { shape: "canyons", deep: 14, wide: 760, broad: 0.045 }, { shape: "rolling", high: 0.6, wide: 12, turns: 3 }],
    ground: [{ colours: [mid, high], wide: 80 }, { colours: ["#38240f", low], patch: [260, 0.50, 0.62], much: 0.85 }, { skin: "gravel", colours: [mid, high], patch: [60, 0.50, 0.62], much: 0.7 }, { skin: "gravel", colours: ["#3a2714", "#6a4824"], below: [2.2, 0.4], much: 0.9 }, { skin: "rock", colours: [low, high], steep: [0.18, 0.32], wide: 24 }],
    dyes: {}, grows: [{ net: "tall", shape: "eggs", kinds: 2, every: 20, above: [-2, 8], level: 0.6, patch: [120, 0.46, 0.60], size: [0.5, 2.6], sink: 0.18, tints: ice, chance: 0.65 }, { net: "mid", shape: "pebble", kinds: 2, every: 3, above: [-1.5, 6], level: 0.7, patch: [40, 0.42, 0.56], size: [0.12, 0.5], sink: 0.25, tints: ice, chance: 0.75 }, ...stones(tones, { above: [2, 900], crag: [0.5, 2.8] })],
    weather: { kind: "rain", many: 900, colour: "#c89858", wind: [sunWay, 0.4] },
  };
  return settled(say, p, [{ shape: "eggs0", near: [12, 30], size: [2.6, 4], level: 0.4, sink: 0.12, over: 0.3, tint: ice[0], with: [{ shape: ["eggs0", "eggs1"], many: 8, near: [0, 9], size: [0.6, 1.8], sink: 0.15, tint: ice }] }, { shape: "arch1", near: [80, 170], size: [18, 28], level: 0.8, over: -5, under: 6, sink: 0.08, tint: low, broad: true, foot: 0.85, feet: [[-0.80, 0, 0.20], [0.80, 0, 0.20]], part: 40 }, { shape: "crag2", near: [30, 80], size: [4, 7], level: 0.5, sink: 0.25, tint: mid, part: 70 }, ...traces(p, "#6a4824")], { water: [9, 50, 1], toward });
};

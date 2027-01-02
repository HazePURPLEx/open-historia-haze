/*! Open Historia — made worlds: the broken world, Sirius III © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: he stands at the wound. A piece of this world as wide as an ocean is gone. Here the crust is torn into plates with fire between them, and what was torn out still hangs over the edge, mountain by mountain.
import { createLand } from "../land.js";
import { settled, skyOf } from "../kinds/parts.js";

const RAD = Math.PI / 180;
/** Where he stands before a rift with fire in it: on level ground at its edge, the star aside, the fire in sight and a way off. */
const brinkOf = (say, was, sun) => {
  const land = createLand({ ...say, finds: [] }); let best = { score: 0, ...was }; for (let n = 0; n < 2600 && best.score < 15; n += 1) { const a = n * 2.39996, d = 16 * Math.sqrt(n), x = Math.cos(a) * d, z = Math.sin(a) * d, y = land.height(x, z); if (y < 34) continue;
    for (const off of [-75, -60, -45, -32, 32, 45, 60, 75]) { const turn = (sun + off) * RAD, s = Math.sin(turn), c = Math.cos(turn), near = [3, 6].map((t) => land.height(x + s * t, z - c * t)); if (near.some((h) => Math.abs(h - y) > 0.9)) continue; let top = -9, score = 0; for (let t = 6; t < 420; t += 6) for (const q of [-0.35, 0, 0.35]) { if (q && t % 12) continue; const h = Math.max(0, land.height(x + Math.sin(turn + q) * t, z - Math.cos(turn + q) * t)), k = (h - y - 1.7) / t; if (!q) { if (k > top && h < 0.5) score += 1; top = Math.max(top, k); } else if (h < 0.5 && t > 30) score += 0.25; } if (top > 0.05) score *= 0.4; if (score > best.score) best = { score, x, z, turn }; } }
  return { x: best.x, z: best.z, turn: best.turn };
};
export default (p) => {
  const tones = ["#6b5d52", "#8a7a6a", "#4a403a"], wide = { shape: "rifts", wide: 520, half: 74, deep: 92, odd: 7, some: 0.9 }, sky = skyOf({ ...p, air: 0 }, { high: [13, 15], strong: 4.6, seen: 0.9, shade: ["#8a7f86", "#8a3c1c", 0.55] }), say = {
    name: "The broken world", seed: p.seed, base: 44, skins: ["gravel", "rock", "crust", "sand"], sea: { look: "lava", at: 0, colour: "#5a1c08", drink: [0, 0, 0] }, own: { look: "molten", drift: "#8a7a6a", blows: [0, 0] }, sky,
    land: [{ shape: "rolling", high: 10, wide: 700 }, { shape: "craters", every: 900, wide: [70, 260], deep: 0.20, chance: 0.6, worn: 0.5 }, wide, { shape: "rifts", wide: 130, half: 9, deep: 16, odd: 2.4, some: 0.6, aside: { ...wide, seed: p.seed + 303 } }, { shape: "pieces", wide: 30, rim: -0.5, edge: 1.2, odd: 0.5, slope: 3 }, { shape: "rolling", high: 0.5, wide: 9, turns: 3 }],
    ground: [{ skin: "gravel", colours: ["#54483f", "#8c7b6a"], wide: 60 }, { skin: "gravel", colours: ["#3c332e", "#5e5148"], patch: [200, 0.50, 0.62], much: 0.8 }, { skin: "rock", colours: ["#4a3d35", "#9a8774"], steep: [0.18, 0.34], strata: 11 }, { skin: "rock", colours: ["#2c201b", "#4a3329"], below: [26, 4], own: 0.35, much: 0.9 }, { skin: "crust", colours: ["#2a1610", "#3a1c12"], where: [3, "floor"], flat: [0.4, 0.2], own: 1 }],
    dyes: {}, grows: [
      { net: "tall", shape: "crag", kinds: 3, every: 30, above: [26, 900], level: 0.7, patch: [170, 0.44, 0.58], size: [0.7, 6], sink: 0.3, tints: tones, chance: 0.6 }, { net: "tall", shape: "slabs", kinds: 2, every: 84, above: [26, 900], level: 0.5, patch: [260, 0.50, 0.60], size: [3, 12], sink: 0.08, tints: tones, chance: 0.6 }, { net: "mid", shape: "block", kinds: 3, every: 6, above: [26, 900], level: 0.9, patch: [46, 0.44, 0.58], size: [0.15, 0.9], sink: 0.28, tints: tones, chance: 0.65 }, { net: "low", shape: "pebble", kinds: 2, every: 1.25, above: [26, 900], patch: [14, 0.42, 0.58], size: [0.03, 0.16], sink: 0.2, tints: tones, chance: 0.65 },
    ],
    weather: { kind: "embers", many: 260, colour: "#ff7a2a", wind: [30, 0.6] },
  };
  const made = settled(say, p, [{ shape: "slabs0", near: [40, 80], size: [9, 13], tall: [1, 1.4], level: 0.45, sink: 0.06, over: 26, tint: tones[1] }, { shape: "crag1", near: [60, 150], size: [4, 6], level: 0.5, sink: 0.2, over: 26, tint: tones[0], part: 60 }, { shape: "slabs1", near: [90, 200], size: [9, 16], level: 0.5, sink: 0.06, over: 26, tint: tones[2], part: 60 }], { facing: [30, 70] });
  // (What was torn out: the largest far off and high, the small ones between. They hang still; `y` is where.)
  made.start = brinkOf(say, made.start, sky.light.from[1]);
  const { x, z, turn } = made.start, hung = Array.from({ length: 34 }, (_, n) => { const t = (n + 0.5) / 34, d = 1500 + 6000 * t, a = turn + 0.35 * Math.sin(n * 2.4) + p.span(-0.55, 0.55), big = d * (0.010 + 0.060 * p.span(0, 1) ** 3), up = d * p.span(0.07, 0.42) + 60; return { shape: `shard${n % 3}`, at: [x + Math.sin(a) * d, z - Math.cos(a) * d], y: 44 + up, size: big, tall: p.span(0.7, 1.2), turn: p.span(0, 360) }; });
  // (There is no air to carry dust, but sparks rise out of the rifts all the same.)
  return { ...made, weather: say.weather, finds: [...made.finds, ...hung] };
};

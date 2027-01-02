/*! Open Historia — made worlds: the hot springs, Procyon IV © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: hot water that has built the land. Terraces of pale stone one over another up whole hills, each with a pool of blue water behind its rim, amber where living films lie along the edge, and steam that never clears.
import { createLand } from "../land.js";
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const wind = p.span(0, 360), steam = (high, wide) => ({ high, wide, colour: "#ffffff", up: 0.05, off: 0.3 }), say = {
    name: "The hot springs", seed: p.seed, base: -0.5, drowned: [60, -0.4], skins: ["stone", "salt", "sand", "rock"], own: { look: "dry", drift: "#f0e8d8", blows: [wind, 0.2] }, sea: { at: 0, colour: "#1f97a4", drink: [0.34, 0.045, 0.035], foam: "#ffffff", froth: 0.2 },
    sky: skyOf(p, { own: true, high: [22, 25], strong: 4.3, far: 5200, deep: 200, haze: "#dfe9e8", top: "#3f8fc4", clouds: { many: 26, high: [1000, 2000], wide: [900, 2600], tall: 0.26 }, shade: ["#a8cce0", "#d0b88c", 1.0], ripples: 0.06 }),
    land: [{ shape: "rolling", high: 2.6, wide: 300, turns: 2 }, { shape: "pieces", wide: 40, rim: 1.25, edge: 3.0, odd: 0.16, slope: 1.2 }, { shape: "mesas", high: 110, wide: 1300, from: 0.60, ledges: 7 }, { shape: "rolling", high: 0.15, wide: 6, turns: 3 }],
    ground: [{ skin: "stone", colours: ["#d2c3a6", "#f0e8d8"], wide: 60 }, { skin: "salt", colours: ["#ece4d2", "#fbf7ee"], patch: [130, 0.50, 0.60], much: 0.9 }, { skin: "stone", colours: ["#b08a52", "#d9b878"], patch: [90, 0.56, 0.66], much: 0.8 }, { skin: "sand", colours: ["#a8602a", "#d08a3c"], below: [1.5, 0.35], much: 0.85 }, { skin: "salt", colours: ["#bfe6de", "#eef8f2"], below: [0.10, -0.5], much: 0.9 }, { skin: "stone", colours: ["#b9a688", "#efe6d2"], steep: [0.16, 0.30], strata: 3 }],
    dyes: { crust: ["#a8602a", "#e0cda4", "#f6f1e6"], pool: ["#137a92", "#7fe0d8"], salt: ["#d9b878", "#fbf7ee"] }, grows: [
      { net: "tall", shape: "stair", kinds: 2, every: 150, above: [0.2, 90], level: 0.34, patch: [300, 0.42, 0.52], size: [8, 24], sink: 0.02, chance: 0.75 }, { net: "tall", shape: "stair1", every: 34, above: [0.5, 60], level: 0.2, patch: [150, 0.50, 0.60], size: [2, 5.5], sink: 0.02, chance: 0.6 }, { net: "tall", shape: "spout", kinds: 2, every: 60, above: [0.5, 60], level: 0.3, patch: [200, 0.55, 0.63], size: [1, 3], sink: 0.03, chance: 0.5 },
      { net: "mid", shape: "block", kinds: 3, every: 7, above: [0.2, 200], level: 0.9, patch: [44, 0.52, 0.62], size: [0.1, 0.45], sink: 0.3, tints: ["#d2c3a6", "#b9a688"], chance: 0.5 }, { net: "low", shape: "pebble", kinds: 2, every: 1.5, above: [0, 200], patch: [14, 0.48, 0.60], size: [0.03, 0.10], sink: 0.2, tints: ["#d2c3a6", "#ece4d2", "#b08a52"], chance: 0.55 },
    ],
  };
  const made = settled(say, p, [{ shape: "stair0", near: [38, 54], size: [26, 30], level: 0.4, flat: 28, sink: 0.02, room: 28, plume: steam(46, 14), with: [{ shape: ["stair1"], many: 5, near: [12, 22], size: [2, 4], sink: 0.02, level: 0.3 }] }, { shape: "stair1", near: [10, 14], size: [5, 6], level: 0.3, flat: 6, sink: 0.02, part: 24 }, { shape: "stair1", near: [16, 26], size: [5, 7], level: 0.3, flat: 7, sink: 0.02, part: 34 }, { shape: "stair1", near: [74, 130], size: [22, 32], level: 0.4, flat: 26, sink: 0.02, room: 26, part: 50, plume: steam(50, 16) }, { shape: "stair0", near: [130, 260], size: [30, 44], level: 0.4, flat: 36, sink: 0.02, room: 36, part: 55, plume: steam(70, 24) }], { water: [4, 60, 1], facing: [70, 125] });
  // (He arrives close by, where no swelling of the ground stands between him and the pans.)
  const land = createLand({ ...say, finds: [] }), [seen] = made.finds; let best = null;
  for (let n = 0; n < 2600; n += 1) {
    const a = n * 2.39996, d = 1.8 * Math.sqrt(n), x = made.start.x + Math.cos(a) * d, z = made.start.z + Math.sin(a) * d, y = land.height(x, z), t = Math.atan2(seen.at[0] - x, z - seen.at[1]) + 0.3; if (y < 2.5 || made.finds.some((one) => Math.hypot(one.at[0] - x, one.at[1] - z) < one.size * 0.75 + 3)) continue;
    const lean = Math.max(...[0, 1, 2, 3, 4, 5].map((k) => Math.abs(land.height(x + Math.cos(k * 1.047) * 2, z + Math.sin(k * 1.047) * 2) - y))); let wet = 0, shut = 0; for (const q of [-0.7, -0.35, 0, 0.35, 0.7]) { let top = -9; for (let m = 4; m < 120; m *= 1.25) { const h = land.height(x + Math.sin(t + q) * m, z - Math.cos(t + q) * m), k = (Math.max(h, 0) - y - 1.7) / m; if (k >= top) { top = k; if (h < -0.1) wet += 1; } } if (top > -0.02) shut += 1; }
    const far = Math.hypot(seen.at[0] - x, seen.at[1] - z), score = wet + Math.min(y, 9) * 1.5 - shut * 6 - lean * 8 - Math.abs(far - 48) * 0.25; if (!best || score > best.score) best = { x, z, t, score };
  }
  return best ? { ...made, start: { x: best.x, z: best.z, turn: best.t } } : made;
};

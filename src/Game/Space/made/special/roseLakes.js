/*! Open Historia — made worlds: the rose salt lakes, Ross 154 III © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: a sea that dries up without a wave. White salt and rose brine under a low red star, so still that the whole sky lies in it a second time, and towers of salt that grew where springs rose.
import { createLand } from "../land.js";
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const body = { ...p.bodies[0], wide: 5.5 }, say = {
    name: "The rose lakes", seed: p.seed, base: -0.24, drowned: [60, -0.1], skins: ["salt", "stone", "sand", "rock"], own: { look: "dry", drift: "#f0ebe6", blows: [0, 0] }, sea: { at: 0, colour: "#b23c54", drink: [0.10, 1.3, 0.85], foam: "#f6e4de", froth: 0.1 },
    sky: skyOf({ ...p, bodies: [body] }, { own: true, high: [8, 10], strong: 4.4, far: 6500, deep: 260, haze: "#f2b4a8", top: "#56749f", ripples: 0, clouds: { many: 22, high: [1300, 2300], wide: [1200, 3600], tall: 0.12 }, shade: ["#c8b0c8", "#c86c74", 1.05] }),
    land: [{ shape: "rolling", high: 1.0, wide: 380, turns: 3 }, { shape: "mesas", high: 120, wide: 2600, from: 0.70, ledges: 3 }, { shape: "pieces", wide: 26, rim: 0.34, edge: 1.5, odd: 0.12, slope: 3 }, { shape: "pieces", wide: 6.5, rim: 0.10, edge: 0.45, odd: 0.02, slope: 1 }],
    ground: [{ skin: "salt", colours: ["#e6dfda", "#faf6f2"], wide: 80 }, { skin: "salt", colours: ["#e0b4b0", "#f2d8d0"], patch: [150, 0.48, 0.60], much: 0.8 }, { skin: "salt", colours: ["#c86c74", "#e0a8a0"], below: [0.22, -0.05], much: 0.85 }, { skin: "salt", colours: ["#f6f1ec", "#ffffff"], where: [2, "seam"], much: 0.9 }, { skin: "stone", colours: ["#a8888a", "#e0cfc8"], steep: [0.2, 0.36], strata: 6 }],
    dyes: { salt: ["#d8b4ac", "#fbf6f2"] }, grows: [
      { net: "tall", shape: "tufa", kinds: 2, every: 44, above: [-1.1, 2], level: 0.7, patch: [300, 0.46, 0.56], size: [4, 26], stretch: [1.3, 2.2], sink: 0.03, chance: 0.6 }, { net: "tall", shape: "halite", kinds: 2, every: 13, above: [-0.4, 6], level: 0.6, patch: [90, 0.52, 0.62], size: [0.3, 1.2], sink: 0.2, chance: 0.6 },
      { net: "mid", shape: "halite", kinds: 2, every: 3.6, above: [-0.3, 6], level: 0.7, patch: [34, 0.52, 0.62], size: [0.06, 0.3], sink: 0.2, chance: 0.7 }, { net: "low", shape: "pebble", kinds: 2, every: 1.5, above: [0.05, 6], patch: [14, 0.50, 0.62], size: [0.02, 0.08], sink: 0.2, tints: ["#f6f1ec", "#e0b4b0"], chance: 0.6 },
    ],
  };
  const made = settled(say, p, [{ shape: "tufa0", near: [64, 84], size: [24, 28], tall: [1.7, 2.0], level: 0.6, over: -1.2, under: 1, sink: 0.03, with: [{ shape: ["tufa0", "tufa1"], many: 5, near: [0, 16], size: [4, 14], tall: [1.3, 1.9], sink: 0.03 }, { shape: ["halite0", "halite1"], many: 10, near: [0, 12], size: [0.3, 1.1], sink: 0.2 }] }, { shape: "tufa1", near: [60, 130], size: [24, 36], tall: [1.6, 2.2], level: 0.6, over: -1.2, sink: 0.03, part: 45 }, { shape: "tufa0", near: [110, 240], size: [34, 52], tall: [1.6, 2.2], level: 0.6, over: -1.2, sink: 0.03, part: 50 }], { water: [5, 60, 1], facing: [26, 46] });
  // (Nothing here lies high over the brine, so he arrives on the nearest rim of salt that is wide enough to stand on.)
  const land = createLand({ ...say, finds: [] }), [seen] = made.finds; let best = null; for (let n = 1; n < 1600; n += 1) { const a = n * 2.39996, d = 0.7 * Math.sqrt(n), x = made.start.x + Math.cos(a) * d, z = made.start.z + Math.sin(a) * d, y = land.height(x, z), low = Math.min(...[0, 1, 2, 3, 4, 5].map((k) => land.height(x + Math.cos(k * 1.047) * 0.7, z + Math.sin(k * 1.047) * 0.7))), way = Math.atan2(seen.at[0] - x, z - seen.at[1]), film = [-0.6, -0.3, 0, 0.3, 0.6].reduce((sum, q) => sum + [2, 3, 4.5, 6.5, 9, 13].filter((m) => { const h = land.height(x + Math.sin(way + q) * m, z - Math.cos(way + q) * m); return h < 0.005 && h > -0.09; }).length, 0), score = Math.min(low, 0.2) * 40 - film * 1.5 - d * 0.1 - (y > 0.9 ? 9 : 0); if (!best || score > best.score) best = { x, z, score }; }
  return { ...made, start: { x: best.x, z: best.z, turn: Math.atan2(seen.at[0] - best.x, best.z - seen.at[1]) } };
};

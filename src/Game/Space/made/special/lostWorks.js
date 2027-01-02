/*! Open Historia — made worlds: the lost works, Lalande 21185 III © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: work without a reason. Robots run this world and nobody runs the robots: they build, take apart and build again. A road runs dead straight over a dusty plain, with machines over it, and ends at nothing.
import { createLand } from "../land.js";
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const wind = p.span(0, 360), tones = ["#7d7364", "#5f5a52", "#6b5442"], say = {
    name: "The lost works", seed: p.seed, base: 0, skins: ["sand", "gravel", "rock", "stone"], own: { look: "dry", drift: "#b9ab90", blows: [wind, 0.5] },
    sky: skyOf(p, { own: true, thin: false, high: [11, 13], strong: 4.8, far: 3600, deep: 240, haze: "#f0cd92", top: "#8f8a80", clouds: { many: 14, high: [1100, 1900], wide: [900, 2600], tall: 0.18 }, shade: ["#b8b4a8", "#8a7454", 1.0] }),
    land: [{ shape: "rolling", high: 2.4, wide: 1100, turns: 3 }, { shape: "mesas", high: 46, wide: 1500, from: 0.60, ledges: 4 }, { shape: "rolling", high: 0.12, wide: 9, turns: 3 }],
    ground: [{ skin: "sand", colours: ["#7d7364", "#a59880"], wide: 90 }, { skin: "gravel", colours: ["#5f5a52", "#857a68"], patch: [170, 0.50, 0.62], much: 0.85 }, { skin: "stone", colours: ["#6f675a", "#8f8674"], patch: [260, 0.58, 0.62], flat: [0.08, 0.02], much: 0.8 }, { skin: "sand", colours: ["#6b5442", "#8a6a4e"], patch: [90, 0.60, 0.70], much: 0.6 }, { skin: "rock", colours: ["#4a453e", "#857a68"], steep: [0.16, 0.3], strata: 5 }],
    dyes: {}, grows: [
      { net: "tall", shape: "pile", kinds: 2, every: 46, above: [-90, 90], level: 0.12, patch: [260, 0.50, 0.58], size: [0.8, 1.3], sink: 0, chance: 0.6 }, { net: "tall", shape: "mast", kinds: 2, every: 330, above: [-90, 90], level: 0.08, patch: [900, 0.44, 0.50], size: [0.7, 1.5], sink: 0.02, chance: 0.7 }, { net: "tall", shape: "gantry", kinds: 2, every: 260, above: [-90, 90], level: 0.06, patch: [700, 0.52, 0.58], size: [0.8, 1.4], sink: 0.01, chance: 0.5 },
      { net: "mid", shape: "block", kinds: 3, every: 8, above: [-90, 200], level: 0.9, patch: [48, 0.50, 0.62], size: [0.1, 0.5], sink: 0.3, tints: tones, chance: 0.5 }, { net: "low", shape: "pebble", kinds: 2, every: 1.5, above: [-90, 200], patch: [14, 0.46, 0.60], size: [0.03, 0.12], sink: 0.2, tints: tones, chance: 0.55 },
    ],
    weather: { kind: "dust", many: 500, colour: "#d8c49a", wind: [wind, 2.4] },
  };
  const made = settled(say, p, [{ shape: "pile0", near: [20, 30], size: [1, 1.2], level: 0.14, part: 30 }], { facing: [36, 60] }), { x, z } = made.start, land = createLand({ ...say, finds: [] }), turn = made.start.turn, s = Math.sin(turn), c = Math.cos(turn), deg = (turn * 180) / Math.PI, on = (shape, ahead, aside, more = {}) => ({ shape, at: [x + s * ahead + c * aside, z - c * ahead + s * aside], turn: deg, size: 1, tall: 1, sink: 0, ...more });
  // (The road: one slab after the other, each on the ground where it lies, and everything that works along it.)
  const level = (ahead, aside = 0) => land.height(x + s * ahead + c * aside, z - c * ahead + s * aside), finds = [];
  for (let d = -360; d < 1500; d += 12) { if (d > 700 && Math.abs(level(d) - level(d - 12)) > 1.6) break; finds.push(on("road0", d, 16, { y: Math.max(level(d, 9), level(d, 16), level(d, 23)) + 0.02 })); }
  const row = [["gantry0", 74, 16], ["gantry1", 250, 16], ["gantry0", 520, 16], ["mast0", 130, -38], ["mast1", 210, 84], ["mast0", 390, -70], ["mast1", 640, 70], ["tanks0", 96, 62], ["tanks0", 300, -52], ["pile0", 30, 2], ["pile1", 38, -5], ["pile1", 62, -14], ["pile0", 58, 38], ["pile0", 110, 0], ["pile1", 150, 40]];
  for (const [shape, ahead, aside] of row) finds.push(on(shape, ahead, aside, { turn: deg + (shape.startsWith("pile") ? ahead * 7 : shape.startsWith("tanks") ? 90 : 0), ...(shape.startsWith("pile") ? {} : { flat: shape.startsWith("mast") ? 9 : 0 }), sink: 0.05 }));
  for (const [n, d] of [24, 46, 92, 124, 168, 230, 330].entries()) finds.push(on(`carrier${n % 2}`, d, n % 2 ? 19.4 : 12.6, { turn: deg + (n % 2 ? 180 : 0), y: Math.max(level(d, 9), level(d, 16), level(d, 23)) + 0.2 }));
  return { ...made, finds: finds.sort((a, b) => (b.shape === "gantry0") - (a.shape === "gantry0")) };
};

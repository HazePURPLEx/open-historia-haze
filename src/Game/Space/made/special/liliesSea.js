/*! Open Historia — made worlds: the sea of lilies, TRAPPIST-1 e © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One idea: a sea with giants in it. Black skerries, dark clear water and one low warm sun; and out of the sea stand lilies as high as towers, of sea glass with a pale gold edge. Three of its sister worlds hang over them.
import { settled, skyOf } from "../kinds/parts.js";

export default (p) => {
  const tones = ["#3a4146", "#2b3136", "#5b6265"], sisters = p.bodies.map((one, n) => ({ ...one, from: [[19, 25, 13][n], one.from[1] - 4], wide: one.wide * 1.5 })), way = p.bodies[0].from[1], say = {
    name: "The sea of lilies", seed: p.seed, base: -5, drowned: [60, -3], skins: ["rock", "gravel", "crust", "sand"], own: { look: "dry", drift: "#5b6265", blows: [0, 0] }, sea: { at: 0, colour: "#12505c", drink: [0.30, 0.070, 0.055], foam: "#fff2dc" },
    sky: { ...skyOf({ ...p, bodies: sisters }, { own: true, high: [9, 11], sunWay: way - 92, strong: 5.4, far: 5200, deep: 260, haze: "#e6b488", top: "#3a6d84", ripples: 0.3, clouds: { many: 24, high: [1000, 2000], wide: [900, 2800], tall: 0.2 }, shade: ["#a0bcc8", "#3f6a6c", 1.05] }), through: 1.0 },
    land: [{ shape: "rolling", high: 9, wide: 520, turns: 4 }, { shape: "stacks", every: 420, wide: [26, 80], high: [10, 46], chance: 0.5 }, { shape: "flows", high: 2.4, wide: 80, many: 3 }, { shape: "rolling", high: 0.5, wide: 11, turns: 3 }],
    ground: [{ skin: "rock", colours: ["#394147", "#626c70"], wide: 50 }, { skin: "gravel", colours: ["#4a5257", "#747d7f"], patch: [80, 0.50, 0.60], flat: [0.2, 0.08], much: 0.85 }, { skin: "crust", colours: ["#2c6158", "#5f9c86"], above: [0.15, 0.5], patch: [20, 0.50, 0.62], flat: [0.34, 0.16], much: 0.8 }, { skin: "sand", colours: ["#1b2024", "#343b40"], below: [0.5, 0.05] }],
    dyes: { weed: ["#1d5a52", "#4aa08c"], grass: ["#1b4a44", "#5fae94"], accent: ["#e0c890"] }, grows: [
      { net: "tall", shape: "lily", kinds: 3, every: 130, above: [-16, -4.5], patch: [520, 0.42, 0.52], size: [45, 120], sink: 0.02, chance: 0.75 }, { net: "tall", shape: "pad", kinds: 2, every: 21, above: [-16, -2.5], patch: [180, 0.47, 0.56], size: [2.5, 8.5], sink: 0, afloat: true, chance: 0.7 }, { net: "tall", shape: "crag", kinds: 3, every: 24, above: [-3, 60], level: 0.8, patch: [110, 0.46, 0.60], size: [0.6, 3.4], sink: 0.35, tints: tones, chance: 0.6 },
      { net: "mid", shape: "block", kinds: 3, every: 6, above: [-1, 60], level: 0.9, patch: [44, 0.46, 0.60], size: [0.14, 0.7], sink: 0.3, tints: tones, chance: 0.6 }, { net: "low", shape: "grass", every: 0.95, above: [0.15, 60], level: 0.7, patch: [20, 0.46, 0.58], size: [0.35, 0.85] },
    ],
  };
  return settled(say, p, [{ shape: "lily0", near: [95, 130], size: [88, 100], level: 1, over: -14, under: -2, sink: 0.01, part: 30, room: 30 }, { shape: "lily2", near: [150, 230], size: [84, 118], level: 1, over: -16, under: -2, sink: 0.01, part: 32, room: 40 }, { shape: "lily1", near: [180, 340], size: [90, 130], level: 1, over: -16, under: -2, sink: 0.01, part: 36, room: 40 }, { shape: "lily0", near: [260, 480], size: [90, 130], level: 1, over: -16, under: -2, sink: 0.01, part: 40, room: 40 }], { water: [9, 90, 1], toward: way, free: 14 });
};

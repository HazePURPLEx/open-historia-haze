/*! Open Historia — trial of a huge city through made/city.js: how heavy it is and how it moves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. The look is only borrowed from the sketches beside it; what is tried here is what any huge city needs.
import liss from "../../../../src/Game/Space/made/worlds/liss.js";
import { PEARLS } from "./kitPearl.js";

const { towns, ...rest } = liss; void towns;
const SEA = -60, FOOT = -98, all = [["horn1", 6], ["horn0", 5.2]];
export const BIG = {
  ...rest, name: "A huge city", base: FOOT - 2, sea: { ...liss.sea, at: SEA, drink: [0.050, 0.011, 0.009] }, land: [{ shape: "rolling", high: 9, wide: 260 }], grows: [], sky: { ...liss.sky, far: 7600, deep: 1500, light: { ...liss.sky.light, colour: "#fff4e4", strong: 4.2 } },
  city: {
    foot: FOOT, reach: 7600, every: 215, fill: 0.42, low: 90,
    districts: [
      { name: "sails", at: [-1500, -1500], wide: 950, high: 620, shapes: [["fin0", 4.6], ["fin1", 5.2], ...all] }, { name: "glass", at: [2100, -2100], wide: 1000, high: 760, shapes: [["veil0", 5.4], ["veil1", 6.4], ["horn2", 5]], tints: ["#e4eef2", "#cfdfe6"] }, { name: "gardens", at: [900, -500], wide: 520, high: 380, shapes: [["stack0", 5.2], ["stack1", 4.8], ["veil0", 6]] }, { name: "pods", at: [-700, -420], wide: 420, high: 340, shapes: [["bud0", 6.2], ...all] },
      { name: "far horns", at: [1500, -5200], wide: 1500, high: 640, shapes: all }, { name: "far glass", at: [-2700, -3800], wide: 1200, high: 540, shapes: [["veil1", 6.4], ["fin1", 5.2]] }, { name: "west gardens", at: [-2400, 1500], wide: 1200, high: 520, shapes: [["stack0", 5.2], ["horn2", 5]] }, { name: "south sails", at: [2300, 1700], wide: 1100, high: 520, shapes: [["fin0", 4.6], ["bud0", 6.2]] },
    ],
    under: { every: 74, high: [7, 30], shapes: [["dome", 0.9], ["dome", 1.3], ["bud0", 5], ["stack1", 3.4]], reach: 3600 },
    free: [{ at: [0, 0], r: 230 }, { at: [260, -2700], r: 720 }, { along: [[0, 0], [90, -900], [190, -1800], [260, -2700]], wide: 360 }, { along: [[0, 60], [0, 1100]], wide: 420 }],
    marks: [{ shape: "plaza", at: [0, 0], y: 0 }, { shape: "stem", at: [0, 0], y: FOOT, wide: 15, tall: 44 }, { shape: "heart", at: [260, -2700], wide: 330, tall: 1500 }, { shape: "liner", at: [780, -1900], y: 610, turn: 4.3, wide: 330, tall: 330 }, { shape: "liner", at: [150, 175], y: 22, turn: 1.75, wide: 62, tall: 62 }],
    ways: [{ shape: "airway", long: 40, wide: 9, walk: true, along: [[0, -0.1, -46], [16, -0.1, -300], [90, -0.1, -900], [190, -0.1, -1800], [240, -0.1, -2300]] }, { shape: "airway", long: 40, wide: 9, walk: true, along: [[40, -0.1, 23], [300, -0.1, 160], [700, -0.1, 60], [1200, -0.1, -300]] }, { shape: "tube", long: 40, along: [[-190, 24, 700], [-150, 24, -60], [-110, 26, -600], [60, 40, -1500], [150, 60, -2300]] }, { shape: "tube", long: 40, along: [[-1600, 90, -500], [-500, 60, -330], [260, 60, -420], [1500, 100, -900]] }],
    lanes: [
      { shape: "tram", every: 420, speed: 38, halts: 0.35, ends: 20, along: [[-190, 24, 700], [-150, 24, -60], [-110, 26, -600], [60, 40, -1500], [150, 60, -2300]] }, { shape: "tram", every: 520, speed: 38, halts: 0.35, ends: 20, along: [[-1600, 90, -500], [-500, 60, -330], [260, 60, -420], [1500, 100, -900]] },
      { shape: "shuttle", every: 62, speed: 46, size: 1.4, loose: 9, along: [[-2600, 260, 1500], [-900, 170, 600], [-260, 120, -200], [130, 170, -1200], [250, 330, -2400], [900, 420, -4600]] }, { shape: "shuttle", every: 70, speed: 52, size: 1.4, loose: 10, along: [[3400, 330, 1200], [1600, 260, 300], [500, 190, -500], [-300, 210, -1100], [-1700, 300, -1500], [-4400, 420, -2500]] }, { shape: "shuttle", every: 58, speed: 40, size: 1.3, loose: 8, along: [[2500, 240, 2600], [500, 110, 300], [160, 90, -330], [360, 160, -1300], [900, 260, -2400], [2400, 400, -4200]] }, { shape: "shuttle", every: 85, speed: 64, size: 2.4, loose: 14, along: [[-4800, 520, -2600], [-2400, 420, -2600], [0, 520, -2000], [2400, 420, -2600], [4800, 520, -2400]] },
      { shape: "shuttle", every: 44, speed: 17, size: 1.2, loose: 5, along: [[-900, -76, 500], [-250, -74, 60], [-40, -78, -330], [40, -76, -900], [500, -78, -1500], [1300, -76, -1700]] }, { shape: "shuttle", every: 52, speed: 14, size: 1.1, loose: 5, along: [[1200, -80, 300], [330, -78, -140], [-120, -76, -420], [-700, -78, -600], [-1700, -76, -700]] },
      { shape: "liner", every: 2600, speed: 22, size: 190, ends: 900, along: [[-5200, 900, -4200], [-1500, 760, -2900], [1700, 820, -3300], [5200, 1000, -3000]] },
    ],
  },
};
const FAR = [260, 900, 2600, 30000];
export const bigShapes = () => Object.fromEntries(Object.entries(PEARLS()).map(([name, [make, far, casts, block]]) => [name, [make, far.at(-1) === 30000 && name !== "liner" ? FAR : far, casts, block]]));

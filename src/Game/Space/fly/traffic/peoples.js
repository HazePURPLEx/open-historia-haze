/*! Open Historia — which ships travel about each people's worlds, and how they do it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of it is told here; plan.js turns it into ways. A people has its `ships` (their files in ships/fleetShips.js), a `quay` that hangs before its station, and `flies`, each row one kind of traffic:
//   does: "call" (comes from afar, lies at a berth of the quay, goes on), "hop" (up from the ground to a berth, and down again), "errand" (small craft from the harbour to the ships at the quay and back), "visit" (from the ground
//         to the harbour and back), "road" (round the whole world, one behind the other), "roam" (about the sky before the station), "beat" (those who keep order), "giant" (one great ship, very slowly).
//   with (a pass `along`: the large one it goes beside),
//   ship; many (how many at a time on that way), shoal (how many fly as one), v (how fast, in lengths of 6.4 metres a second), gain (how quickly it gets there), wait (how long it lies still), berth (0 the lowest to 3), past (it comes by where he arrives),
//   line ("east" or "north": which way a road runs), loop (which round in the sky: plan.js LOOPS), sway: [how far to its sides, how often a second], leans (how much into its bends), gap (how far behind one another in a shoal), wide (how far beside).
// `coats`: the colours its houses paint their ships in (as light, not as on a screen); each ship has one of them. `even`: on a road all fly at the same distance.
// `goods`: which of the calling of a world it goes with, so that a world that makes food sends more freighters and one where they rest more liners.
const each = (rows) => Object.freeze(rows.map(Object.freeze));
// How far each reaches from its middle: to a side, up or down, ahead. In lengths of 6.4 metres; traffic.test.js holds them against the files.
export const REACH = Object.freeze({
  "liss-ray": [1.2, 0.26, 1.65], "liss-pearl": [0.6, 0.45, 1.05], "liss-watch": [1.3, 0.48, 2.75], "liss-ferry": [1.55, 1.15, 4.65], "liss-carrier": [2, 1.95, 8.4], "liss-great": [9, 9, 33.6],
  "hurn-great": [18.85, 19.8, 31.25], "hurn-hauler": [2.4, 2.8, 9.25], "hurn-hall": [1.85, 2.2, 5.2], "hurn-spark": [1.25, 0.95, 1.75], "hurn-warden": [2.0, 1.8, 3.25],
  "kessari-great": [20.8, 17.7, 34.4], "kessari-trader": [2.8, 2.55, 8.15], "kessari-tug": [1.55, 1.35, 3.0], "kessari-stall": [1.95, 0.7, 1.75], "kessari-caravan": [3.0, 1.05, 5.8], "kessari-watch": [1.85, 0.65, 3.4],
  "ordin-great": [10.6, 6.4, 34.4], "ordin-bar": [1.85, 1, 8.95], "ordin-cell": [1.2, 0.6, 5.8], "ordin-unit": [0.22, 0.15, 1.2], "ordin-rule": [2, 0.32, 3.8],
  "ouranth-great": [15.2, 32.2, 7.7], "ouranth-pilgrim": [6.35, 9.55, 2.3], "ouranth-warder": [0.8, 3.6, 0.7], "ouranth-thought": [0.6, 1.6, 0.4],
  "thrum-great": [11.6, 9.15, 34.4], "thrum-drone": [0.9, 0.4, 1.35], "thrum-mule": [3, 1.95, 8.8], "thrum-hunter": [3.45, 1.15, 4.1], "naiun-great": [18.85, 7.75, 34.4], "naiun-lantern": [1.05, 0.3, 2.05], "naiun-whale": [2.4, 1.65, 9.8], "naiun-squid": [1.8, 1.05, 5.35], "naiun-orca": [3.55, 1.3, 3.45],
  "green-great": [16.2, 16.2, 32.95], "green-samara": [0.82, 0.82, 1.5], "green-gourd": [2.13, 2.38, 9.2], "green-pod": [2.77, 0.85, 3.2], "green-beetle": [1.4, 1.37, 4.1], "velune-great": [13.5, 8.5, 34.45], "velune-moth": [1.55, 0.55, 1.35], "velune-barge": [2.45, 1.85, 7.95], "velune-lamp": [1.65, 1.2, 4.8], "velune-guard": [2.7, 1.1, 3.6],
});
export const PEOPLES = Object.freeze({
  // The sea in all they do: the small ones swim in shoals along bent ways, the large ones glide.
  liss: Object.freeze({
    quay: "liss-quay", lamp: [0.45, 0.86, 1], light: [0.55, 0.92, 1], flies: each([
      { does: "call", ship: "liss-carrier", berth: 2, many: 2, wait: 46, v: 26, gain: 3, goods: "freight" },
      { does: "call", ship: "liss-carrier", berth: 1, many: 2, wait: 46, v: 26, gain: 3, goods: "freight" },
      { does: "hop", ship: "liss-ferry", berth: 3, many: 2, wait: 30, v: 34, gain: 3.5, sway: [0.5, 0.05], leans: 0.5, goods: "folk" },
      { does: "hop", ship: "liss-ferry", berth: 0, many: 1, wait: 34, v: 34, gain: 3.5, sway: [0.5, 0.05], leans: 0.5, goods: "folk" },
      { does: "giant", ship: "liss-great", v: 5, goods: "freight" },
      { does: "beat", ship: "liss-watch", loop: "wide", many: 2, v: 46, leans: 1, goods: "watch" },
      { does: "beat", ship: "liss-watch", loop: "near", many: 1, v: 40, leans: 1, goods: "watch" },
      { does: "roam", ship: "liss-pearl", loop: "avenue", many: 9, v: 32, sway: [0.7, 0.08], leans: 0.8, goods: "small" },
      { does: "roam", ship: "liss-ferry", loop: "avenue", many: 2, v: 32, sway: [0.5, 0.05], leans: 0.5, goods: "folk" },
      { does: "roam", ship: "liss-ray", loop: "fore", shoal: 7, many: 1, v: 30, sway: [0.9, 0.11], leans: 1.1, gap: 3.4, wide: 2.9, goods: "small" },
      { does: "roam", ship: "liss-ray", loop: "eight", shoal: 5, many: 2, v: 34, sway: [0.9, 0.11], leans: 1.1, gap: 3.4, wide: 2.9, goods: "small" },
      { does: "roam", ship: "liss-pearl", loop: "high", shoal: 2, many: 2, v: 36, sway: [0.6, 0.09], leans: 0.8, gap: 5, wide: 2.4, goods: "small" },
      { does: "road", ship: "liss-pearl", line: "north", every: 140, v: 42, sway: [0.8, 0.07], leans: 0.6, goods: "small" },
      { does: "road", ship: "liss-ray", line: "east", every: 230, shoal: 4, v: 46, sway: [1, 0.11], leans: 1, gap: 3.8, wide: 2.9, goods: "small" },
      { does: "errand", ship: "liss-pearl", many: 3, wait: 14, v: 20, gain: 5, leans: 0.8, goods: "freight" },
      { does: "visit", ship: "liss-ray", shoal: 3, many: 3, v: 36, gain: 6, leans: 1, gap: 3.4, wide: 0.9, goods: "small" },
      { does: "greet", pass: "far", ship: "liss-great", goods: "freight" },
      { does: "greet", pass: "along", with: "liss-great", ship: "liss-watch", shoal: 2, leans: 0.6, gap: 9, wide: 3, goods: "watch" },
      { does: "greet", pass: "under", ship: "liss-ray", shoal: 5, sway: [0.6, 0.11], leans: 1.1, gap: 3.4, wide: 2.9, goods: "small" },
      { does: "greet", pass: "beside", ship: "liss-ferry", leans: 0.5, goods: "folk" },
    ]),
  }),
  // Iron, and in line: barges in columns, one straight behind the other, and nobody turns aside for fun.
  hurn: Object.freeze({
    quay: "hurn-quay", lamp: [1, 0.36, 0.1], light: [1, 0.52, 0.2], coats: each([[0.26, 0.03, 0.018], [0.3, 0.12, 0.02], [0.2, 0.17, 0.13], [0.1, 0.02, 0.03]]), flies: each([
      { does: "call", ship: "hurn-hauler", berth: 2, many: 2, wait: 50, v: 21, gain: 2, goods: "freight" },
      { does: "call", ship: "hurn-hauler", berth: 1, many: 2, wait: 50, v: 21, gain: 2, goods: "freight" },
      { does: "roam", ship: "hurn-hauler", loop: "avenue", shoal: 3, many: 2, v: 17, gap: 38, goods: "freight" },
      { does: "giant", ship: "hurn-great", v: 5, goods: "freight" },
      { does: "hop", ship: "hurn-hall", berth: 3, many: 2, wait: 32, v: 28, gain: 2.5, leans: 0.2, goods: "folk" },
      { does: "hop", ship: "hurn-hall", berth: 0, many: 1, wait: 36, v: 28, gain: 2.5, leans: 0.2, goods: "folk" },
      { does: "beat", ship: "hurn-warden", loop: "wide", shoal: 2, many: 2, v: 48, leans: 0.7, gap: 11, goods: "watch" },
      { does: "beat", ship: "hurn-warden", loop: "near", many: 1, v: 42, leans: 0.7, goods: "watch" },
      { does: "roam", ship: "hurn-spark", loop: "fore", shoal: 4, many: 2, v: 26, leans: 0.4, gap: 7, goods: "small" },
      { does: "roam", ship: "hurn-spark", loop: "eight", shoal: 4, many: 2, v: 30, leans: 0.4, gap: 7, goods: "small" },
      { does: "roam", ship: "hurn-hall", loop: "high", many: 2, v: 26, leans: 0.2, goods: "folk" },
      { does: "road", ship: "hurn-hauler", line: "east", shoal: 3, every: 330, v: 24, gap: 38, goods: "freight" },
      { does: "road", ship: "hurn-hall", line: "north", shoal: 2, every: 190, v: 32, gap: 16, goods: "folk" },
      { does: "errand", ship: "hurn-spark", many: 3, wait: 16, v: 16, gain: 4, leans: 0.3, goods: "freight" },
      { does: "visit", ship: "hurn-spark", shoal: 2, many: 3, v: 30, gain: 4, leans: 0.4, gap: 7, goods: "small" },
      { does: "greet", pass: "far", ship: "hurn-great", goods: "freight" },
      { does: "greet", pass: "along", with: "hurn-great", ship: "hurn-warden", shoal: 2, leans: 0.5, gap: 11, wide: 3, goods: "watch" },
      { does: "greet", pass: "under", ship: "hurn-spark", shoal: 4, leans: 0.4, gap: 7, goods: "small" },
      { does: "greet", pass: "beside", ship: "hurn-hall", leans: 0.2, goods: "folk" },
    ]),
  }),
  // A market: everybody everywhere, no two of the same colour, and the stalls hang where most come by.
  kessari: Object.freeze({
    quay: "kessari-quay", lamp: [1, 0.55, 0.16], light: [1, 0.66, 0.3], fill: 0.6, coats: each([[0.27, 0.04, 0.02], [0.02, 0.12, 0.2], [0.42, 0.2, 0.03], [0.03, 0.17, 0.13], [0.3, 0.07, 0.14], [0.46, 0.36, 0.2]]), flies: each([
      { does: "call", ship: "kessari-trader", berth: 2, many: 2, wait: 44, v: 24, gain: 3, goods: "freight" },
      { does: "call", ship: "kessari-trader", berth: 1, many: 2, wait: 44, v: 24, gain: 3, goods: "freight" },
      { does: "hop", ship: "kessari-caravan", berth: 3, many: 2, wait: 30, v: 30, gain: 3, sway: [0.4, 0.06], leans: 0.5, goods: "folk" },
      { does: "hop", ship: "kessari-trader", berth: 0, many: 1, wait: 40, v: 28, gain: 3, leans: 0.4, goods: "freight" },
      { does: "roam", ship: "kessari-trader", loop: "eight", many: 3, v: 20, sway: [0.5, 0.04], leans: 0.4, goods: "freight" },
      { does: "giant", ship: "kessari-great", v: 5, goods: "freight" },
      { does: "beat", ship: "kessari-watch", loop: "wide", many: 2, v: 44, leans: 0.9, goods: "watch" },
      { does: "beat", ship: "kessari-watch", loop: "near", many: 1, v: 38, leans: 0.9, goods: "watch" },
      { does: "roam", ship: "kessari-stall", loop: "fore", shoal: 3, many: 3, v: 6, sway: [0.5, 0.05], gap: 10, wide: 9, goods: "small" },
      { does: "roam", ship: "kessari-tug", loop: "avenue", many: 9, v: 25, sway: [0.9, 0.09], leans: 0.7, goods: "small" },
      { does: "roam", ship: "kessari-caravan", loop: "avenue", many: 2, v: 25, sway: [0.4, 0.06], leans: 0.4, goods: "folk" },
      { does: "roam", ship: "kessari-tug", loop: "high", shoal: 3, many: 2, v: 28, sway: [0.9, 0.09], leans: 0.7, gap: 13, wide: 6, goods: "small" },
      { does: "road", ship: "kessari-caravan", line: "north", every: 150, v: 34, sway: [0.6, 0.05], leans: 0.4, goods: "folk" },
      { does: "road", ship: "kessari-tug", line: "east", shoal: 3, every: 210, v: 36, sway: [1, 0.09], leans: 0.6, gap: 13, wide: 5, goods: "small" },
      { does: "errand", ship: "kessari-tug", many: 3, wait: 14, v: 16, gain: 5, leans: 0.6, goods: "freight" },
      { does: "visit", ship: "kessari-stall", many: 3, v: 26, gain: 5, leans: 0.6, goods: "small" },
      { does: "greet", pass: "far", ship: "kessari-great", goods: "freight" },
      { does: "greet", pass: "along", with: "kessari-great", ship: "kessari-watch", shoal: 2, leans: 0.7, gap: 10, wide: 5, goods: "watch" },
      { does: "greet", pass: "under", ship: "kessari-tug", shoal: 2, leans: 0.7, gap: 13, goods: "small" },
      { does: "greet", pass: "beside", ship: "kessari-caravan", leans: 0.5, goods: "folk" },
    ]),
  }),
  // Everything at its measure: the same distance, the same speed, no bend that isn't needed, and never a ship that isn't on a line.
  ordin: Object.freeze({
    quay: "ordin-quay", lamp: [0.72, 0.9, 1], light: [0.7, 0.88, 1], fill: 0.8, even: true, coats: each([[0.35, 0.05, 0.015]]), flies: each([
      { does: "call", ship: "ordin-bar", berth: 2, many: 2, wait: 48, v: 22, gain: 2, goods: "freight" },
      { does: "call", ship: "ordin-bar", berth: 1, many: 2, wait: 48, v: 22, gain: 2, goods: "freight" },
      { does: "hop", ship: "ordin-cell", berth: 3, many: 2, wait: 32, v: 34, gain: 3, goods: "folk" },
      { does: "hop", ship: "ordin-cell", berth: 0, many: 2, wait: 32, v: 34, gain: 3, goods: "folk" },
      { does: "giant", ship: "ordin-great", v: 5, goods: "freight" },
      { does: "beat", ship: "ordin-rule", loop: "wide", many: 3, v: 46, leans: 0.3, goods: "watch" },
      { does: "beat", ship: "ordin-rule", loop: "near", many: 1, v: 40, leans: 0.3, goods: "watch" },
      { does: "roam", ship: "ordin-unit", loop: "avenue", many: 24, v: 30, goods: "small" },
      { does: "roam", ship: "ordin-cell", loop: "high", many: 6, v: 34, goods: "folk" },
      { does: "road", ship: "ordin-bar", line: "east", every: 180, v: 28, goods: "freight" },
      { does: "road", ship: "ordin-unit", line: "north", every: 75, v: 44, goods: "small" },
      { does: "errand", ship: "ordin-unit", many: 3, wait: 12, v: 18, gain: 5, goods: "freight" },
      { does: "visit", ship: "ordin-unit", many: 4, v: 34, gain: 6, goods: "small" },
      { does: "greet", pass: "far", ship: "ordin-great", goods: "freight" },
      { does: "greet", pass: "along", with: "ordin-great", ship: "ordin-rule", shoal: 2, leans: 0.3, gap: 10, wide: 5, goods: "watch" },
      { does: "greet", pass: "under", ship: "ordin-unit", shoal: 6, gap: 6, goods: "small" },
      { does: "greet", pass: "beside", ship: "ordin-cell", goods: "folk" },
    ]),
  }),
  // Almost nobody. What there is of them is very large, and goes very slowly.
  ouranth: Object.freeze({
    quay: null, lamp: [1, 0.72, 0.36], light: [1, 0.86, 0.6], flies: each([
      { does: "giant", ship: "ouranth-great", v: 5, many: 1, goods: "folk" },
      { does: "roam", ship: "ouranth-pilgrim", loop: "high", many: 2, v: 9, goods: "freight" },
      { does: "roam", ship: "ouranth-pilgrim", loop: "eight", many: 1, v: 9, goods: "freight" },
      { does: "roam", ship: "ouranth-thought", loop: "fore", many: 2, v: 14, sway: [0.8, 0.03], leans: 0.1, goods: "small" },
      { does: "roam", ship: "ouranth-thought", loop: "avenue", shoal: 3, many: 2, v: 14, sway: [0.6, 0.03], leans: 0.1, gap: 7, wide: 4, goods: "small" },
      { does: "beat", ship: "ouranth-warder", loop: "near", many: 2, v: 22, leans: 0.1, goods: "watch" },
      { does: "road", ship: "ouranth-pilgrim", line: "north", every: 700, v: 12, goods: "freight" },
      { does: "greet", pass: "far", ship: "ouranth-great", goods: "folk" },
      { does: "greet", pass: "along", with: "ouranth-great", ship: "ouranth-warder", shoal: 2, leans: 0.1, gap: 12, wide: 4, goods: "watch" },
      { does: "greet", pass: "beside", ship: "ouranth-thought", leans: 0.1, goods: "small" },
    ]),
  }),
  // One brood: they pour out of the hive and about the way in swarms, and what is large among them carries pieces of broken moons home.
  thrum: Object.freeze({
    quay: "thrum-hive", lamp: [1, 0.16, 0.05], light: [1, 0.3, 0.12], fill: 0.75, flies: each([
      { does: "call", ship: "thrum-mule", berth: 2, many: 2, wait: 44, v: 20, gain: 2.5, sway: [0.4, 0.07], leans: 0.5, goods: "freight" },
      { does: "call", ship: "thrum-mule", berth: 1, many: 2, wait: 44, v: 20, gain: 2.5, sway: [0.4, 0.07], leans: 0.5, goods: "freight" },
      { does: "giant", ship: "thrum-great", v: 5, goods: "freight" },
      { does: "beat", ship: "thrum-hunter", loop: "wide", shoal: 3, many: 2, v: 54, sway: [0.8, 0.14], leans: 1.2, gap: 8, wide: 5, goods: "watch" },
      { does: "beat", ship: "thrum-hunter", loop: "near", many: 1, v: 46, sway: [0.6, 0.14], leans: 1.2, goods: "watch" },
      { does: "roam", ship: "thrum-drone", loop: "fore", shoal: 14, many: 2, v: 34, sway: [1.3, 0.21], leans: 1.3, gap: 2.2, wide: 2.6, goods: "small" },
      { does: "roam", ship: "thrum-drone", loop: "avenue", shoal: 9, many: 3, v: 38, sway: [1.2, 0.21], leans: 1.3, gap: 2.4, wide: 2.6, goods: "small" },
      { does: "roam", ship: "thrum-drone", loop: "eight", shoal: 12, many: 2, v: 40, sway: [1.3, 0.21], leans: 1.3, gap: 2.2, wide: 2.6, goods: "small" },
      { does: "road", ship: "thrum-drone", line: "east", shoal: 10, every: 230, v: 48, sway: [1.2, 0.2], leans: 1.2, gap: 2.6, wide: 2.8, goods: "small" },
      { does: "road", ship: "thrum-mule", line: "north", every: 200, v: 26, sway: [0.5, 0.06], leans: 0.5, goods: "freight" },
      { does: "errand", ship: "thrum-drone", many: 4, wait: 9, v: 22, gain: 8, leans: 1, goods: "freight" },
      { does: "visit", ship: "thrum-drone", shoal: 4, many: 3, v: 40, gain: 8, leans: 1.2, gap: 3.4, wide: 0.7, goods: "small" },
      { does: "greet", pass: "far", ship: "thrum-great", goods: "freight" },
      { does: "greet", pass: "along", with: "thrum-great", ship: "thrum-hunter", shoal: 3, leans: 1, gap: 9, wide: 4, goods: "watch" },
      { does: "greet", pass: "under", ship: "thrum-drone", shoal: 12, sway: [0.8, 0.21], leans: 1.3, gap: 2.4, wide: 2.6, goods: "small" },
      { does: "greet", pass: "beside", ship: "thrum-mule", leans: 0.6, goods: "freight" },
    ]),
  }),
  // A dark sea: slow beasts, and small lights about them.
  naiun: Object.freeze({
    quay: "naiun-reef", lamp: [0.2, 0.62, 1], light: [0.4, 0.85, 1], fill: 0.8, flies: each([
      { does: "call", ship: "naiun-whale", berth: 2, many: 2, wait: 48, v: 18, gain: 1.8, sway: [0.8, 0.03], leans: 0.7, goods: "freight" },
      { does: "call", ship: "naiun-whale", berth: 1, many: 1, wait: 48, v: 18, gain: 1.8, sway: [0.8, 0.03], leans: 0.7, goods: "freight" },
      { does: "hop", ship: "naiun-squid", berth: 3, many: 2, wait: 30, v: 28, gain: 3.5, sway: [0.6, 0.06], leans: 0.6, goods: "folk" },
      { does: "hop", ship: "naiun-squid", berth: 0, many: 1, wait: 34, v: 28, gain: 3.5, sway: [0.6, 0.06], leans: 0.6, goods: "folk" },
      { does: "roam", ship: "naiun-whale", loop: "eight", many: 2, v: 14, sway: [1.2, 0.025], leans: 0.8, goods: "folk" },
      { does: "giant", ship: "naiun-great", v: 5, sway: [1.6, 0.02], goods: "freight" },
      { does: "beat", ship: "naiun-orca", loop: "wide", shoal: 2, many: 2, v: 42, sway: [0.8, 0.09], leans: 1.1, gap: 9, wide: 5, goods: "watch" },
      { does: "beat", ship: "naiun-orca", loop: "near", many: 1, v: 36, sway: [0.7, 0.09], leans: 1.1, goods: "watch" },
      { does: "roam", ship: "naiun-lantern", loop: "avenue", shoal: 5, many: 4, v: 20, sway: [1, 0.08], leans: 0.9, gap: 4.4, wide: 3.4, goods: "small" },
      { does: "roam", ship: "naiun-squid", loop: "high", shoal: 2, many: 2, v: 24, sway: [0.8, 0.05], leans: 0.6, gap: 19, goods: "folk" },
      { does: "roam", ship: "naiun-lantern", loop: "fore", shoal: 6, many: 2, v: 18, sway: [1, 0.08], leans: 0.9, gap: 4.4, wide: 3.6, goods: "small" },
      { does: "road", ship: "naiun-squid", line: "north", every: 170, v: 32, sway: [1, 0.05], leans: 0.6, goods: "folk" },
      { does: "road", ship: "naiun-lantern", line: "east", shoal: 5, every: 190, v: 30, sway: [1, 0.08], leans: 0.8, gap: 4.4, wide: 3.4, goods: "small" },
      { does: "errand", ship: "naiun-lantern", many: 3, wait: 14, v: 16, gain: 5, leans: 0.7, goods: "freight" },
      { does: "visit", ship: "naiun-lantern", shoal: 2, many: 3, v: 26, gain: 5, leans: 0.9, gap: 5, goods: "small" },
      { does: "greet", pass: "far", ship: "naiun-great", goods: "freight" },
      { does: "greet", pass: "along", with: "naiun-great", ship: "naiun-orca", shoal: 2, leans: 0.9, gap: 10, wide: 5, goods: "watch" },
      { does: "greet", pass: "under", ship: "naiun-lantern", shoal: 5, sway: [0.6, 0.08], leans: 0.9, gap: 4.4, wide: 3.4, goods: "small" },
      { does: "greet", pass: "beside", ship: "naiun-squid", leans: 0.6, goods: "folk" },
    ]),
  }),
  // Seeds on the wind: nobody hurries, and most of them drift more than they fly.
  green: Object.freeze({
    quay: "green-tree", lamp: [0.5, 1, 0.72], light: [0.75, 1, 0.85], fill: 0.62, flies: each([
      { does: "call", ship: "green-gourd", berth: 2, many: 2, wait: 50, v: 20, gain: 2.2, sway: [0.5, 0.03], leans: 0.4, goods: "freight" },
      { does: "call", ship: "green-gourd", berth: 1, many: 2, wait: 50, v: 20, gain: 2.2, sway: [0.5, 0.03], leans: 0.4, goods: "freight" },
      { does: "hop", ship: "green-pod", berth: 3, many: 2, wait: 32, v: 28, gain: 3, sway: [0.6, 0.05], leans: 0.6, goods: "folk" },
      { does: "hop", ship: "green-pod", berth: 0, many: 1, wait: 32, v: 28, gain: 3, sway: [0.6, 0.05], leans: 0.6, goods: "folk" },
      { does: "giant", ship: "green-great", v: 5, goods: "freight" },
      { does: "beat", ship: "green-beetle", loop: "wide", shoal: 2, many: 2, v: 44, sway: [0.7, 0.1], leans: 1, gap: 10, wide: 6, goods: "watch" },
      { does: "beat", ship: "green-beetle", loop: "near", many: 1, v: 38, sway: [0.6, 0.1], leans: 1, goods: "watch" },
      { does: "roam", ship: "green-samara", loop: "avenue", shoal: 4, many: 4, v: 18, sway: [1.4, 0.07], leans: 1.6, gap: 6, wide: 4.4, goods: "small" },
      { does: "roam", ship: "green-samara", loop: "fore", shoal: 6, many: 2, v: 16, sway: [1.5, 0.07], leans: 1.6, gap: 5.4, wide: 4.6, goods: "small" },
      { does: "roam", ship: "green-pod", loop: "eight", many: 3, v: 22, sway: [0.8, 0.04], leans: 0.6, goods: "folk" },
      { does: "roam", ship: "green-samara", loop: "high", shoal: 5, many: 2, v: 18, sway: [1.4, 0.07], leans: 1.6, gap: 6, wide: 4.4, goods: "small" },
      { does: "road", ship: "green-gourd", line: "north", every: 230, v: 24, sway: [0.6, 0.03], leans: 0.4, goods: "freight" },
      { does: "road", ship: "green-samara", line: "east", shoal: 5, every: 190, v: 28, sway: [1.4, 0.06], leans: 1.5, gap: 6, wide: 4.4, goods: "small" },
      { does: "errand", ship: "green-samara", many: 2, wait: 14, v: 15, gain: 5, leans: 0.8, goods: "freight" },
      { does: "visit", ship: "green-samara", many: 3, v: 26, gain: 5, leans: 1, goods: "small" },
      { does: "greet", pass: "far", ship: "green-great", goods: "freight" },
      { does: "greet", pass: "along", with: "green-great", ship: "green-beetle", shoal: 2, gap: 8, wide: 3, leans: 0.6, goods: "watch" },
      { does: "greet", pass: "under", ship: "green-samara", shoal: 5, sway: [0.8, 0.07], leans: 1.4, gap: 6, wide: 4.4, goods: "small" },
      { does: "greet", pass: "beside", ship: "green-pod", leans: 0.6, goods: "folk" },
    ]),
  }),
  // Lanterns in the dark: moths about them, up and down at every beat of a wing.
  velune: Object.freeze({
    quay: "velune-candle", lamp: [1, 0.5, 0.16], light: [1, 0.72, 0.4], flies: each([
      { does: "call", ship: "velune-barge", berth: 2, many: 2, wait: 46, v: 20, gain: 2.2, sway: [0.5, 0.04], leans: 0.4, goods: "freight" },
      { does: "call", ship: "velune-barge", berth: 0, many: 1, wait: 46, v: 20, gain: 2.2, sway: [0.5, 0.04], leans: 0.4, goods: "freight" },
      { does: "hop", ship: "velune-lamp", berth: 3, many: 1, wait: 32, v: 28, gain: 3, sway: [0.5, 0.06], leans: 0.6, goods: "folk" },
      { does: "roam", ship: "velune-lamp", loop: "avenue", many: 5, v: 22, sway: [0.7, 0.06], leans: 0.6, goods: "folk" },
      { does: "roam", ship: "velune-barge", loop: "eight", many: 2, v: 16, sway: [0.7, 0.035], leans: 0.4, goods: "freight" },
      { does: "giant", ship: "velune-great", v: 5, goods: "freight" },
      { does: "beat", ship: "velune-guard", loop: "wide", shoal: 2, many: 2, v: 44, sway: [0.9, 0.12], leans: 1.1, gap: 9, wide: 5, goods: "watch" },
      { does: "beat", ship: "velune-guard", loop: "near", many: 1, v: 38, sway: [0.7, 0.12], leans: 1.1, goods: "watch" },
      { does: "roam", ship: "velune-moth", loop: "fore", shoal: 7, many: 2, v: 20, sway: [1.6, 0.16], leans: 1.2, gap: 4.6, wide: 4.4, goods: "small" },
      { does: "roam", ship: "velune-moth", loop: "avenue", shoal: 4, many: 3, v: 22, sway: [1.5, 0.16], leans: 1.2, gap: 5, wide: 4.4, goods: "small" },
      { does: "roam", ship: "velune-moth", loop: "high", shoal: 6, many: 2, v: 22, sway: [1.6, 0.16], leans: 1.2, gap: 4.8, wide: 4.4, goods: "small" },
      { does: "road", ship: "velune-lamp", line: "north", every: 170, v: 28, sway: [0.8, 0.05], leans: 0.6, goods: "folk" },
      { does: "road", ship: "velune-moth", line: "east", shoal: 5, every: 190, v: 30, sway: [1.6, 0.16], leans: 1.1, gap: 5, wide: 4.4, goods: "small" },
      { does: "errand", ship: "velune-moth", many: 2, wait: 14, v: 15, gain: 5, leans: 0.8, goods: "freight" },
      { does: "visit", ship: "velune-moth", many: 3, v: 26, gain: 5, leans: 1, goods: "small" },
      { does: "greet", pass: "far", ship: "velune-great", goods: "freight" },
      { does: "greet", pass: "along", with: "velune-great", ship: "velune-guard", shoal: 2, leans: 0.8, gap: 10, wide: 5, goods: "watch" },
      { does: "greet", pass: "under", ship: "velune-moth", shoal: 6, sway: [0.8, 0.16], leans: 1.2, gap: 5, wide: 4.4, goods: "small" },
      { does: "greet", pass: "beside", ship: "velune-lamp", leans: 0.6, goods: "folk" },
    ]),
  }),
});
// How much of each kind there is at a world of theirs, by what it is for (`calling` of its row), beside their home.
export const CALLINGS = Object.freeze({
  capital: { freight: 1, folk: 1, small: 1, watch: 1 }, trade: { freight: 1, folk: 0.7, small: 0.8, watch: 0.7 }, factory: { freight: 1, folk: 0.4, small: 0.5, watch: 0.5 }, farm: { freight: 0.7, folk: 0.4, small: 0.4, watch: 0.4 },
  science: { freight: 0.4, folk: 0.4, small: 0.4, watch: 0.5 }, fortress: { freight: 0.5, folk: 0.3, small: 0.2, watch: 1.4 }, paradise: { freight: 0.4, folk: 1.2, small: 0.8, watch: 0.4 },
});
/** Of a list of the peoples' places ([{ place, owner: "other:liss", calling, folk (how many live there), door: { at, forward }, `at` in halves of the world's width from its middle }]) what travels about one: { people, much: { freight, folk, small, watch }, door }, or null where nobody of theirs lives. A small colony has less of it. */
export const travelAt = (rows, place) => {
  const row = rows.find((one) => one.place === place), people = row && String(row.owner || "").split(":")[1]?.split("-")[0]; if (!row || !Object.hasOwn(PEOPLES, people)) return null;
  const by = CALLINGS[row.calling] || CALLINGS.capital, size = row.folk === undefined ? 1 : Math.max(0.35, Math.min(1, Math.log10(Math.max(10, row.folk)) / 7)); return { people, much: Object.fromEntries(Object.entries(by).map(([key, much]) => [key, much * size])), door: row.door || null };
};

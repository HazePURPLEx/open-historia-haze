/*! Open Historia — which ships travel about each people's worlds, and how they do it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of it is told here; plan.js turns it into ways. A people has its `ships` (their files in ships/fleetShips.js), a `quay` that hangs before its station, and `flies`, each row one kind of traffic:
//   does: "call" (comes from afar, lies at a berth of the quay, goes on), "hop" (up from the ground to a berth, and down again), "errand" (small craft from the harbour to the ships at the quay and back), "visit" (from the ground
//         to the harbour and back), "road" (round the whole world, one behind the other), "roam" (about the sky before the station), "beat" (those who keep order), "giant" (one great ship, very slowly).
//   ship; many (how many at a time on that way), shoal (how many fly as one), v (how fast, in lengths of 6.4 metres a second), gain (how quickly it gets there), wait (how long it lies still), berth (0 the lowest to 3), past (it comes by where he arrives),
//   line ("east" or "north": which way a road runs), loop (which round in the sky: plan.js LOOPS), sway: [how far to its sides, how often a second], leans (how much into its bends), gap (how far behind one another in a shoal), wide (how far beside).
// `coats`: the colours its houses paint their ships in (as light, not as on a screen); each ship has one of them.
// `goods`: which of the calling of a world it goes with, so that a world that makes food sends more freighters and one where they rest more liners.
const each = (rows) => Object.freeze(rows.map(Object.freeze));
// How far each reaches from its middle: to a side, up or down, ahead. In lengths of 6.4 metres; traffic.test.js holds them against the files.
export const REACH = Object.freeze({
  "liss-ray": [1.2, 0.26, 1.65], "liss-pearl": [0.66, 0.68, 0.95], "liss-watch": [1.6, 0.6, 2.5], "liss-ferry": [1.5, 1.4, 4.6], "liss-carrier": [2.3, 2.2, 8.4], "liss-great": [10.6, 9.8, 33.5],
  "hurn-hauler": [3.35, 3.35, 10.5], "hurn-hall": [1.7, 1.4, 5.15], "hurn-spark": [1, 0.9, 1.95], "hurn-warden": [1.8, 1, 3.5],
  "kessari-trader": [4.5, 3.4, 8.5], "kessari-tug": [1.22, 1.15, 4.55], "kessari-stall": [2.8, 2.4, 2.85], "kessari-caravan": [2.8, 2.35, 5.3], "kessari-watch": [2, 1.55, 2.6],
});
export const PEOPLES = Object.freeze({
  // The sea in all they do: the small ones swim in shoals along bent ways, the large ones glide.
  liss: Object.freeze({
    quay: "liss-quay", lamp: [0.45, 0.86, 1], light: [0.55, 0.92, 1], flies: each([
      { does: "call", ship: "liss-carrier", berth: 2, many: 2, wait: 46, v: 26, gain: 3, past: true, goods: "freight" },
      { does: "call", ship: "liss-carrier", berth: 1, many: 2, wait: 46, v: 26, gain: 3, goods: "freight" },
      { does: "hop", ship: "liss-ferry", berth: 3, many: 2, wait: 30, v: 34, gain: 3.5, sway: [0.5, 0.05], leans: 0.5, goods: "folk" },
      { does: "hop", ship: "liss-ferry", berth: 0, many: 1, wait: 34, v: 34, gain: 3.5, sway: [0.5, 0.05], leans: 0.5, goods: "folk" },
      { does: "giant", ship: "liss-great", v: 5, goods: "folk" },
      { does: "beat", ship: "liss-watch", loop: "wide", many: 2, v: 46, leans: 1, goods: "watch" },
      { does: "beat", ship: "liss-watch", loop: "near", many: 1, v: 40, leans: 1, goods: "watch" },
      { does: "roam", ship: "liss-pearl", loop: "avenue", many: 9, v: 32, sway: [0.7, 0.08], leans: 0.8, goods: "small" },
      { does: "roam", ship: "liss-ferry", loop: "avenue", many: 2, v: 32, sway: [0.5, 0.05], leans: 0.5, goods: "folk" },
      { does: "roam", ship: "liss-ray", loop: "fore", shoal: 7, many: 1, v: 30, sway: [0.9, 0.11], leans: 1.1, gap: 3.4, wide: 2.9, goods: "small" },
      { does: "roam", ship: "liss-ray", loop: "eight", shoal: 5, many: 2, v: 34, sway: [0.9, 0.11], leans: 1.1, gap: 3.4, wide: 2.9, goods: "small" },
      { does: "roam", ship: "liss-pearl", loop: "high", shoal: 2, many: 2, v: 36, sway: [0.6, 0.09], leans: 0.8, gap: 5, wide: 2.4, goods: "small" },
      { does: "road", ship: "liss-pearl", line: "north", many: 14, v: 42, sway: [0.8, 0.07], leans: 0.6, goods: "small" },
      { does: "road", ship: "liss-ray", line: "east", many: 6, shoal: 4, v: 46, sway: [1, 0.11], leans: 1, gap: 3.8, wide: 2.9, goods: "small" },
      { does: "errand", ship: "liss-pearl", many: 3, wait: 14, v: 20, gain: 5, leans: 0.8, goods: "freight" },
      { does: "visit", ship: "liss-ray", shoal: 3, many: 3, v: 36, gain: 6, leans: 1, gap: 3.4, wide: 0.9, goods: "small" },
    ]),
  }),
  // Iron, and in line: barges in columns, one straight behind the other, and nobody turns aside for fun.
  hurn: Object.freeze({
    quay: "hurn-quay", lamp: [1, 0.36, 0.1], light: [1, 0.52, 0.2], coats: each([[0.26, 0.03, 0.018], [0.3, 0.12, 0.02], [0.2, 0.17, 0.13], [0.1, 0.02, 0.03]]), flies: each([
      { does: "call", ship: "hurn-hauler", berth: 2, many: 2, wait: 50, v: 21, gain: 2, past: true, goods: "freight" },
      { does: "call", ship: "hurn-hauler", berth: 1, many: 2, wait: 50, v: 21, gain: 2, goods: "freight" },
      { does: "roam", ship: "hurn-hauler", loop: "avenue", shoal: 3, many: 2, v: 17, gap: 27, goods: "freight" },
      { does: "hop", ship: "hurn-hall", berth: 3, many: 2, wait: 32, v: 28, gain: 2.5, leans: 0.2, goods: "folk" },
      { does: "hop", ship: "hurn-hall", berth: 0, many: 1, wait: 36, v: 28, gain: 2.5, leans: 0.2, goods: "folk" },
      { does: "beat", ship: "hurn-warden", loop: "wide", shoal: 2, many: 2, v: 48, leans: 0.7, gap: 11, goods: "watch" },
      { does: "beat", ship: "hurn-warden", loop: "near", many: 1, v: 42, leans: 0.7, goods: "watch" },
      { does: "roam", ship: "hurn-spark", loop: "fore", shoal: 4, many: 2, v: 26, leans: 0.4, gap: 7, goods: "small" },
      { does: "roam", ship: "hurn-spark", loop: "eight", shoal: 4, many: 2, v: 30, leans: 0.4, gap: 7, goods: "small" },
      { does: "roam", ship: "hurn-hall", loop: "high", many: 2, v: 26, leans: 0.2, goods: "folk" },
      { does: "road", ship: "hurn-hauler", line: "east", shoal: 3, many: 3, v: 24, gap: 27, goods: "freight" },
      { does: "road", ship: "hurn-hall", line: "north", shoal: 2, many: 3, v: 32, gap: 16, goods: "folk" },
      { does: "errand", ship: "hurn-spark", many: 3, wait: 16, v: 16, gain: 4, leans: 0.3, goods: "freight" },
      { does: "visit", ship: "hurn-spark", shoal: 2, many: 3, v: 30, gain: 4, leans: 0.4, gap: 7, goods: "small" },
    ]),
  }),
  // A market: everybody everywhere, no two of the same colour, and the stalls hang where most come by.
  kessari: Object.freeze({
    quay: "kessari-quay", lamp: [1, 0.55, 0.16], light: [1, 0.66, 0.3], coats: each([[0.27, 0.04, 0.02], [0.02, 0.12, 0.2], [0.42, 0.2, 0.03], [0.03, 0.17, 0.13], [0.3, 0.07, 0.14], [0.46, 0.36, 0.2]]), flies: each([
      { does: "call", ship: "kessari-trader", berth: 2, many: 2, wait: 44, v: 24, gain: 3, past: true, goods: "freight" },
      { does: "call", ship: "kessari-trader", berth: 1, many: 2, wait: 44, v: 24, gain: 3, goods: "freight" },
      { does: "hop", ship: "kessari-caravan", berth: 3, many: 2, wait: 30, v: 30, gain: 3, sway: [0.4, 0.06], leans: 0.5, goods: "folk" },
      { does: "hop", ship: "kessari-trader", berth: 0, many: 1, wait: 40, v: 28, gain: 3, leans: 0.4, goods: "freight" },
      { does: "roam", ship: "kessari-trader", loop: "eight", many: 3, v: 20, sway: [0.5, 0.04], leans: 0.4, goods: "freight" },
      { does: "beat", ship: "kessari-watch", loop: "wide", many: 2, v: 44, leans: 0.9, goods: "watch" },
      { does: "beat", ship: "kessari-watch", loop: "near", many: 1, v: 38, leans: 0.9, goods: "watch" },
      { does: "roam", ship: "kessari-stall", loop: "fore", shoal: 3, many: 3, v: 6, sway: [0.5, 0.05], gap: 10, wide: 9, goods: "small" },
      { does: "roam", ship: "kessari-tug", loop: "avenue", many: 9, v: 25, sway: [0.9, 0.09], leans: 0.7, goods: "small" },
      { does: "roam", ship: "kessari-caravan", loop: "avenue", many: 2, v: 25, sway: [0.4, 0.06], leans: 0.4, goods: "folk" },
      { does: "roam", ship: "kessari-tug", loop: "high", shoal: 3, many: 2, v: 28, sway: [0.9, 0.09], leans: 0.7, gap: 13, wide: 6, goods: "small" },
      { does: "road", ship: "kessari-caravan", line: "north", many: 7, v: 34, sway: [0.6, 0.05], leans: 0.4, goods: "folk" },
      { does: "road", ship: "kessari-tug", line: "east", shoal: 3, many: 6, v: 36, sway: [1, 0.09], leans: 0.6, gap: 13, wide: 5, goods: "small" },
      { does: "errand", ship: "kessari-tug", many: 3, wait: 14, v: 16, gain: 5, leans: 0.6, goods: "freight" },
      { does: "visit", ship: "kessari-stall", many: 3, v: 26, gain: 5, leans: 0.6, goods: "small" },
    ]),
  }),
});
// How much of each kind there is at a world of theirs, by what it is for (`calling` of its row), beside their home.
export const CALLINGS = Object.freeze({
  capital: { freight: 1, folk: 1, small: 1, watch: 1 }, trade: { freight: 1, folk: 0.7, small: 0.8, watch: 0.7 }, factory: { freight: 1, folk: 0.4, small: 0.5, watch: 0.5 }, farm: { freight: 0.7, folk: 0.4, small: 0.4, watch: 0.4 },
  science: { freight: 0.4, folk: 0.4, small: 0.4, watch: 0.5 }, fortress: { freight: 0.5, folk: 0.3, small: 0.2, watch: 1.4 }, paradise: { freight: 0.4, folk: 1.2, small: 0.8, watch: 0.4 },
});
/** Of a list of the peoples' places ([{ place, owner: "other:liss", calling, folk (how many live there), gate }]) what travels about one: { people, much: { freight, folk, small, watch }, gate }, or null where nobody of theirs lives. A small colony has less of it. */
export const travelAt = (rows, place) => {
  const row = rows.find((one) => one.place === place), people = row && String(row.owner || "").split(":")[1]?.split("-")[0]; if (!row || !Object.hasOwn(PEOPLES, people)) return null;
  const by = CALLINGS[row.calling] || CALLINGS.capital, size = row.folk === undefined ? 1 : Math.max(0.35, Math.min(1, Math.log10(Math.max(10, row.folk)) / 7)); return { people, much: Object.fromEntries(Object.entries(by).map(([key, much]) => [key, much * size])), gate: row.gate || null };
};

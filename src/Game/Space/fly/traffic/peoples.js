/*! Open Historia — which ships travel about each people's worlds, and how they do it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of it is told here; plan.js turns it into ways. A people has its `ships` (their files in ships/fleetShips.js), a `quay` that hangs before its station, and `flies`, each row one kind of traffic:
//   does: "call" (comes from afar, lies at a berth of the quay, goes on), "hop" (up from the ground to a berth, and down again), "errand" (small craft from the harbour to the ships at the quay and back), "visit" (from the ground
//         to the harbour and back), "road" (round the whole world, one behind the other), "roam" (about the sky before the station), "beat" (those who keep order), "giant" (one great ship, very slowly).
//   ship; many (how many at a time on that way), shoal (how many fly as one), v (how fast, in lengths of 6.4 metres a second), gain (how quickly it gets there), wait (how long it lies still), berth (0 the lowest to 3), past (it comes by where he arrives),
//   line ("east" or "north": which way a road runs), loop (which round in the sky: plan.js LOOPS), sway: [how far to its sides, how often a second], leans (how much into its bends), gap (how far behind one another in a shoal), wide (how far beside).
// `goods`: which of the calling of a world it goes with, so that a world that makes food sends more freighters and one where they rest more liners.
const each = (rows) => Object.freeze(rows.map(Object.freeze));
// How far each reaches from its middle: to a side, up or down, ahead. In lengths of 6.4 metres; traffic.test.js holds them against the files.
export const REACH = Object.freeze({
  "liss-ray": [1.2, 0.26, 1.65], "liss-pearl": [0.66, 0.68, 0.95], "liss-watch": [1.6, 0.6, 2.5], "liss-ferry": [1.5, 1.4, 4.6], "liss-carrier": [2.3, 2.2, 8.4], "liss-great": [10.6, 9.8, 33.5],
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
